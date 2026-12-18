// The minimum player of a HyperSVG (10.15, added after 2.0.0-next.2): the lowest player version an asset needs. The
// packer (makeAsset, src/asset.mjs) writes it in the asset record as minPlayer when the asset uses something newer than
// 2.0.0-next.2; a player older than it refuses the file with E-ASSET, names both versions, and shows the still
// picture (web/asset-lean.mjs). Plain ES module; no DOM.
//
// The one table of "what -> the first player that has it" is SINCE below. Everything a 2.0.0-next.2 player plays is
// not listed: an asset that uses only that gets no minPlayer, so its record is the same as before and every player
// since 2.0.0-next.0 that reads the record reads it. Add a row when a release adds a formula function or a document
// word that an older player would refuse or play differently.
import { parse, parseTemplate } from './formula.mjs';
import { movesByItself, ownWriters, controlChannel } from './control-move.mjs';

// The version name of the next player release, the first one with remap(). One constant, so the release can change it
// (for example to 2.0.0-next.3) in one place.
export const NEXT_PLAYER = '2.0.0';
// The feature level this code plays: a reader compares a file's minPlayer with it, not with the published VERSION
// (src/version.mjs), so this tree plays the files it packs while a player pinned to an older release still refuses
// them. It is at least every row of SINCE (a test holds it to that).
export const PLAYER = NEXT_PLAYER;

export const SINCE = {
  // Formula functions (5.6.4): name -> the first player that has it.
  functions: { remap: NEXT_PLAYER },
  // Other features: [{what, since, uses(doc, file, files)}], uses tells whether a document (parsed JSON) uses it. Each is
  // keyed by its shape in the document, so a row is harmless where nothing has that shape.
  features: [
    // A form's range item {low, high, label}: a two-handle slider (widgets add-on, A6.1). An older player's form takes
    // only input names.
    { what: 'range slider', since: NEXT_PLAYER, uses: (doc) => formItems(doc?.addons?.widgets).some(isRange) },
    // A text style's colorFont (and palette): a COLRv1 colour font (rich-text add-on, 7.7). An older player refuses
    // the style's key.
    { what: 'colour-font text', since: NEXT_PLAYER, uses: (doc) => styles(doc?.addons?.['rich-text']).some(st => isObj(st) && Object.hasOwn(st, 'colorFont')) },
    // A rule of kind interlock (A11.1): an older player's checker refuses the rule kind.
    { what: 'interlock rule', since: NEXT_PLAYER, uses: (doc) => Array.isArray(doc?.rules) && doc.rules.some(r => isObj(r) && r.kind === 'interlock') },
    // A slider or dial whose part no binding or clip track moves (5.11): this player moves it from the value; an older
    // player leaves it still and glides a held handle back to its drawn place.
    { what: 'slider or dial that moves by itself', since: NEXT_PLAYER, uses: (doc, file, files) => movesItself(doc, files) },
  ],
};

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isRange = (it) => isObj(it) && (Object.hasOwn(it, 'low') || Object.hasOwn(it, 'high'));
// Every form's items under addons.widgets (a shell's slots, and the experience's settings), at any depth.
function formItems(v, out = []) {
  if (Array.isArray(v)) { for (const x of v) formItems(x, out); return out; }
  if (!isObj(v)) return out;
  if (Array.isArray(v.items)) out.push(...v.items);
  for (const x of Object.values(v)) formItems(x, out);
  return out;
}
const styles = (rt) => (isObj(rt?.styles) ? Object.values(rt.styles) : []);
// The leaders each part follows (6.2.1), from the drawings of the files: {id as written: the id it follows}.
const ATTR = /\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
function leadersOf(files) {
  const out = new Map();
  for (const [file, text] of Object.entries(files || {})) {
    if (!file.endsWith('.svg') || typeof text !== 'string') continue;
    for (const m of text.matchAll(/<[A-Za-z][^>]*\sdata-hsvg-follow\s*=[^>]*>/g)) {
      const a = {};
      for (const x of m[0].matchAll(ATTR)) a[x[1]] = x[2] ?? x[3];
      if (typeof a.id === 'string' && typeof a['data-hsvg-follow'] === 'string') out.set(a.id, a['data-hsvg-follow']);
    }
  }
  return out;
}
// A component's drawing ids are <ns>__<local>; a part's local id is the id without that namespace.
const localOf = (id) => (id.includes('__') ? id.slice(id.indexOf('__') + 2) : id);
// Whether a document has a slider or dial that moves its part by itself: no binding or clip track of the document
// writes the part's channel, nor that of a leader it follows (as src/control-move.mjs moveControls decides).
function movesItself(doc, files) {
  if (!isObj(doc?.controls)) return false;
  let leaders = null;
  for (const c of Object.values(doc.controls)) {
    if (!movesByItself(c)) continue;
    leaders ??= leadersOf(files);
    const parts = new Set([c.target]);
    let at = [...leaders.keys()].find(id => localOf(id) === c.target || id === c.target);
    for (let i = 0; at !== undefined && i < 32; i++) {
      const next = leaders.get(at);
      if (next === undefined || parts.has(localOf(next))) break;
      parts.add(localOf(next));
      at = next;
    }
    if (!ownWriters(doc, (t) => parts.has(t), controlChannel(c)).length) return true;
  }
  return false;
}

// A version: major.minor.patch with an optional pre-release (semantic versioning 2.0.0, no build part), such as 2.0.0 or
// 2.0.0-next.2. The PHP companion uses the same pattern (php/asset/HyperSvgAsset.php).
const ID = '(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)';
const VERSION_RE = new RegExp(`^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(?:-(${ID}(?:\\.${ID})*))?$`);
export const isVersion = (v) => typeof v === 'string' && VERSION_RE.test(v);

// Two runs of digits as numbers, exactly (no rounding of long numbers): -1, 0 or 1.
const digits = (a, b) => (a.length !== b.length ? (a.length < b.length ? -1 : 1) : a < b ? -1 : a > b ? 1 : 0);
// Compares two versions by semantic versioning's precedence: -1 when a is older than b, 0 when they are the same, 1
// when a is newer. A pre-release is older than its release (2.0.0-next.2 < 2.0.0); pre-release parts compare one by
// one, numbers by value and below words, words by ASCII order, and fewer parts are older when the rest are equal
// (2.0.0-next < 2.0.0-next.1 < 2.0.0-next.2 < 2.0.0-rc.1). Throws a TypeError for a text that is not a version.
export function compareVersions(a, b) {
  const x = VERSION_RE.exec(a); const y = VERSION_RE.exec(b);
  if (!x || !y) throw new TypeError(`not a version: ${!x ? a : b}`);
  for (let i = 1; i <= 3; i++) { const c = digits(x[i], y[i]); if (c) return c; }
  if (x[4] === undefined || y[4] === undefined) return x[4] === y[4] ? 0 : x[4] === undefined ? 1 : -1;
  const p = x[4].split('.'); const q = y[4].split('.');
  for (let i = 0; i < Math.min(p.length, q.length); i++) {
    const m = /^[0-9]+$/.test(p[i]); const n = /^[0-9]+$/.test(q[i]);
    const c = m && n ? digits(p[i], q[i]) : m !== n ? (m ? -1 : 1) : p[i] < q[i] ? -1 : p[i] > q[i] ? 1 : 0;
    if (c) return c;
  }
  return p.length === q.length ? 0 : p.length < q.length ? -1 : 1;
}

// The formula functions a tree (or a template's spans) calls.
function calls(node, out) {
  if (Array.isArray(node)) { for (const n of node) calls(n, out); return; }
  if (!node || typeof node !== 'object') return;
  if (node.k === 'call') out.add(node.f);
  for (const v of Object.values(node)) if (v && typeof v === 'object') calls(v, out);
}
// The newer functions a string calls when it reads as a formula or a template; plain words call none.
function stringCalls(s, watch, out) {
  if (!watch.test(s)) return;
  for (const read of [parse, parseTemplate]) {
    try { calls(read(s), out); return; } catch { /* not this kind */ }
  }
}
function walk(v, fn) {
  if (typeof v === 'string') fn(v);
  else if (Array.isArray(v)) for (const x of v) walk(x, fn);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x, fn);
}

// The minimum player of an asset's files ({path: text}): the newest SINCE version among the functions its JSON
// documents call and the features they use, or null when it uses none of them (it plays on 2.0.0-next.2). A string
// counts as a formula when it reads as one or as a template; a document that is not JSON counts for nothing.
export function minPlayerOf(files) {
  const names = Object.keys(SINCE.functions);
  const watch = new RegExp(`\\b(?:${names.join('|')})\\s*\\(`);
  const used = new Set();
  let need = null;
  const take = (v) => { if (need === null || compareVersions(v, need) > 0) need = v; };
  for (const [file, text] of Object.entries(files || {})) {
    if (!file.endsWith('.json') || typeof text !== 'string') continue;
    let doc;
    try { doc = JSON.parse(text); } catch { continue; }
    if (names.length) walk(doc, (s) => stringCalls(s, watch, used));
    for (const f of SINCE.features) if (f.uses(doc, file, files)) take(f.since);
  }
  for (const f of used) if (Object.hasOwn(SINCE.functions, f)) take(SINCE.functions[f]);
  return need;
}
