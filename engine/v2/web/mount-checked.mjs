// The checked mount (10.6, 10.12), shared by mount-web.mjs (a package, with the full loader src/load.mjs) and the
// HyperSVG path (asset-web.mjs and asset-lean.mjs, with src/load-asset.mjs, which carries no kit or add-on code).
// mountChecked(container, pkg, options, load): load(source, schemas) is the loader; the rest is mount-web.mjs's mount.
// Plain ES module, served as a file; no network.
import { play } from './player-web.mjs';
import { memberFindings, sha256 } from '../src/members.mjs';
import { addPlace } from './place-web.mjs';
import { applyHostWords } from '../src/host-words.mjs';
import { hostColors } from '../src/host-colors.mjs';
import { pointerOnly } from './controls-web.mjs';
import { faceFor } from './facing-web.mjs';

const TEXT = /\.(json|svg|csv|txt|vtt)$/;
// One check for many copies (added after 2.0.0-next.2): a page that places one file several times checks it once. A
// later copy with the same bytes, checked with the same schemas and the same loader, takes a copy of the first copy's
// checked result: its member digests and documents are not checked again, and it still gets its own experience and
// engine state. The bytes are compared as UTF-8 text read strictly (a byte order mark kept), so two files compare equal
// only when every byte is equal; each path and text goes into the key after its length, so two different packages
// never give one key. A package with a member that is not text, or not valid UTF-8, is checked every time. A refused
// file is not kept. The last 16 files are kept per schemas and loader.
const copies = new WeakMap(); // loader -> WeakMap(schemas -> Map(bytes as text -> {checked, own, root}))
const STRICT = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
function sameBytes(pkg) {
  let k = '';
  try { for (const [p, b] of Object.entries(pkg)) { if (!TEXT.test(p)) return null; const t = STRICT.decode(b); k += `${p.length}:${p}${t.length}:${t}`; } } catch { return null; }
  return k;
}
function keptFor(load, schemas) {
  let by = copies.get(load);
  if (!by) copies.set(load, (by = new WeakMap()));
  let kept = by.get(schemas);
  if (!kept) by.set(schemas, (kept = new Map()));
  return kept;
}

// The checks of mount before anything plays (10.12), without playing (added after 2.0.0-next.2; check() in
// asset-lean.mjs uses it): every member against package.json's members, then the document checker with schemas.
// Throws {code, message, diagnostics} as mount does. Returns {desc, root, own, checked, warnings}: own maps each
// document and drawing (relative to the experience) to its text; warnings are the checker's findings that are not
// errors.
export function checkPackage(pkg, schemas, loadExperience) {
  const descriptor = pkg['package.json'];
  if (!descriptor) { const e = new Error('the package has no package.json'); e.code = 'E-PACKAGE-DESCRIPTOR'; throw e; }
  const kept = keptFor(loadExperience, schemas);
  const key = sameBytes(pkg);
  const hit = key !== null && kept.get(key);
  let checked; let own; let root; let desc;
  const rel = (p) => (root && p.startsWith(root + '/') ? p.slice(root.length + 1) : p);
  if (hit) { own = { ...hit.own }; root = hit.root; desc = structuredClone(hit.desc); checked = structuredClone(hit.checked); } else {
    const dec = new TextDecoder();
    desc = JSON.parse(dec.decode(descriptor));
    const bad = memberFindings(desc?.members, Object.keys(pkg), (p) => sha256(pkg[p]));
    if (bad.length) {
      const e = new Error(bad.map(d => `${d.code} ${d.path}: ${d.message}`).join('; '));
      e.code = bad[0].code; e.diagnostics = bad;
      throw e;
    }
    const files = {};
    for (const [p, bytes] of Object.entries(pkg)) if (TEXT.test(p) && p !== 'package.json') files[p] = dec.decode(bytes);
    root = (desc.experience || 'experience.json').split('/').slice(0, -1).join('/');
    own = Object.fromEntries(Object.entries(files).map(([p, t]) => [rel(p), t]));
    // The document checker at mount (10.12): headers, keys, types and bounds of every document; drawings.
    checked = loadExperience({ read: (r) => (r in own ? own[r] : null) }, schemas);
    const errors = checked.diags.filter(d => d.code.startsWith('E-'));
    if (errors.length) {
      const e = new Error(errors.map(d => `${d.code} ${d.file}${d.path ? ` ${d.path}` : ''}: ${d.message}`).join('; '));
      e.code = errors[0].code; e.diagnostics = errors;
      throw e;
    }
    if (key !== null) {
      kept.set(key, { checked: structuredClone(checked), own: { ...own }, root, desc: structuredClone(desc) }); // before this copy plays and changes its own
      if (kept.size > 16) kept.delete(kept.keys().next().value);
    }
  }
  return { desc, root, own, checked, warnings: checked.diags.filter(d => !d.code.startsWith('E-')) };
}

// The options and the checks are mount-web.mjs's mount (see its comment). sleep and muted (experimental, added after
// 2.0.0-next.1) go to play() unchanged. controls (experimental, added after 2.0.0-next.2): 'pointer-only' gives the
// drawn controls no tab stop of their own (controls-web.mjs); anything but 'all' is E-TYPE. facing (experimental, added
// after 2.0.0-next.2): 'left' draws the art mirrored (facing-web.mjs); anything but 'right' is E-TYPE.
export function mountChecked(container, pkg, { partition = 'device', onError = null, test = false, capabilities = {}, widgets = {}, host = null, options = {}, modules = null, schemas = null, timeLimits = null, faultBox = true, nonce = null, hostWords = null, clock = null, onMove = null, theme = null, colors = null, controls = null, facing = null, sleep, muted } = {}, loadExperience) {
  if (!schemas || typeof schemas !== 'object' || !schemas.kinds) throw new TypeError('mount needs options.schemas (spec/2.0/schemas): a mounted package is checked before it plays');
  const pointer = pointerOnly(controls);
  const face = faceFor(facing);
  const { root, own, checked } = checkPackage(pkg, schemas, loadExperience);
  const rel = (p) => (root && p.startsWith(root + '/') ? p.slice(root.length + 1) : p);
  const language = applyHostWords(checked.experience, hostWords); // throws E-WORDS before anything plays
  const assets = (p) => { const b = pkg[root ? `${root}/${p}` : p]; if (!b) throw new Error(`no member ${p}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
  const members = Object.fromEntries(Object.entries(pkg).map(([p, b]) => [rel(p), b]));
  // The checked definition is ready to instantiate; do not parse every member a second time.
  const state = play(container, { files: own, schemas: null, assets, partition, capabilities, onError, test, widgets, host, options, members, modules, load: () => checked, timeLimits, faultBox, nonce, language, clock, onMove, theme, colors, checkColors: hostColors, pointerOnly: pointer, face, sleep, muted });
  // The engine could not be made (a module or capability that does not install): throw its fault, with its code.
  if (!state.player) { const e = new Error(state.stopped.message); e.code = state.stopped.code; e.address = state.stopped.address; throw e; }
  return addPlace(state);
}
