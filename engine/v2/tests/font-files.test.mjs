// Font files in the checker (2.6): a font resource is a .woff2 file whose bytes are a WOFF2 font. The checker reads
// the bytes (check/fonts.mjs), so a file that only carries a font's name or suffix (an SVG with a script, a web page,
// random bytes, a cut or tampered WOFF2, a font collection) is E-RESOURCE.
import zlib from 'node:zlib';
import { woff2Info, colrInfo } from '../check/fonts.mjs';
import { checkExperience } from '../check/index.mjs';
import { schemas, eq, ok, mapSource } from './helpers.mjs';
import { sfnt, toWoff2, testFont, COLR, CPAL } from './font-bytes.mjs';

const text = (s) => new TextEncoder().encode(s);
const files = (resources) => ({
  'experience.json': { format: 'hsvg/2.0', kind: 'experience', id: 'x', about: { title: 'X' }, needs: [], resources, story: { start: 'a', scenes: { a: 'scenes/a/scene.json' }, ends: ['a'] } },
  'scenes/a/scene.json': { format: 'hsvg/2.0', kind: 'scene', id: 'a', drawing: 'a.svg' },
  'scenes/a/a.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" data-hsvg-version="2.0" data-hsvg-kind="screen"><rect id="bg" width="10" height="10" fill="#fff" data-hsvg-layer="decoration"/></svg>',
});
const font = (file) => ({ kind: 'font', file, family: 'Test', digest: `sha256:${'0'.repeat(64)}` });
// The E-RESOURCE findings for one font resource given these bytes under this name.
const check = (bytes, file = 'fonts/a.woff2') => {
  const src = { ...mapSource(files({ a: font(file) })), bytes: (rel) => (rel === file ? bytes : null) };
  return checkExperience(src, schemas(), { only: ['resources'] }).diags.filter(d => d.code === 'E-RESOURCE').map(d => d.message);
};
const one = (found, part) => found.length === 1 && found[0].includes(part);

// A real WOFF2 with one byte changed at i.
const flip = (b, i, v) => { const c = b.slice(); c[i] = v; return c; };

export const tests = {
  'a WOFF2 font passes; its tables are read back from the packed stream'() {
    const b = testFont();
    eq(check(b), []);
    const info = woff2Info(b);
    ok(info.ok, info.why);
    eq(info.tables.map(t => t.tag), ['COLR', 'CPAL', 'head']);
    eq(colrInfo(info), { colr: 1, cpal: true });
  },
  'hostile files named .woff2 are refused: an SVG with a script, a web page, random bytes, an empty file'() {
    ok(one(check(text('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')), 'does not start like a WOFF2 font'), 'an SVG with a script');
    ok(one(check(text('<!doctype html><html><body><script>fetch("/")</script></body></html>')), 'does not start like a WOFF2 font'), 'a web page');
    const noise = new Uint8Array(4096); for (let i = 0; i < noise.length; i++) noise[i] = (i * 2654435761) >>> 24;
    ok(one(check(noise), 'does not start like a WOFF2 font'), 'random bytes');
    ok(one(check(new Uint8Array(0)), 'does not start like a WOFF2 font'), 'an empty file');
  },
  'other font containers are refused: the format is WOFF2 (2.6)'() {
    const ttf = sfnt({ head: new Uint8Array(54) });
    ok(one(check(ttf), 'does not start like a WOFF2 font'), 'a TrueType file named .woff2');
    ok(one(check(text('wOFF and then nothing')), 'does not start like a WOFF2 font'), 'WOFF 1');
    ok(one(check(testFont(), 'fonts/a.ttf'), 'a font resource is a .woff2 file'), 'a WOFF2 under another suffix');
    const ttc = flip(flip(flip(flip(testFont(), 4, 0x74), 5, 0x74), 6, 0x63), 7, 0x66);
    ok(one(check(ttc), 'font collection'), 'a collection (ttcf)');
    ok(one(check(flip(testFont(), 4, 0x41)), 'names no TrueType or OpenType font'), 'an unknown flavour');
  },
  'a WOFF2 signature on anything else is refused: the header, the directory and the packed tables must agree'() {
    const b = testFont();
    // "wOF2" and then an HTML page: the header's length is not the file's.
    ok(one(check(Uint8Array.from([...text('wOF2'), 0, 1, 0, 0, ...text(' <html><script>x</script></html>'.repeat(4))])), 'WOFF2 header gives'), 'a signature and a page');
    ok(one(check(b.slice(0, b.length - 8)), 'WOFF2 header gives'), 'a cut file');
    ok(one(check(flip(b, 13, 0)), 'not valid'), 'no tables');
    // The packed stream replaced by bytes that are not Brotli, same length.
    const start = 48 + 6; // past the header and the directory: three tables, a flags byte and a one-byte length each
    const junk = b.slice(); for (let i = start; i < junk.length; i++) junk[i] = 0xff;
    ok(one(check(junk), 'do not unpack'), 'tables that do not unpack');
    // A directory that claims more than the tables hold.
    const short = toWoff2(sfnt({ head: new Uint8Array(54), CPAL: CPAL() }));
    const info = woff2Info(short); ok(info.ok);
    const at = 48 + 1; // CPAL's length (22, one byte), after its flags byte
    ok(one(check(flip(short, at, 23)), 'unpack to'), 'a table longer than the stream');
  },
  'a stream that unpacks far beyond its directory stops at the directory\'s size (no unpacking bomb)'() {
    const big = toWoff2(sfnt({ head: new Uint8Array(54) }));
    // Same directory (54 bytes), but the packed stream holds a megabyte of zeros.
    const packed = zlib.brotliCompressSync(Buffer.alloc(1048576));
    const dirEnd = 48 + 2;
    const b = new Uint8Array(Math.ceil((dirEnd + packed.length) / 4) * 4);
    b.set(big.subarray(0, dirEnd)); b.set(packed, dirEnd);
    const v = new DataView(b.buffer); v.setUint32(8, b.length); v.setUint32(20, packed.length);
    const r = woff2Info(b);
    ok(!r.ok && /unpack/.test(r.why), JSON.stringify(r.why));
  },
  'colrInfo: a COLR table of version 0, or no CPAL, is seen as such'() {
    eq(colrInfo(woff2Info(testFont({ colr: 0 }))), { colr: 0, cpal: true });
    eq(colrInfo(woff2Info(testFont({ cpal: false }))), { colr: 1, cpal: false });
    eq(colrInfo(woff2Info(testFont({ colr: null }))), { colr: null, cpal: true });
    eq(colrInfo(woff2Info(toWoff2(sfnt({ head: new Uint8Array(54), COLR: COLR(1).slice(0, 10), CPAL: CPAL() })))).colr, null, 'a COLR table too short for its header');
  },
};
