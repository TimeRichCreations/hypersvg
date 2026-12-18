// Font files (2.6: a font resource is WOFF2). The checker reads the bytes, not only their size: a file that only
// carries a font's name (an SVG, a page, random bytes) is no font. woff2Info parses the WOFF2 header and table
// directory, unpacks the tables (Brotli) and checks that they fill the stream exactly; colrInfo then reads the COLR
// and CPAL tables a colour font (7.7) needs. Used by resources.mjs (every font) and richtext.mjs (colour fonts).
import zlib from 'node:zlib';

// The WOFF2 known table tags, by their 6-bit index (WOFF2 5.1); 63 means a 4-byte tag follows.
const KNOWN = ('cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH '
  + 'PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG  sbix acnt avar bdat bloc bsln cvar '
  + 'fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill').match(/.{4}\s?/g).map(t => t.slice(0, 4));
const FLAVORS = new Set([0x00010000, 0x4f54544f, 0x74727565]); // TrueType, 'OTTO' (CFF), 'true'
// The unpacked tables of one font, at most: well above any font within fontBytesEach (512 KiB packed).
const MAX_UNPACKED = 32 * 1048576;

const u16 = (b, i) => (b[i] << 8) | b[i + 1];
const u32 = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;

// {ok: true, flavor, tables: [{tag, offset, length}] (in the unpacked stream), data} or {ok: false, why}.
export function woff2Info(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
  const no = (why) => ({ ok: false, why });
  if (b.length < 48 || b[0] !== 0x77 || b[1] !== 0x4f || b[2] !== 0x46 || b[3] !== 0x32) return no('it does not start like a WOFF2 font (wOF2)');
  const flavor = u32(b, 4);
  if (flavor === 0x74746366) return no('it is a font collection (ttcf), not one font');
  if (!FLAVORS.has(flavor)) return no('its WOFF2 header names no TrueType or OpenType font');
  if (u32(b, 8) !== b.length) return no(`its WOFF2 header gives ${u32(b, 8)} bytes, the file has ${b.length}`);
  const count = u16(b, 12);
  if (!count || u16(b, 14) !== 0) return no('its WOFF2 header is not valid (no tables, or a reserved field set)');
  const packed = u32(b, 20);
  let i = 48;
  const base128 = () => { // UIntBase128: at most 5 bytes, no leading zero, fits 32 bits
    let v = 0;
    for (let k = 0; k < 5; k++) {
      if (i >= b.length) return null;
      const x = b[i++];
      if (k === 0 && x === 0x80) return null;
      if (v > 0x1ffffff) return null; // would pass 32 bits
      v = (v * 128) + (x & 0x7f);
      if (!(x & 0x80)) return v;
    }
    return null;
  };
  const tables = []; const seen = new Set(); let at = 0;
  for (let n = 0; n < count; n++) {
    if (i >= b.length) return no('its table directory is cut short');
    const flags = b[i++]; const index = flags & 0x3f; const version = flags >> 6;
    let tag;
    if (index === 63) { if (i + 4 > b.length) return no('its table directory is cut short'); tag = String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]); i += 4; } else tag = KNOWN[index];
    if (!/^[\x20-\x7e]{4}$/.test(tag) || seen.has(tag)) return no(`its table directory is not valid (table ${JSON.stringify(tag)})`);
    seen.add(tag);
    const orig = base128(); if (orig === null) return no('its table directory is not valid (a length)');
    // glyf and loca are transformed unless version 3; any other table is transformed when version is not 0.
    const transformed = tag === 'glyf' || tag === 'loca' ? version !== 3 : version !== 0;
    let length = orig;
    if (transformed) { const t = base128(); if (t === null) return no('its table directory is not valid (a length)'); length = t; }
    if (tag === 'loca' && transformed && length !== 0) return no('its table directory is not valid (loca)');
    tables.push({ tag, offset: at, length, transformed });
    at += length;
    if (at > MAX_UNPACKED) return no('its tables claim more than 32 MiB');
  }
  if (i + packed > b.length) return no('its packed tables run past the end of the file');
  let data;
  try { data = zlib.brotliDecompressSync(b.subarray(i, i + packed), { maxOutputLength: Math.max(1, at) }); } catch { return no('its packed tables do not unpack (Brotli)'); }
  if (data.length !== at) return no(`its packed tables unpack to ${data.length} bytes, the directory gives ${at}`);
  return { ok: true, flavor, tables, data };
}

// The colour tables of a parsed WOFF2 font: {colr: the COLR version or null, cpal: true when a CPAL table with a
// palette is there}.
export function colrInfo(info) {
  const t = (tag) => info?.tables?.find(x => x.tag === tag && !x.transformed);
  const colr = t('COLR'); const cpal = t('CPAL');
  const d = info?.data;
  return {
    colr: colr && colr.length >= 14 ? u16(d, colr.offset) : null,
    cpal: !!(cpal && cpal.length >= 12 && u16(d, cpal.offset + 4) >= 1), // numPalettes
  };
}
