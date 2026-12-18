// The HyperSVG (D45, 2.13, 10.14): one SVG file that is the asset's drawing, with the asset's other files inside
// its tool record (<metadata>, 6.6) as data, never as script. The packer writes it (tools/pack.mjs --asset), unpack
// splits it (tools/unpack.mjs), and the asset player reads it (web/asset-web.mjs). Plain JavaScript, synchronous, no
// platform crypto and no DOM, so Node and the browser share one reading. Not part of the core bundle.
//
// The file: the drawing exactly as it is in the folder, with one line put right after the root <svg> start tag:
//   <metadata>{"asset":{"format":"hsvg/2.0","id":...,"drawing":<path>,"members":{...},"files":{...}}}</metadata>
// - drawing: the folder path of the drawing the file shows (the start scene's drawing);
// - members: every file of the folder the asset holds, the drawing too, with the SHA-256 of its exact bytes (as a
//   package's members, 10.8);
// - files: every member but the drawing, as text.
// The JSON writes <, > and & as \u escapes, so the record holds no markup and needs no XML escaping. Taking the line out
// gives the drawing's bytes back, so pack, unpack and pack again give the same bytes. Another tool may later put its own
// items in that <metadata> beside the record (a content-credentials stamp, say); they go out with the line (10.15).
// - minPlayer (added after 2.0.0-next.2): the lowest player version the asset needs (src/min-player.mjs), written only
//   when it uses something newer than 2.0.0-next.2. A player older than it refuses the file (E-ASSET).
import { sha256, memberFindings } from './members.mjs';
import { PLAYER, compareVersions, isVersion, minPlayerOf } from './min-player.mjs';

export const ASSET_FORMAT = 'hsvg/2.0';
const enc = new TextEncoder();
const NO_MARKUP = (json) => json.replace(/[<>&]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
const fault = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));

// The end of the root <svg> start tag, after an optional XML declaration and comments: the index just past its '>'.
function rootTagEnd(text) {
  const m = /^(?:﻿)?(?:<\?xml[^?]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b(?:[^>"']|"[^"]*"|'[^']*')*>/.exec(text);
  return m ? m[0].length : -1;
}

// The tool record block right after the root start tag (10.15 rule 2): a line break, a <metadata> start tag (other tools
// may add attributes), its content, </metadata>. Other tools may put their own items in the block beside the asset
// record, such as a content-credentials (C2PA) stamp: elements, comments and processing instructions, at any place.
// The asset record is the block's one text at its top level (outside any element of the block). Returns
// {length, json}: the block's length from its line break, and the record's text; or null when there is no block or
// no record in it. Throws E-ASSET for a block that is not well-formed, one with "<metadata" anywhere inside it, or one with
// more than one text at its top level, so a stamp cannot carry a second record. XML white space only (space, tab, CR,
// LF). Text inside the block's elements is the other tools' own: it is never read as a record.
const XML_WS = /^[ \t\r\n]*$/;
const OPEN = /<metadata((?:[ \t\r\n](?:[^>"']|"[^"]*"|'[^']*')*)?)>/y;
const TAG = /<([^ \t\r\n/>"'=<]+)(?:[^>"']|"[^"]*"|'[^']*')*>/y;
const CLOSE = /<\/([^ \t\r\n/>"'=<]+)[ \t\r\n]*>/y;
const at_ = (re, text, i) => { re.lastIndex = i; return re.exec(text); };
const NOT_WELL_FORMED = 'the tool record (<metadata>) after the <svg> start tag is not well-formed';
const TWO_TEXTS = 'the tool record (<metadata>) holds more than one text beside its elements: a HyperSVG has exactly one asset record';
function recordBlock(svg, at) {
  const nl = svg.startsWith('\r\n', at) ? 2 : svg.startsWith('\n', at) ? 1 : 0;
  if (!nl) return null;
  const open = at_(OPEN, svg, at + nl);
  if (!open || open[1].endsWith('/')) return null;
  const texts = [];  // the top-level texts that are not white space: [text, isCdata]
  const stack = [];
  let p = at + nl + open[0].length;
  for (;;) {
    const lt = svg.indexOf('<', p);
    if (lt < 0) throw fault('E-ASSET', NOT_WELL_FORMED);
    if (!stack.length && lt > p && !XML_WS.test(svg.slice(p, lt))) texts.push([svg.slice(p, lt), false]);
    if (svg.startsWith('<!--', lt)) {
      const e = svg.indexOf('-->', lt + 4); if (e < 0) throw fault('E-ASSET', NOT_WELL_FORMED); p = e + 3;
    } else if (svg.startsWith('<![CDATA[', lt)) {
      const e = svg.indexOf(']]>', lt + 9); if (e < 0) throw fault('E-ASSET', NOT_WELL_FORMED);
      if (!stack.length && !XML_WS.test(svg.slice(lt + 9, e))) texts.push([svg.slice(lt + 9, e), true]);
      p = e + 3;
    } else if (svg.startsWith('<?', lt)) {
      const e = svg.indexOf('?>', lt + 2); if (e < 0) throw fault('E-ASSET', NOT_WELL_FORMED); p = e + 2;
    } else if (svg.startsWith('</', lt)) {
      const m = at_(CLOSE, svg, lt);
      if (!m) throw fault('E-ASSET', NOT_WELL_FORMED);
      p = lt + m[0].length;
      if (!stack.length) {
        if (m[1] !== 'metadata') throw fault('E-ASSET', NOT_WELL_FORMED);
        // One <metadata> in the whole file: none inside the block, not even in a comment (and none in the drawing,
        // step 7), so every reader finds the same one record.
        if (/<metadata\b/.test(svg.slice(at + nl + 9, lt))) throw fault('E-ASSET', `${NOT_WELL_FORMED}: it holds a <metadata> of its own`);
        break;
      }
      if (stack.pop() !== m[1]) throw fault('E-ASSET', NOT_WELL_FORMED);
    } else {
      const m = at_(TAG, svg, lt);
      if (!m) throw fault('E-ASSET', NOT_WELL_FORMED);
      if (!m[0].endsWith('/>')) stack.push(m[1]);
      p = lt + m[0].length;
    }
  }
  if (texts.length > 1) throw fault('E-ASSET', TWO_TEXTS);
  if (!texts.length || texts[0][1]) return null;
  return { length: p - at, json: texts[0][0] };
}

// The HyperSVG for a folder's text files: files maps each member path to its text, drawing names the one shown.
// minPlayer (added after 2.0.0-next.2): the lowest player the asset needs; by default what its files use
// (minPlayerOf), so pack --asset and repack write the same. null writes none. Throws E-ASSET when the drawing cannot
// carry the record, or for a minPlayer that is not a version.
export function makeAsset({ id, drawing, files, minPlayer = minPlayerOf(files) }) {
  const text = files[drawing];
  if (typeof text !== 'string') throw fault('E-ASSET', `the asset's drawing ${drawing} is not one of its files`);
  const at = rootTagEnd(text);
  if (at < 0) throw fault('E-ASSET', `${drawing} does not start with an <svg> root element`);
  if (/<metadata\b/.test(text)) throw fault('E-ASSET', `${drawing} already has a tool record (<metadata>); the drawing of an asset carries none, the packer writes it`);
  const members = sorted(Object.fromEntries(Object.entries(files).map(([p, t]) => [p, sha256(enc.encode(t))])));
  const rest = sorted(Object.fromEntries(Object.entries(files).filter(([p]) => p !== drawing)));
  if (minPlayer != null && !isVersion(minPlayer)) throw fault('E-ASSET', `minPlayer ${JSON.stringify(minPlayer)} is not a version major.minor.patch`);
  const record = { asset: { format: ASSET_FORMAT, id, ...(minPlayer != null ? { minPlayer } : {}), drawing, members, files: rest } };
  const nl = text.slice(at).startsWith('\r\n') ? '\r\n' : '\n';
  return `${text.slice(0, at)}${nl}<metadata>${NO_MARKUP(JSON.stringify(record))}</metadata>${text.slice(at)}`;
}

// Reads a HyperSVG: {id, drawing, files} with every member's text (the drawing too), after the member check, and
// minPlayer when the record has one. Throws
// E-ASSET for a file that is no HyperSVG (or whose drawing has a tool record of its own), E-PACKAGE-MEMBER or E-PACKAGE-DIGEST for a file that was changed after
// packing (a tampered asset). maxBytes: the size limit (the asset limit of the host, dataBytesEach by default).
// A file whose minPlayer is newer than this player (its feature level PLAYER, src/min-player.mjs, not the published
// VERSION) is E-ASSET, before any other check of the record; the error has minPlayer and player, so a page shows the
// still picture instead (web/asset-lean.mjs). player (internal): the level to compare with, PLAYER by default.
export function readAsset(svg, { maxBytes = Infinity, player = PLAYER } = {}) { return read(svg, maxBytes, true, player); }

// Internal (added after 2.0.0-next.1): the asset of a file whose exact bytes matched the host's integrity value
// (web/asset-lean.mjs). The whole-file digest already covered every byte, so the members' digests are not computed
// again; the record's shape, its member names and paths are checked as readAsset checks them. It returns readAsset's
// {id, drawing, files} with digests, the record's member digests, which assetPackage takes instead of hashing again.
export function readTrustedAsset(svg, { maxBytes = Infinity, player = PLAYER } = {}) { return read(svg, maxBytes, false, player); }

const DIGEST = /^sha256:[0-9a-f]{64}$/;
const MIN_NOT_VERSION = 'the asset record\'s minPlayer is not a version: it is major.minor.patch, such as "2.0.0"';
// The refusal of a file made for a newer player (10.15 step 3): code E-ASSET, both versions named.
function newerPlayerFault(minPlayer, player) {
  return fault('E-ASSET', `this HyperSVG needs player ${minPlayer} or newer, and this player is ${player}: update the player, or use a file packed for player ${player}`, { minPlayer, player });
}
function read(svg, maxBytes, hash, player) {
  if (typeof svg !== 'string') throw fault('E-ASSET', 'a HyperSVG is text');
  const bytes = enc.encode(svg).length;
  if (bytes > maxBytes) throw fault('E-ASSET', `the HyperSVG is ${bytes} bytes, more than ${maxBytes}`);
  const at = rootTagEnd(svg);
  const m = at < 0 ? null : recordBlock(svg, at);
  if (!m) throw fault('E-ASSET', 'this SVG holds no asset record: a HyperSVG has <metadata>{"asset": ...}</metadata> right after its <svg> start tag (pack --asset writes it)');
  let record = null;
  try { record = JSON.parse(m.json); } catch { /* below */ }
  const a = record?.asset;
  if (!a || typeof a !== 'object' || Array.isArray(a) || Object.keys(record).length !== 1) throw fault('E-ASSET', 'the asset record is not one JSON object {"asset": {...}}');
  // The minimum player first: a record made for a newer player may hold what this one does not know.
  const minPlayer = Object.hasOwn(a, 'minPlayer') ? a.minPlayer : undefined;
  if (minPlayer !== undefined) {
    if (!isVersion(minPlayer)) throw fault('E-ASSET', MIN_NOT_VERSION);
    if (compareVersions(player, minPlayer) < 0) throw newerPlayerFault(minPlayer, player);
  }
  const extra = Object.keys(a).filter(k => !['format', 'id', 'minPlayer', 'drawing', 'members', 'files'].includes(k));
  if (extra.length) throw fault('E-ASSET', `the asset record holds ${extra.join(', ')}, which an asset cannot hold`);
  if (a.format !== ASSET_FORMAT) throw fault('E-ASSET', `the asset's format is ${JSON.stringify(a.format)}, not ${ASSET_FORMAT}`);
  if (typeof a.id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(a.id)) throw fault('E-ASSET', 'the asset has no id');
  if (typeof a.drawing !== 'string' || !a.files || typeof a.files !== 'object' || Array.isArray(a.files) || !a.members || typeof a.members !== 'object') throw fault('E-ASSET', 'the asset record needs drawing, members and files');
  if (Object.hasOwn(a.files, a.drawing)) throw fault('E-ASSET', `the drawing ${a.drawing} is the SVG itself, not one of the files`);
  const files = {};
  for (const [p, t] of Object.entries(a.files)) {
    if (typeof t !== 'string') throw fault('E-ASSET', `${p} is not text`);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]*(\/[A-Za-z0-9_][A-Za-z0-9._-]*)*$/.test(p) || p.split('/').includes('..')) throw fault('E-ASSET', `${p} is not a plain relative path`);
    files[p] = t;
  }
  // The whole block goes, with any other tool's items in it: they are not part of the asset and no digest covers them.
  files[a.drawing] = svg.slice(0, at) + svg.slice(at + m.length);
  if (!hash && Object.values(a.members).some(d => typeof d !== 'string' || !DIGEST.test(d))) throw fault('E-ASSET', 'a member digest of the asset record is not "sha256:" and 64 hex digits');
  const bad = memberFindings(a.members, Object.keys(files), hash ? (p) => sha256(enc.encode(files[p])) : (p) => a.members[p]);
  if (bad.length) throw fault(bad[0].code, `the asset was changed after it was packed: ${bad.map(d => d.message).join('; ')}`, { diagnostics: bad });
  // An asset's drawing carries no tool record of its own (2.13, 10.15 step 7): a hand-made one is refused, as the packer
  // refuses to make one.
  if (/<metadata\b/.test(files[a.drawing])) throw fault('E-ASSET', `the drawing ${a.drawing} has a tool record (<metadata>) of its own; an asset's drawing carries none`);
  const min = minPlayer !== undefined ? { minPlayer } : {};
  return hash ? { id: a.id, drawing: a.drawing, files, ...min } : { id: a.id, drawing: a.drawing, files, ...min, digests: { ...a.members } };
}

// The package mount() takes (10.6, web/mount-web.mjs) for an asset's files: each member's bytes and a package.json
// listing them, as the packer would. digests (internal): known digests of members whose text is unchanged
// (readTrustedAsset's), used instead of hashing those members again.
export function assetPackage({ id, files, digests = null }) {
  const pkg = {};
  for (const [p, t] of Object.entries(files)) pkg[p] = enc.encode(t);
  const members = sorted(Object.fromEntries(Object.entries(pkg).map(([p, b]) => [p, digests && Object.hasOwn(digests, p) ? digests[p] : sha256(b)])));
  pkg['package.json'] = enc.encode(JSON.stringify({ format: ASSET_FORMAT, kind: 'package', id, experience: 'experience.json', needs: [], members }));
  return pkg;
}
