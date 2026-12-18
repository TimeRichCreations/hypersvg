// Font bytes for tests (Node only): a small sfnt from tables, and any sfnt (TrueType or OpenType) wrapped as WOFF2
// with every table untransformed (WOFF2 allows this; browsers read it). No font is stored in the repository.
import zlib from 'node:zlib';

const TAGS = ('cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH '
  + 'PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar '
  + 'fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill').match(/.{4}\s?/g).map(t => t.slice(0, 4));
const be = (n, v) => { const out = []; for (let k = n - 1; k >= 0; k--) out.push((v >>> (8 * k)) & 0xff); return out; };
const base128 = (v) => { const out = [v & 0x7f]; v >>>= 7; while (v) { out.unshift(0x80 | (v & 0x7f)); v >>>= 7; } return out; };
const ascii = (s) => [...s].map(c => c.charCodeAt(0));

// An sfnt from {tag: bytes}: the offset table, the table records (sorted by tag) and the tables, 4-byte aligned.
export function sfnt(tables, flavor = 0x00010000) {
  const tags = Object.keys(tables).sort();
  const head = [...be(4, flavor), ...be(2, tags.length), 0, 0, 0, 0, 0, 0];
  let offset = 12 + 16 * tags.length; const records = []; const body = [];
  for (const t of tags) {
    const data = [...tables[t]];
    records.push(...ascii(t), 0, 0, 0, 0, ...be(4, offset), ...be(4, data.length));
    while (data.length % 4) data.push(0);
    body.push(...data); offset += data.length;
  }
  return new Uint8Array([...head, ...records, ...body]);
}

// The tables of an sfnt: [{tag, data}] in its directory order.
function tablesOf(b) {
  const u = (i, n) => { let v = 0; for (let k = 0; k < n; k++) v = v * 256 + b[i + k]; return v; };
  const out = [];
  for (let k = 0; k < u(4, 2); k++) {
    const r = 12 + 16 * k;
    out.push({ tag: String.fromCharCode(...b.subarray(r, r + 4)), data: b.subarray(u(r + 8, 4), u(r + 8, 4) + u(r + 12, 4)) });
  }
  return { flavor: u(0, 4), tables: out.sort((x, y) => (x.tag < y.tag ? -1 : 1)) };
}

// A TrueType or OpenType file as WOFF2, every table untransformed (glyf and loca with transform version 3).
export function toWoff2(bytes) {
  const { flavor, tables } = tablesOf(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const dir = [];
  for (const { tag, data } of tables) {
    const index = TAGS.indexOf(tag);
    const flags = (index < 0 ? 63 : index) | (tag === 'glyf' || tag === 'loca' ? 3 << 6 : 0);
    dir.push(flags, ...(index < 0 ? ascii(tag) : []), ...base128(data.length));
  }
  const packed = zlib.brotliCompressSync(Buffer.concat(tables.map(t => Buffer.from(t.data))));
  const sfntSize = 12 + 16 * tables.length + tables.reduce((n, t) => n + Math.ceil(t.data.length / 4) * 4, 0);
  const length = Math.ceil((48 + dir.length + packed.length) / 4) * 4;
  const header = [...ascii('wOF2'), ...be(4, flavor), ...be(4, length), ...be(2, tables.length), 0, 0, ...be(4, sfntSize), ...be(4, packed.length), 0, 1, 0, 0, ...Array(20).fill(0)];
  const out = new Uint8Array(length);
  out.set(header, 0); out.set(dir, 48); out.set(packed, 48 + dir.length);
  return out;
}

// A COLR table header of a version (v1: 34 bytes of zero counts and offsets) and a CPAL table with one palette of
// two colours: enough for the checker, not a font that draws.
export const COLR = (version = 1) => new Uint8Array([...be(2, version), ...Array(version >= 1 ? 32 : 12).fill(0)]);
export const CPAL = () => new Uint8Array([0, 0, 0, 2, 0, 1, 0, 2, 0, 0, 0, 14, 0, 0, 0xff, 0, 0, 0xff, 0xff, 0, 0, 0xff]);
// A minimal "font" for the checker: a head table and, for colour, COLR and CPAL.
export const testFont = ({ colr = 1, cpal = true } = {}) => toWoff2(sfnt({ head: new Uint8Array(54), ...(colr !== null ? { COLR: COLR(colr) } : {}), ...(cpal ? { CPAL: CPAL() } : {}) }));
