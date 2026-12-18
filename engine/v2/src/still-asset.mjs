// A HyperSVG's still picture and describe() from its bytes (10.14; experimental, added after 2.0.0-next.2), with no
// browser: Node, a worker, a build step or a page before the player mounts. The package's ./asset exports both.
//
//   import { stillOf, describe } from '@hypersvg/core/asset';
//   const { svg } = stillOf(carSvg, { inputs: { colour: 'ocean' }, colors: { accent: '#bf360c' } });
//   describe(carSvg); // {name, version, viewBox, size, inputs, outputs, roles}
//
// - The record and every member's digest are read as mount reads them (src/asset.mjs); the safety pass runs
//   (src/asset-safety.mjs). With options.schemas every document and drawing is checked as well, as mount checks them;
//   without, the file is only parsed, as for a file that matched its integrity: check it once on the host's side.
// - The host colours are checked as the player checks them (7.7.1, src/host-colors.mjs): a failing pair drops only
//   that role; the result names each dropped role, with its W-HOST-COLOR-CONTRAST warning.
// - A HyperSVG that pins a capability (D55) draws only where that capability's record is given (options.modules).
import { readAsset } from './asset.mjs';
import { readExperience } from './read.mjs';
import { loadAsset } from './load-asset.mjs';
import { withUsedGrants } from './grants-asked.mjs';
import { assetSafety } from './asset-safety.mjs';
import { hostColors } from './host-colors.mjs';
import { FORMAT } from './limits.mjs';
import { drawStill, describeDoc } from './still.mjs';

const fault = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
const TEXT = /\.(json|svg|csv|txt|vtt)$/;
const textOf = (asset) => (typeof asset === 'string' ? asset : asset instanceof ArrayBuffer ? new TextDecoder().decode(new Uint8Array(asset)) : asset instanceof Uint8Array ? new TextDecoder().decode(asset) : null);
const read = (asset) => {
  const text = textOf(asset);
  if (text === null) throw fault('E-ASSET', 'a HyperSVG is text or its bytes');
  return readAsset(text, { maxBytes: FORMAT.dataBytesEach });
};

// What a host needs to know about a HyperSVG without playing it (src/still.mjs describeDoc). asset: the file's text or
// bytes. Throws {code, message} for a file that is no HyperSVG or was changed after packing.
export function describe(asset) {
  const a = read(asset);
  let doc;
  try { doc = JSON.parse(a.files['experience.json']); } catch { throw fault('E-ASSET', 'the asset has no experience.json'); }
  return describeDoc(a.id, doc, a.files[a.drawing], a.minPlayer ?? null);
}

// The first paint of a HyperSVG as one plain SVG (src/still.mjs drawStill). options: inputs (the starting values, as
// mount's inputs), colors (the host's colours), theme, size, options, language, schemas, modules.
// Returns {svg, roles, dropped, warnings}: roles, the host colours used (null for none); dropped, the host roles not
// used; warnings, the W-HOST-COLOR-* records the player would send to onError. Throws {code, message} when the file is
// refused or does not start; nothing is drawn then.
export function stillOf(asset, { inputs = {}, colors = null, theme = null, size = null, options = {}, language = null, schemas = null, modules = null } = {}) {
  const a = read(asset);
  const bad = Object.keys(a.files).filter(p => !TEXT.test(p));
  if (bad.length) throw fault('E-ASSET', `an asset holds only its documents and drawings, not ${bad.join(', ')}`);
  const unsafe = assetSafety(a.files);
  if (unsafe.length) throw fault(unsafe[0].code, unsafe.map(d => `${d.code} ${d.file} ${d.path}: ${d.message}`).join('; '), { diagnostics: unsafe });
  const source = { read: (rel) => (Object.hasOwn(a.files, rel) ? a.files[rel] : null) };
  const r = schemas ? checkedRead(source, schemas) : leanRead(source);
  const errors = r.diags.filter(d => d.code.startsWith('E-'));
  if (!r.experience || errors.length) { const e = errors[0] || { code: 'E-ASSET', message: 'the asset did not read' }; throw fault(e.code, errors.map(d => `${d.code} ${d.file}${d.path ? ` ${d.path}` : ''}: ${d.message}`).join('; ') || e.message, { diagnostics: errors }); }
  const exp = r.experience;
  const hc = colors === null || colors === undefined ? { roles: null, dropped: [], warnings: [] } : hostColors(exp, colors, theme ?? undefined);
  const { svg } = drawStill(exp, { inputs, theme, colors: hc.roles, size, options, language, modules: modules || undefined });
  return { svg, roles: hc.roles ? { ...hc.roles } : null, dropped: [...hc.dropped], warnings: hc.warnings };
}

// The reader alone, as for a file that matched its integrity (web/asset-lean.mjs leanLoad): an add-on preset refuses.
function leanRead(source) {
  let preset = null;
  const r = readExperience(source, null, { presets: { expand(doc, file) { preset ??= file; return { doc, diags: [] }; } } });
  if (preset) return { experience: null, diags: [{ code: 'E-ASSET', file: preset, message: 'an asset uses no add-on preset' }] };
  if (r.experience?.doc) { const g = withUsedGrants(r.experience); if (Object.keys(g.derived).length) r.experience.doc.grants = g.grants; }
  return r;
}
function checkedRead(source, schemas) {
  if (!schemas || typeof schemas !== 'object' || !schemas.kinds) throw new TypeError('options.schemas is the schema set (spec/2.0/schemas)');
  return loadAsset(source, schemas);
}
