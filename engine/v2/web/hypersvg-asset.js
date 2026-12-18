/*! HyperSVG one-file player (full), engine 2.0.0. HyperSVG player, licensed under the Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0). Copyright 2026 TimeRich Creations. */
// The HyperSVG player in one module, made by engine/v2/tools/bundle-asset.mjs from engine/v2/web/asset-bundle-entry.mjs.
// Experimental (spec 10.16): this file and its exports, the same names as ./asset; checkedParts and logicPort are internal.
const defs = {}; const cache = {};
const __hsvgHere = import.meta.url; // the add-on modules and a pinned capability's schema (D55) are fetched from the package beside it
function req(n) { if (n in cache) return cache[n]; const exp = cache[n] = {}; defs[n](exp); return exp; }
defs[0] = function (exp) { 'use strict'; // engine/v2/web/asset-bundle-entry.mjs

const checked = req(62);
const assetLoad = req(55);
const { bundleCheck } = req(2);
const __reexport1_0 = req(1);
bundleCheck(checked.mountChecked, assetLoad.loadAsset, checked.checkPackage);
const checkedParts = Object.freeze({ mountChecked: checked.mountChecked, loadAsset: assetLoad.loadAsset, checkPackage: checked.checkPackage });

exp.mount = __reexport1_0.mount; exp.mountAsync = __reexport1_0.mountAsync; exp.check = __reexport1_0.check; exp.useSchemas = __reexport1_0.useSchemas; exp.sharedSchemas = __reexport1_0.sharedSchemas; exp.HyperSvgAsset = __reexport1_0.HyperSvgAsset; exp.VERSION = __reexport1_0.VERSION; exp.elementVersion = __reexport1_0.elementVersion; exp.repack = __reexport1_0.repack; exp.readAsset = __reexport1_0.readAsset; exp.stillOf = __reexport1_0.stillOf; exp.describe = __reexport1_0.describe; exp.logicPort = __reexport1_0.logicPort; exp.checkedParts = checkedParts;
};
defs[1] = function (exp) { 'use strict'; // engine/v2/web/asset-web.mjs
exp.mount = mount;
const { mountChecked } = req(62);
const { loadAsset } = req(55);
const { readAsset } = req(23);
const { place, readOnce } = req(2);
const { fitted } = req(50);
req(63);
req(65);
req(67);
const __reexport2_0 = req(2);
const __reexport53_1 = req(53);

const __reexport54_2 = req(54);
function mount(element, assetSvg, inputs = {}, options = {}) {
const asset = readOnce(assetSvg);
const { schemas = null, ...rest } = options || {};
if (!schemas || typeof schemas !== 'object' || !schemas.kinds) throw new TypeError('mount needs options.schemas (spec/2.0/schemas): an asset is checked before it plays');
return fitted(element, asset, () => place(element, asset, inputs, rest, (el, pkg, o) => mountChecked(el, pkg, { ...o, schemas }, loadAsset)));
}
const __reexport3_3 = req(3);

exp.mountAsync = __reexport2_0.mountAsync; exp.check = __reexport2_0.check; exp.useSchemas = __reexport2_0.useSchemas; exp.sharedSchemas = __reexport2_0.sharedSchemas; exp.HyperSvgAsset = __reexport2_0.HyperSvgAsset; exp.VERSION = __reexport2_0.VERSION; exp.elementVersion = __reexport2_0.elementVersion; exp.repack = __reexport53_1.repack; exp.readAsset = readAsset; exp.stillOf = __reexport54_2.stillOf; exp.describe = __reexport54_2.describe; exp.logicPort = __reexport3_3.logicPort;
};
defs[2] = function (exp) { 'use strict'; // engine/v2/web/asset-lean.mjs
exp.readOnce = readOnce; exp.place = place; exp.leanLoad = leanLoad; exp.bundleCheck = bundleCheck; exp.mountAsync = mountAsync; exp.check = check; exp.useSchemas = useSchemas; exp.sharedSchemas = sharedSchemas; exp.colorsText = colorsText; exp.elementVersion = elementVersion;
const { play } = req(30);
const { readAsset, readTrustedAsset, assetPackage } = req(23);
const { readExperience } = req(26);
const { withUsedGrants } = req(28);
const { checkValue, checkContent } = req(6);
const { FORMAT } = req(9);
const { assetSafety } = req(40);
const { verifyIntegrity, integrityOf } = req(41);
const { VERSION } = req(29);
const { addPlace } = req(42);
const { errorDetail } = req(20);
const { SCHEMAS_BASE, SCHEMAS, ADDONS_BASE } = req(44);
const where = req(44);
const { applyHostWords } = req(45);
const { hostColors } = req(46);
const { assetNeeds, assetAddons, assetUsesSound, assetUsesMotionPart, assetUsesDrags } = req(48);
const { loadAddons } = req(49);
const { fitToViewBox, fitted } = req(50);
const { whenSeen, isLazy } = req(51);
const { pointerOnly } = req(52);
const { facingSide, faceFor } = req(43);
const { isPlain } = req(21);

const fault = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
const warnHost = (onError, code, message, extra = {}) => {
const w = { code, message, source: 'host', ...extra };
if (typeof onError === 'function') onError(w); else console.warn(`hsvg: ${code} ${message}`);
};
const TEXT = /\.(json|svg|csv|txt|vtt)$/;
const BOUNDS = ['type', 'minimum', 'maximum', 'step', 'enum', 'maxLength', 'contentType'];
const MAX = { maxBytes: FORMAT.dataBytesEach };
const reads = [new Map(), new Map()];
const safety = new WeakMap();
function readOnce(text, trusted = false) {
const m = reads[+trusted];
let a = m.get(text);
if (!a) {
a = trusted ? readTrustedAsset(text, MAX) : { ...readAsset(text, MAX), digests: readTrustedAsset(text, MAX).digests };
m.set(text, a);
if (m.size > 16) m.delete(m.keys().next().value);
}
return a;
}
function place(element, asset, inputs, { partition = null, onError = null, test = false, timeLimits = null, faultBox = true, nonce = null, theme = null, options = {}, hostWords = null, clock = null, onMove = null, modules = null, colors = null, controls = null, facing = null, sleep, muted } = {}, mountPackage) {
pointerOnly(controls);
facingSide(facing);
const doc = assetDoc(asset);
const needs = assetNeeds(asset.files);
if (needs.length && !modules) throw fault('E-ASSET', `an asset needs no add-on or capability here; this one needs ${needs.join(', ')}: place it with mountAsync or <hypersvg-asset>, which load a pinned capability (D55)`);
safe(asset);
const decls = doc?.inputs && typeof doc.inputs === 'object' ? doc.inputs : {};
if (inputs != null && !isPlain(inputs)) throw fault('E-TYPE', 'the start inputs are a plain object {name: value}');
const given = startValues(decls, inputs, onError);
if (theme !== null && theme !== undefined && !(typeof theme === 'string' && Object.hasOwn(doc?.themes || {}, theme))) {
throw fault('E-AXIS-INPUT', `theme ${JSON.stringify(theme)} is not one of the HyperSVG's themes (${Object.keys(doc?.themes || {}).join(', ') || 'it declares none'})`);
}
const files = { ...asset.files };
const digests = asset.digests ? { ...asset.digests } : null;
if (Object.keys(given).length || theme != null) {
const copy = structuredClone(doc);
if (theme != null) copy.theme = theme;
for (const [name, v] of Object.entries(given)) copy.inputs[name].initial = v;
files['experience.json'] = JSON.stringify(copy);
if (digests) delete digests['experience.json'];
}
const host = mountPackage(element, assetPackage({ id: asset.id, files, digests }), { partition: partition ?? `asset-${asset.id}`, onError, test, timeLimits, faultBox, nonce, options, hostWords, clock, onMove, modules, theme, colors, controls, facing, sleep, muted });
for (const [name, v] of Object.entries(given)) if (JSON.stringify(host.read(name)) !== JSON.stringify(v)) host.set(name, v);
const restart = host.restart;
if (typeof restart === 'function') {
host.restart = (next) => {
if (next === undefined) return restart();
if (!isPlain(next)) throw fault('E-TYPE', 'restart takes the start inputs as a plain object {name: value}');
const now = startValues(decls, next, onError);
for (const name of Object.keys(given)) if (!Object.hasOwn(now, name) && decls[name].initial !== undefined) now[name] = structuredClone(decls[name].initial);
return restart(now);
};
}
host.inputs = () => Object.entries(decls).map(([name, d]) => ({
name, kind: d.kind, ...Object.fromEntries(BOUNDS.filter(k => d[k] !== undefined).map(k => [k, structuredClone(d[k])])),
...(d.initial !== undefined ? { initial: structuredClone(d.initial) } : {}),
...(d.kind !== 'trigger' && d.contentType !== 'freeText' ? { value: host.read(name) } : {}),
}));
host.outputs = () => Object.entries(doc.outputs || {}).filter(([, o]) => o?.kind === 'event' || o?.kind === 'record').map(([name, o]) => ({ name, kind: o.kind }));
const described = host.describe;
if (typeof described === 'function') {
host.describe = () => {
const { name, version, ...rest } = described();
for (const i of rest.inputs || []) i.start = decls[i.name]?.initial === undefined ? null : structuredClone(decls[i.name].initial);
return { name, version, ...(typeof asset.minPlayer === 'string' ? { minPlayer: asset.minPlayer } : {}), ...rest };
};
}
if (typeof element?.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
const send = (type) => (e) => element.dispatchEvent(new CustomEvent(`hsvg:${type}`, { detail: e.detail }));
host.on('hsvg.changed', send('changed'));
host.on('hsvg.settled', send('settled'));
for (const o of host.outputs()) host.on(o.name, send(o.name));
}
return host;
}
function startValues(decls, inputs, onError) {
const given = {};
for (const [name, v] of Object.entries(inputs || {})) {
const d = Object.hasOwn(decls, name) ? decls[name] : null;
if (!d) { warnHost(onError, 'W-HOST-INPUT-UNKNOWN', `${name} is not an input of the asset (${Object.keys(decls).join(', ') || 'it has none'}); it is skipped`, { name }); continue; }
if (d.kind === 'trigger') throw fault('E-REF-UNKNOWN', `${name} is a trigger, not a knob or content field of the asset (${Object.keys(decls).filter(n => decls[n]?.kind !== 'trigger').join(', ') || 'it has none'})`);
const wrong = d.kind === 'content' ? checkContent(d, v) : checkValue(d, v);
if (wrong) throw fault(wrong[0], `${name}: ${wrong[1]}`);
given[name] = structuredClone(v);
}
return given;
}
function assetDoc(asset) {
const bad = Object.keys(asset.files).filter(p => !TEXT.test(p));
if (bad.length) throw fault('E-ASSET', `an asset holds only its documents and drawings, not ${bad.join(', ')}`);
try { return JSON.parse(asset.files['experience.json']); } catch { throw fault('E-ASSET', 'the asset has no experience.json'); }
}
function safe(asset) {
let unsafe = safety.get(asset);
if (!unsafe) safety.set(asset, (unsafe = assetSafety(asset.files)));
if (unsafe.length) throw fault(unsafe[0].code, unsafe.map(d => `${d.code} ${d.file} ${d.path}: ${d.message}`).join('; '), { diagnostics: unsafe });
}
function leanLoad(source) {
let preset = null;
const r = readExperience(source, null, { presets: { expand(doc, file) { preset ??= file; return { doc, diags: [] }; } } });
if (preset) return { experience: null, diags: [{ code: 'E-ASSET', file: preset, message: 'an asset uses no add-on preset' }] };
const errors = r.diags.filter(d => d.code.startsWith('E-'));
if (errors.length) return { ...r, experience: null, diags: errors };
if (r.experience?.doc) { const g = withUsedGrants(r.experience); r.experience.derivedGrants = g.derived; if (Object.keys(g.derived).length) r.experience.doc.grants = g.grants; }
return r;
}
function leanMount(container, pkg, { partition, onError, test, timeLimits, faultBox, nonce, options, hostWords, clock, onMove, modules, theme = null, colors = null, controls = null, facing = null, sleep, muted }) {
const dec = new TextDecoder();
const files = {};
for (const [p, b] of Object.entries(pkg)) if (TEXT.test(p) && p !== 'package.json') files[p] = dec.decode(b);
const assets = (p) => { const b = pkg[p]; if (!b) throw new Error(`no member ${p}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const loaded = leanLoad({ read: (rel) => (rel in files ? files[rel] : null) });
const language = loaded.experience ? applyHostWords(loaded.experience, hostWords) : null;
const state = play(container, { files, schemas: null, assets, partition, onError, test, members: pkg, load: () => loaded, timeLimits, faultBox, nonce, options, language, clock, onMove, modules, theme, colors, checkColors: hostColors, pointerOnly: pointerOnly(controls), face: faceFor(facing), sleep, muted });
if (!state.player) throw fault(state.stopped.code, state.stopped.message, { address: state.stopped.address });
return addPlace(state);
}
let bundled = null;
function bundleCheck(mountChecked, loadAsset, checkPackage = null) { bundled = { mountChecked, loadAsset, checkPackage }; }
async function checkerParts(full) {
if (bundled) return bundled;
if (full) return (await fullPlayer(full)).checkedParts;
const [c, l] = await Promise.all([Promise.resolve().then(() => req(62)), Promise.resolve().then(() => req(55))]);
return { mountChecked: c.mountChecked, loadAsset: l.loadAsset, checkPackage: c.checkPackage };
}
async function checkedMount(schemas, full = null) {
const { mountChecked, loadAsset } = await checkerParts(full);
return (element, pkg, options) => mountChecked(element, pkg, { ...options, schemas }, loadAsset);
}
const needSchemas = (schemas) => { if (!schemas || typeof schemas !== 'object' || !schemas.kinds) throw new TypeError('mount needs options.schemas (spec/2.0/schemas): an asset is checked before it plays'); };
const FULL_PLAYER = where.FULL_PLAYER ?? null;
const fulls = new Map();
function fullAddress(given) {
if (bundled) return null;
const a = given ?? FULL_PLAYER;
if (a == null) return null;
try { return new URL(a, globalThis.document?.baseURI).href; } catch { return String(a); }
}
function fullPlayer(address) {
let got = fulls.get(address);
if (!got) {
got = import(address).then((m) => {
if (m.VERSION !== VERSION) throw fault('E-ASSET', `the full player ${address} is version ${m.VERSION ?? 'unknown'}, this player is ${VERSION}: serve the full one-file player of version ${VERSION}`);
if (!m.checkedParts?.mountChecked || !m.checkedParts?.loadAsset || typeof m.sharedSchemas !== 'function') throw fault('E-ASSET', `${address} is not the full one-file player of version ${VERSION} (it has no checked mount)`);
return m;
}, (e) => { throw fault('E-ASSET', `cannot load the full player ${address}: ${e?.message || e}`); });
fulls.set(address, got);
}
return got;
}
const textOf = (bytes) => new TextDecoder().decode(bytes);
async function mountAsync(element, asset, inputs = {}, { integrity = null, schemas = null, addonBase = null, fullPlayer: given = null, loading = null, ...options } = {}) {
if (isLazy(loading)) await new Promise((go) => whenSeen(element, go));
const bytes = typeof asset === 'string' ? new TextEncoder().encode(asset) : asset instanceof ArrayBuffer ? new Uint8Array(asset) : asset;
if (!(bytes instanceof Uint8Array)) throw fault('E-ASSET', 'a HyperSVG is text or its bytes');
const text = typeof asset === 'string' ? asset : textOf(bytes);
if (integrity == null) {
const a = tooNew(element, bytes, () => readOnce(text));
const full = fullAddress(given);
if (full) fullPlayer(full).catch(() => {});
const set = schemas ?? await schemasFor(full);
needSchemas(set);
const [modules, s] = await Promise.all([addonsOf(a, addonBase), withCapabilities(set, assetNeeds(a.files)), full ? null : soundFor(a)]);
const mountPackage = await checkedMount(s, full);
return fitted(element, a, () => place(element, a, inputs, { ...options, modules }, mountPackage));
}
await verifyIntegrity(bytes, integrity);
const a = tooNew(element, bytes, () => readOnce(text, true));
const [modules] = await Promise.all([addonsOf(a, addonBase), soundFor(a)]);
return fitted(element, a, () => place(element, a, inputs, { ...options, modules }, leanMount));
}
async function check(asset, { schemas = null, fullPlayer: given = null } = {}) {
let id = null; let bytes; let a;
const no = (e) => ({ ok: false, code: e.code, message: e.message, diagnostics: e.diagnostics ?? [{ code: e.code, message: e.message }], warnings: [], id, integrity: null });
try {
bytes = typeof asset === 'string' ? new TextEncoder().encode(asset) : asset instanceof ArrayBuffer ? new Uint8Array(asset) : asset;
if (!(bytes instanceof Uint8Array)) throw fault('E-ASSET', 'a HyperSVG is text or its bytes');
a = readAsset(typeof asset === 'string' ? asset : textOf(bytes), MAX);
id = a.id ?? null;
assetAddons(assetNeeds(a.files), assetDoc(a));
safe(a);
} catch (e) { return no(e?.code ? e : fault('E-HOST-ERROR', `check could not read the file: ${e?.message || e}`)); }
let s; let parts;
try {
const full = fullAddress(given);
const set = schemas ?? await schemasFor(full);
needSchemas(set);
[s, parts] = await Promise.all([withCapabilities(set, assetNeeds(a.files)), checkerParts(full)]);
if (typeof parts?.checkPackage !== 'function') throw new Error(`the full player ${full} has no check: serve the full one-file player of version ${VERSION}`);
} catch (e) { return no(fault('E-HOST-ERROR', `check cannot check here: ${e?.message || e}`)); }
try {
const { warnings } = parts.checkPackage(assetPackage({ id: a.id, files: a.files }), s, parts.loadAsset);
return { ok: true, code: null, message: '', diagnostics: [], warnings, id, integrity: await integrityOf(bytes) };
} catch (e) {
return no(e?.code ? e : fault('E-HOST-ERROR', `check failed: ${e?.message || e}`));
}
}
function tooNew(element, bytes, read) {
try { return read(); } catch (e) { if (e?.minPlayer && element && !element.children?.length) still(element, bytes); throw e; }
}
function still(element, bytes) {
try {
const url = URL.createObjectURL(new Blob([bytes], { type: 'image/svg+xml' }));
const img = document.createElement('img');
img.src = url; img.alt = ''; img.setAttribute('data-hsvg-still', '');
img.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain';
element.replaceChildren(img);
return url;
} catch { return null; }
}
const soundFor = (asset) => (bundled ? null : Promise.all([assetUsesSound(asset.files) && Promise.resolve().then(() => req(63)), assetUsesMotionPart(asset.files) && Promise.resolve().then(() => req(65)), assetUsesDrags(asset.files) && Promise.resolve().then(() => req(67))]));
async function addonsOf(asset, base) {
const needs = assetNeeds(asset.files);
if (!needs.length) return null;
let doc = null; try { doc = JSON.parse(asset.files['experience.json']); } catch {   }
let at = ADDONS_BASE;
if (base != null) { try { at = new URL(base, globalThis.document?.baseURI); } catch { at = String(base); } }
return loadAddons(assetAddons(needs, doc), at);
}
async function withCapabilities(schemas, ids, base = SCHEMAS_BASE) {
const missing = ids.filter(id => !schemas.capabilities?.[id]);
if (!missing.length) return schemas;
const got = await Promise.all(missing.map(id => fetch(new URL(`../capabilities/${id}.schema.json`, base)).then((r) => { if (!r.ok) throw fault('E-ASSET', `cannot load the schema of ${id} (${r.status})`); return r.json(); })));
return { ...schemas, capabilities: { ...schemas.capabilities, ...Object.fromEntries(missing.map((id, i) => [id, got[i]])) } };
}
let shared = SCHEMAS ? Promise.resolve(SCHEMAS) : null;
const KINDS = ['experience', 'scene', 'component', 'shell'];
function useSchemas(schemas) { shared = Promise.resolve(schemas); }
const keep = (p) => { shared = p; p.catch(() => { if (shared === p) shared = null; }); return p; };
function schemasFor(full) {
if (shared) return shared;
return full ? keep(fullPlayer(full).then(m => m.sharedSchemas())) : sharedSchemas();
}
function sharedSchemas(base = SCHEMAS_BASE) {
if (!shared && base === SCHEMAS_BASE && fullAddress(null)) return schemasFor(fullAddress(null));
const get = (file) => fetch(new URL(file, base)).then((r) => { if (!r.ok) throw fault('E-ASSET', `cannot load the schema ${file} (${r.status})`); return r.json(); });
return shared ?? keep(Promise.all([...KINDS.map(k => get(`${k}.schema.json`)), get('document.schema.json'), get('drawing.rules.json')])
.then((all) => ({ kinds: Object.fromEntries(KINDS.map((k, i) => [k, all[i]])), document: all[KINDS.length], drawing: all[KINDS.length + 1], capabilities: {}, addons: {} })));
}
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const attrsOf = (name) => [...new Set([name.toLowerCase(), kebab(name)])];
const OWN = ['src', 'integrity', 'addon-base', 'loading'];
const OPTS = ['theme', 'fault-box', 'colors', 'partition', 'controls', 'facing'];
function colorsText(text) {
if (text === null || text === undefined) return null;
const out = {};
for (const part of String(text).split(';')) {
const at = part.indexOf(':');
const role = (at < 0 ? part : part.slice(0, at)).trim();
if (role) out[role] = at < 0 ? '' : part.slice(at + 1).trim();
}
return out;
}
function parsed(d, raw) {
if (d.type === 'number') return Number(raw);
if (d.type === 'boolean') return raw !== 'false';
return raw;
}
const load = (src) => fetch(new URL(src, document.baseURI)).then((r) => { if (!r.ok) throw fault('E-ASSET', `cannot load ${src} (${r.status})`); return r; });
const Base = typeof HTMLElement === 'function' ? HTMLElement : class {};
const EMITS_WAITING = 16;
class HyperSvgAsset extends Base {
static version = VERSION;
constructor() { super(); this._host = null; this._decls = {}; this._waiting = []; this._emits = []; this._run = 0; this.ready = null; }
connectedCallback() {
if (this._host || this._loading || this._unsee) return;
if (this.getAttribute('loading') === 'lazy') this._lazy(); else this._start();
}
disconnectedCallback() { queueMicrotask(() => { if (!this.isConnected) { this._stop(); this._dropEmits(fault('E-HOST-CLOSED', 'the element left the page')); } }); }
get host() { return this._host; }
get colors() { return colorsText(this.getAttribute('colors')); }
set colors(v) { if (v === null || v === undefined) this.removeAttribute('colors'); else this.setAttribute('colors', typeof v === 'string' ? v : Object.entries(v).map(([k, c]) => `${k}: ${c}`).join('; ')); }
inputs() { return this._host ? this._host.inputs() : []; }
read(name) { if (!this._host) throw fault('E-HOST-CLOSED', 'the asset is not playing yet; await element.ready'); return this._host.read(name); }
set(name, value) { if (!this._host) throw fault('E-HOST-CLOSED', 'the asset is not playing yet; await element.ready'); return this._host.set(name, value); }
emit(name, payload = undefined) {
if (this._host) return this._host.emit(name, payload);
if (this._emits.length >= EMITS_WAITING) return Promise.reject(fault('E-HOST-CLOSED', `the asset is not playing yet and ${EMITS_WAITING} emits already wait; await element.ready`));
try { payload = structuredClone(payload); } catch {   }
return new Promise((y, n) => this._emits.push([name, payload, y, n]));
}
_dropEmits(e) { for (const w of this._emits.splice(0)) w[3](e); }
on(name, fn) {
if (this._host) return this._host.on(name, fn);
const w = { name, fn, off: null }; this._waiting.push(w);
return () => { w.fn = null; w.off?.(); };
}
_isInput(attr) { return Object.keys(this._decls).some(n => this._decls[n].kind !== 'trigger' && attrsOf(n).includes(attr)); }
_attrInputs() {
const out = {};
for (const [name, d] of Object.entries(this._decls)) {
if (d.kind === 'trigger') continue;
const a = attrsOf(name).find(x => !OWN.includes(x) && this.hasAttribute(x));
if (a !== undefined) out[name] = parsed(d, this.getAttribute(a));
}
return out;
}
_lazy() {
let go; let near = false;
const run = this._run;
this.ready = new Promise((r) => { go = r; }).then(() => { if (run !== this._run) return null; this._start(); return this.ready; });
this.ready.catch(() => {});
const stop = whenSeen(this, () => { near = true; this._unsee = null; go(); });
if (!near) this._unsee = stop;
}
_start() {
const run = ++this._run;
this._loading = true;
this.removeAttribute('data-hsvg-refused');
let bytes = null; let text = null; let matched = false;
const integrity = this.getAttribute('integrity');
this.ready = (async () => {
const src = this.getAttribute('src');
if (!src) throw fault('E-ASSET', '<hypersvg-asset> needs src, the address of a HyperSVG');
let mountPackage; let asset; let viaFull = false;
const addonBase = this.getAttribute('addon-base');
if (integrity === null) {
let schemas;
const full = fullAddress(null);
[text, schemas] = await Promise.all([load(src).then(r => r.text()), schemasFor(full)]);
if (run !== this._run) return null;
asset = readOnce(text);
mountPackage = await checkedMount(await withCapabilities(schemas, assetNeeds(asset.files)), full);
viaFull = !!full;
} else {
bytes = new Uint8Array(await (await load(src)).arrayBuffer());
await verifyIntegrity(bytes, integrity);
matched = true;
text = textOf(bytes);
asset = readOnce(text, true);
mountPackage = leanMount;
}
const [modules] = await Promise.all([addonsOf(asset, addonBase), viaFull ? null : soundFor(asset)]);
if (run !== this._run) return null;
try { this._decls = JSON.parse(asset.files['experience.json'])?.inputs || {}; } catch { this._decls = {}; }
const undo = fitToViewBox(this, asset);
const stage = document.createElement('div');
stage.style.cssText = 'position:relative;width:100%;height:100%';
const fallback = [...this.childNodes];
this.replaceChildren(stage);
let host;
const opt = (a) => (this.hasAttribute(a) && !this._isInput(a) ? this.getAttribute(a) : null);
try { host = place(stage, asset, this._attrInputs(), { onError: (d) => this._error(d), theme: opt('theme'), colors: colorsText(opt('colors')), partition: opt('partition'), faultBox: opt('fault-box') !== 'hidden', nonce: this.nonce || null, controls: opt('controls'), facing: opt('facing'), modules }, mountPackage); } catch (e) { this.replaceChildren(...fallback); undo?.(); throw e; }
this._host = host;
host.on('hsvg.changed', (e) => this._send('changed', e.detail));
host.on('hsvg.settled', (e) => this._send('settled', e.detail));
for (const o of host.outputs()) host.on(o.name, (e) => this._send(o.name, e.detail));
for (const w of this._waiting.splice(0)) if (w.fn) w.off = host.on(w.name, w.fn);
for (const [name, payload, y, n] of this._emits.splice(0)) { try { host.emit(name, payload).then(y, n); } catch (e) { n(e); } }
this._watch = new MutationObserver((records) => this._changed(records));
this._watch.observe(this, { attributes: true });
return host;
})().catch((e) => {
if (run === this._run) {
if ((matched || e?.minPlayer) && !this.children.length) this._still(bytes ?? new TextEncoder().encode(text ?? ''));
this.setAttribute('data-hsvg-refused', e.code || 'error'); this._error({ code: e.code || null, message: e.message });
this._dropEmits(e);
}
throw e;
}).finally(() => { if (run === this._run) this._loading = false; });
this.ready.catch(() => {});
}
_still(bytes) { this._stillUrl = still(this, bytes); }
_changed(records) {
for (const r of records) {
if (r.attributeName === 'loading') continue;
if (r.attributeName === 'facing' && !this._isInput('facing')) { try { this._host.facing(this.getAttribute('facing') ?? 'right'); } catch (e) { this._error({ code: e.code || null, message: e.message }); } continue; }
if (OWN.includes(r.attributeName) || (OPTS.includes(r.attributeName) && !this._isInput(r.attributeName))) { this._stop(); this._start(); return; }
const name = Object.keys(this._decls).find(n => this._decls[n].kind !== 'trigger' && attrsOf(n).includes(r.attributeName));
if (!name) continue;
const d = this._decls[name];
const raw = this.getAttribute(r.attributeName);
try { this._host.set(name, raw === null ? structuredClone(d.initial) : parsed(d, raw)); } catch (e) { this._error({ code: e.code || null, message: e.message }); }
}
}
_send(name, detail) { this.dispatchEvent(new CustomEvent(`hsvg:${name}`, { detail })); }
_error(d) { this._send('error', errorDetail(d)); }
_stop() {
this._run++;
this._unsee?.(); this._unsee = null;
this._watch?.disconnect(); this._watch = null;
try { this._host?.destroy(); } catch {   }
this._host = null; this._loading = false;
if (this._stillUrl) { URL.revokeObjectURL(this._stillUrl); this._stillUrl = null; }
this.replaceChildren();
}
}
function elementVersion() {
const c = typeof customElements !== 'undefined' ? customElements.get('hypersvg-asset') : null;
return c ? (c.version ?? 'unknown') : null;
}
if (typeof customElements !== 'undefined') {
if (!customElements.get('hypersvg-asset')) customElements.define('hypersvg-asset', HyperSvgAsset);
else if (elementVersion() !== VERSION) console.warn(`hsvg: <hypersvg-asset> is already defined by player ${elementVersion()}; this copy (${VERSION}) is not used for it`);
}
const __reexport3_0 = req(3);

exp.VERSION = VERSION; exp.logicPort = __reexport3_0.logicPort; exp.EMITS_WAITING = EMITS_WAITING; exp.HyperSvgAsset = HyperSvgAsset;
};
defs[3] = function (exp) { 'use strict'; // engine/v2/web/logic-port.mjs

const { logic, canonicalJson, stateDocument, fingerprint, fingerprintOf } = req(4);
const { readAsset } = req(23);
const { readExperience } = req(26);
const { withUsedGrants } = req(28);
const { VERSION } = req(29);
const TEXT = /\.(json|svg|csv|txt|vtt)$/;
const fault = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
function loadTrusted(files) {
if (!files || typeof files !== 'object') throw fault('E-TYPE', 'loadTrusted takes the package\'s members: {path: text or bytes}');
const dec = new TextDecoder();
const texts = {};
for (const [p, v] of Object.entries(files)) {
if (p === 'package.json' || !TEXT.test(p)) continue;
texts[p] = typeof v === 'string' ? v : dec.decode(v);
}
let preset = null;
const r = readExperience({ read: (rel) => (rel in texts ? texts[rel] : null) }, null, { presets: { expand(doc, file) { preset ??= file; return { doc, diags: [] }; } } });
if (preset) throw fault('E-ASSET', `${preset}: an asset uses no add-on preset`);
const errors = r.diags.filter(d => d.code.startsWith('E-'));
if (errors.length) throw fault(errors[0].code, errors.map(d => `${d.code} ${d.file}${d.path ? ` ${d.path}` : ''}: ${d.message}`).join('; '), { diagnostics: errors });
if (!r.experience?.doc) throw fault('E-ASSET', 'the package has no experience');
const g = withUsedGrants(r.experience);
r.experience.derivedGrants = g.derived;
if (Object.keys(g.derived).length) r.experience.doc.grants = g.grants;
return r.experience;
}
const logicPort = Object.freeze({ VERSION, logic, canonicalJson, stateDocument, fingerprint, fingerprintOf, readAsset, loadTrusted });

exp.logicPort = logicPort;
};
defs[4] = function (exp) { 'use strict'; // engine/v2/src/logic-core.mjs
exp.canonicalJson = canonicalJson; exp.stateDocument = stateDocument; exp.logic = logic;
const { Player } = req(5);
const { hostApi } = req(19);
const { errorDetail } = req(20);
const { MOVES, EngineFault, checkValue } = req(6);
const { startInputsProblem } = req(21);
const { sha256 } = req(22);
const refuse = (code, message) => { const e = new Error(message); e.code = code; throw e; };
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const BUILT_IN = ['entered', 'ended', 'openUrl', 'firstInput', 'hookHealth'];
function canonicalJson(v) {
if (v === null || typeof v !== 'object') return v === undefined ? 'null' : JSON.stringify(v);
if (Array.isArray(v)) return `[${v.map(canonicalJson).join(',')}]`;
return `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${canonicalJson(v[k])}`).join(',')}}`;
}
function stateDocument(player) {
const s = player.state;
const free = Object.keys(player.exp.doc.inputs || {}).filter(n => player.exp.doc.inputs[n]?.contentType === 'freeText');
const blocks = { ...s.blocks };
if (free.length && blocks.experience) {
const inputs = { ...blocks.experience.inputs };
for (const n of free) if (typeof inputs[n] === 'string') inputs[n] = { freeText: inputs[n].length };
blocks.experience = { ...blocks.experience, inputs };
}
const { layout, ...ambient } = s.ambient;
void layout;
const doc = { now: s.now, seq: s.seq, blocks, timers: s.timers, records: s.records, ambient, story: s.story, pauses: player.hostPauses || [] };
if (s.firstInput) doc.firstInput = true;
if (player.stopped) doc.stopped = player.stopped.code || 'fault';
return JSON.parse(JSON.stringify(doc));
}
const fingerprintOf = (doc) => sha256(new TextEncoder().encode(canonicalJson(doc)));
const fingerprint = (player) => fingerprintOf(stateDocument(player));
function logic(source, { clock = null, epochMs = null, onMove = null, host = null, options = {}, capabilities = {}, modules = null, storage = undefined, onError = null } = {}) {
if (clock !== null && typeof clock !== 'function') refuse('E-TYPE', 'clock is a function (engineMs) -> UTC ms');
if (onMove !== null && typeof onMove !== 'function') refuse('E-TYPE', 'onMove is a function');
if (source && source['package.json'] instanceof Uint8Array) refuse('E-TYPE', 'the logic core takes an experience already read: give a package to ./logic, which checks it');
const experience = source;
if (!experience?.doc) refuse('E-TYPE', 'logic takes a package or a checked experience');
const player = new Player(experience, { capabilities, host, options, modules, storage, ...(typeof epochMs === 'number' ? { epochMs } : { wallClock: clock || (() => Date.now()) }), ...(onMove ? { onMove } : {}) });
const api = hostApi(player, { onError: onError && ((d) => onError(errorDetail(d))), test: true });
const outs = experience.doc.outputs || {};
const heard = [];
player.on(({ outputs }) => { for (const { name, ...detail } of outputs) if (BUILT_IN.includes(name) || outs[name]?.kind === 'event' || outs[name]?.kind === 'record') heard.push(JSON.parse(JSON.stringify({ t: player.state.now, name, detail }))); });
const advance = (ms) => {
if (!(typeof ms === 'number' && ms >= 0 && Number.isFinite(ms))) refuse('E-RANGE', 'advance takes a number of ms, 0 or more');
return player.advance(ms);
};
const feed = (move) => {
if (!isObj(move) || typeof move.t !== 'number' || typeof move.source !== 'string' || !Array.isArray(move.payload)) refuse('E-TYPE', 'a move is {t, source, payload}: a number, a string and an array');
player.fed = true;
if (move.t < player.state.now) refuse('E-RANGE', `a move at ${move.t} ms comes after engine time ${player.state.now} ms: feed moves in their order`);
if (move.t > player.state.now) advance(move.t - player.state.now);
const args = move.payload.map(x => (x === null ? undefined : structuredClone(x)));
const { source: s } = move;
const asText = (n, d) => { if (n < 0 || n > 536870888) throw new EngineFault('E-RANGE', `a freeText length of ${n} is not a string length`); return 'x'.repeat(Math.min(n, d?.type === 'string' && Number.isInteger(d.maxLength) ? d.maxLength + 1 : 1)); };
if (s === 'setInput' && isObj(args[1]) && Number.isInteger(args[1].freeText)) args[1] = asText(args[1].freeText, player.exp.doc.inputs?.[args[0]]);
if (s === 'restart' && args[0] !== undefined) {
const decls = player.exp.doc.inputs || {};
if (isObj(args[0])) for (const [k, v] of Object.entries(args[0])) if (decls[k]?.contentType === 'freeText' && isObj(v) && Number.isInteger(v.freeText)) args[0][k] = asText(v.freeText, decls[k]);
const bad = startInputsProblem(decls, args[0]);
if (bad) return { ok: false, fault: new EngineFault(bad[0], bad[1], 'experience') };
}
if (s === 'trigger') {
const decl = player.exp.doc.inputs?.[args[0]], p = args[1] ?? {};
const bad = decl?.kind !== 'trigger' ? ['E-REF-UNKNOWN', `${args[0]} is not a trigger of the experience`] : decl.payload ? checkValue(decl.payload, p) : !isObj(p) || Object.keys(p).length ? ['E-TYPE', 'the trigger takes no payload'] : null;
if (bad) return { ok: false, fault: new EngineFault(bad[0], `${args[0]}: ${bad[1]}`, 'experience') };
args[1] = p;
}
if (s === 'start' && args[0] !== undefined) {
const amb = args[0];
const bad = !isObj(amb) ? 'start takes the ambient values as a plain object' : Object.hasOwn(amb, 'language') && typeof amb.language !== 'string' ? 'the ambient language is a string' : null;
if (bad) return { ok: false, fault: new EngineFault('E-TYPE', bad, 'experience') };
args[0] = { ...player.state.ambient, ...amb };
}
if (s !== 'advance' && MOVES.includes(s)) return player[s](...args);
if (s === 'door') return { ok: true, ignored: 'needs a page' };
const [cap, fn, ...more] = s.split('.');
const whole = fn ? cap + fn[0].toUpperCase() + fn.slice(1) : '';
if (!more.length && player.exposedNames?.has(cap) && typeof player[cap]?.[fn] === 'function') return player[cap][fn](...args) ?? { ok: true };
if (!more.length && player.exposedNames?.has(whole) && typeof player[whole] === 'function') return player[whole](...args) ?? { ok: true };
return refuse('E-REF-UNKNOWN', `${s} is not a move this player takes`);
};
return {
feed,
start: () => player.start(),
advance,
read: (name) => api.read(name),
heard,
fingerprint: () => fingerprint(player),
state: () => stateDocument(player),
get now() { return player.state.now; },
host: api,
player,
};
}

exp.fingerprintOf = fingerprintOf; exp.fingerprint = fingerprint;
};
defs[5] = function (exp) { 'use strict'; // engine/v2/src/story.mjs

const { Engine, EngineFault, OFF } = req(6);
const { FORMAT } = req(9);
const { endsOf } = req(18);

const fault = (code, msg, addr) => { throw new EngineFault(code, msg, addr); };
class Player extends Engine {
constructor(experience, opts = {}) {
super(experience, opts);
const story = experience.doc.story || {};
this.story = story;
this.links = [...(story.links || []).map((l, i) => (l.id === undefined ? { ...l, id: `links[${i}]` } : l)), ...this.chapterLinks(story.chapters || [])];
this.shellId = experience.shell?.doc?.id || null;
this.ends = endsOf(story, this.links, this.shellId);
this.resetStory();
this.onOutcome = (scene, name, payload) => this.outcome(scene, name, payload);
this.onTimedLink = (t) => this.timedLink(t);
this.outputsLog = [];
this.on(({ outputs }) => { for (const o of outputs) this.outputsLog.push(o); });
}
resetStory() {
this.state.story = { current: null, stack: [], counts: {}, visits: {}, resume: null, painted: {}, held: [], endedReported: {} };
const g = this.stored.graph(this.story.lifetime);
if (g) {
const counts = (o) => (o && typeof o === 'object' && !Array.isArray(o) && Object.values(o).every(n => Number.isInteger(n) && n >= 0) ? o : {});
this.state.story.counts = counts(g.counts);
this.state.story.visits = counts(g.visits);
this.state.story.resume = typeof g.resume === 'string' && this.exp.scenes[g.resume] ? g.resume : null;
this.caps.restoreKept(this.state.blocks.experience, g.capabilities);
}
}
restart(starts) {
const inputs = structuredClone(starts || this.state.blocks.experience.inputs);
this.resetEngine();
Object.assign(this.state.blocks.experience.inputs, inputs);
this.resetStory();
return this.start();
}
chapterLinks(chapters) {
const out = [];
for (const c of chapters) {
if (!c.next) continue;
const look = () => (c.transition ? { transition: c.transition, transitionMs: c.transitionMs, ...(c.slideFrom ? { slideFrom: c.slideFrom } : {}) } : {});
c.scenes.forEach((s, i) => {
const scene = typeof s === 'string' ? s : s.scene;
out.push({ id: `${c.id}-next-${i + 1}`, from: scene, on: c.next, chapter: c.id, step: i, dir: 1, ...look() });
if (c.back) out.push({ id: `${c.id}-back-${i + 1}`, from: scene, on: c.back, chapter: c.id, step: i, dir: -1, ...look() });
});
}
return out;
}
chapter(id) { return (this.story.chapters || []).find(c => c.id === id); }
presentStep(c, from, dir) {
for (let i = from; i >= 0 && i < c.scenes.length; i += dir) {
const s = c.scenes[i];
if (typeof s === 'object' && s.skipWhen && this.eval('experience', s.skipWhen) === true) continue;
return typeof s === 'string' ? s : s.scene;
}
return null;
}
chapterNow() {
const id = this.state.story?.current;
const c = id && (this.story.chapters || []).find(x => x.scenes.some(s => (typeof s === 'string' ? s : s.scene) === id));
if (!c) return super.chapterNow();
const name = (s) => (typeof s === 'string' ? s : s.scene);
const steps = c.next ? c.scenes.filter(s => name(s) === id || !(typeof s === 'object' && s.skipWhen && this.eval('experience', s.skipWhen) === true)) : c.scenes;
return { id: c.id, index: steps.findIndex(s => name(s) === id), count: steps.length };
}
noteChapter() {
const now = this.chapterNow();
const s = this.state.story;
const differs = !!s.chapterSeen && (s.chapterSeen.id !== now.id || s.chapterSeen.index !== now.index || s.chapterSeen.count !== now.count);
if (differs) this.queueAll('changed:chapter');
s.chapterSeen = now;
return differs;
}
drain() {
super.drain();
if (!this.story.chapters?.length || !this.state.story?.chapterSeen) return;
while (this.noteChapter()) super.drain();
}
resolveTo(to) {
const c = this.chapter(to);
if (!c) return to;
return this.presentStep(c, 0, 1) ?? this.resolveTo(c.after);
}
start(ambient) {
if (ambient) this.state.ambient = structuredClone(ambient);
const r = this.transaction('host', () => {
const s = this.state.story;
let to = s.resume;
if (!to) {
const st = this.story.start;
if (typeof st === 'string') to = st;
else if (Array.isArray(st)) to = st.find(e => e.when === undefined || this.eval('experience', e.when) === true)?.to;
else fault('E-STORY-FALLBACK', 'no start', 'experience');
}
if (this.shellId && !this.state.blocks[this.shellId]) this.mount(this.shellId, 'shell', this.shellId);
this.enter(this.resolveTo(to), '', {});
for (const n of this.stored.takeNotices()) this.queueAll(n);
});
this.afterCommit();
return r;
}
pauseReasons() { return [...(this.openDialogs().some(d => d.pauses) ? ['dialog'] : []), ...(this.hostPauses || [])]; }
pausedStage() { return this.pauseReasons().length ? this.scene : null; }
setPause(reason, on) {
this.hostPauses = (this.hostPauses || []).filter(r => r !== reason).concat(on ? [reason] : []);
this.updatePause();
}
updatePause() {
if (this.pausing || this.stopped || !this.state.story?.current) return;
const stage = this.pauseReasons();
const scene = this.scene;
const st = this.clockStates();
if (this.stopped) return;
const was = this.state.story.heldBy || {};
const now = {};
for (const a of Object.keys(this.state.blocks)) {
const r = [...(a === scene || a.startsWith(scene + '/') ? stage : []), ...(st?.get(a)?.authored ? ['authored'] : [])];
if (r.length) now[a] = r;
}
const heard = new Map();
for (const a of Object.keys(this.state.blocks)) {
if (!(a in was) && !this.state.story.heldSeen?.[a]) continue;
const w = was[a] || []; const n = now[a] || [];
if (!!w.length === !!n.length) continue;
const key = n.length ? `paused ${n[0]}` : `resumed ${w[w.length - 1]}`;
if (!heard.has(key)) heard.set(key, []);
heard.get(key).push(a);
}
const seen = Object.fromEntries(Object.keys(this.state.blocks).map(a => [a, true]));
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
if (!heard.size) { if (!same(was, now)) this.state.story.heldBy = now; this.state.story.heldSeen = seen; this.state.story.pausedBy = stage; return; }
this.pausing = true;
let r;
try {
r = this.transaction('host', () => {
this.state.story.pausedBy = stage;
this.state.story.heldBy = now;
this.state.story.heldSeen = seen;
for (const [key, list] of heard) { const [name, reason] = key.split(' '); this.fanOut(list, name, { reason }); }
});
} finally { this.pausing = false; }
if (!r.ok) { this.stop(r.fault, 'pause'); return; }
this.afterCommit();
}
graphMemory() {
const s = this.state.story;
if (!s) return null;
const kept = this.caps.kept(this.state.blocks.experience);
return { counts: s.counts, visits: s.visits, resume: s.resume, ...(Object.keys(kept).length ? { capabilities: kept } : {}) };
}
resetSaved(settings) {
super.resetSaved(settings);
const s = this.state.story;
s.counts = {}; s.visits = {}; s.resume = null;
}
clearStorage() { this.stored.clear(); }
get scene() { return this.state.story.current; }
music() {
const id = this.scene;
const scene = id && this.exp.scenes[id]?.doc.music;
const shell = this.shellId && this.state.blocks[this.shellId] ? this.exp.shell?.doc?.music : null;
const m = scene || shell;
if (!m) return null;
return { sound: m.sound, fadeMs: m.fadeMs ?? this.exp.doc.audio?.fadeMs ?? 400, gain: m.gain ?? 1, ...(scene && m.whilePaused === 'pause' ? { owner: id } : {}) };
}
enter(id, linkId, carry) {
if (!this.exp.scenes[id]) fault('E-REF-UNKNOWN', `no scene ${id}`, 'experience');
const s = this.state.story;
this.mount(id, 'scene', id, null, carry);
s.current = id;
s.visits[id] = (s.visits[id] || 0) + 1;
s.painted[id] = false;
if ((this.story.resumeAt || []).includes(id)) s.resume = id;
this.noteChapter();
this.state.outputs.push({ name: 'entered', slot: 'stage', scene: id, link: linkId });
let timed = 0;
for (const l of this.links) {
if (l.from !== id || l.afterMs === undefined) continue;
const ms = this.linkEval(id, l.afterMs, {});
if (typeof ms !== 'number' || ms < 1 || ms > 3600000) fault('E-RANGE', `afterMs ${ms} of ${l.id} is outside 1..3600000`, id);
this.state.timers.push({ ...this.personTimer(ms), seq: this.state.seq++, owner: id, link: l.id, late: true });
timed++;
}
if (this.ends.includes(id)) {
s.resume = null;
if (!timed) this.reportEnded(id);
}
}
reportEnded(id) { if (this.state.story.endedReported[id] !== this.state.story.visits[id]) { this.state.story.endedReported[id] = this.state.story.visits[id]; this.state.outputs.push({ name: 'ended', scene: id }); } }
leave(address) {
const doc = this.def(address);
if (!doc) return;
const b = this.state.blocks[address];
if (!b || (this.leaving ??= new Set()).has(b)) return;
if (b.wait) return void this.unmount(address);
this.leaving.add(b);
try {
const gone = () => this.state.blocks[address] !== b;
for (const u of [...b.uses].reverse()) {
if (u.keys) for (const k of [...u.keys, ...u.off || []].reverse()) this.leave(`${address}/${u.id}[${k}]`);
else this.leave(`${address}/${u.id}`);
if (gone()) return;
}
for (const mid of Object.keys(doc.machines || {}).reverse()) { if (b.machines[mid]) this.exitTo(address, mid, 0); if (gone()) return; }
this.runActions(address, doc.exit, 'exit');
if (gone()) return;
this.unmount(address);
this.queue = this.queue.filter(e => {
if (e.address !== address && !e.address.startsWith(address + '/')) return true;
if (e.address !== address || b.kind !== 'component' || doc.outputs?.[e.name]?.kind !== 'event') return false;
e.left = { b, doc };
return true;
});
} finally { this.leaving.delete(b); }
}
linkEval(sceneId, f, payload, decl) {
const scene = this.state.blocks[sceneId];
const doc = this.def(sceneId);
const results = {};
for (const [k, o] of Object.entries(doc?.outputs || {})) if (o.kind === 'result') Object.defineProperty(results, k, { enumerable: true, get: () => this.eval(sceneId, o.value) });
return this.slot('experience', decl, f, { event: payload, ...(scene?.inputs || {}), ...results });
}
eligible(l, payload) {
const s = this.state.story;
if (l.max !== undefined && (s.counts[l.id] || 0) >= l.max) return false;
if (l.return && !s.stack.length) return false;
if (l.when !== undefined && this.linkEval(l.from, l.when, payload) !== true) return false;
return true;
}
linkHears(scene, name) { return this.links.some(l => l.from === scene && l.on === name); }
outcome(scene, name, payload) {
const s = this.state.story;
const fromShell = scene === this.shellId;
if (scene !== s.current && !fromShell) return;
const link = this.links.find(l => l.from === scene && l.on === name && l.afterMs === undefined && l.choice === undefined && this.eligible(l, payload));
if (!link) return;
if (!fromShell && !s.painted[scene]) { s.held.push({ scene, name, payload }); return; }
this.fireLink(link, payload);
}
fireLink(l, payload) {
const s = this.state.story;
const from = s.current;
const carry = {};
for (const [k, f] of Object.entries(l.carry || {})) carry[k] = this.linkEval(from, f, payload, this.exp.scenes[l.to]?.doc?.inputs?.[k]);
s.counts[l.id] = (s.counts[l.id] || 0) + 1;
if (l.return) {
const caller = s.stack.pop();
this.leave(from);
s.current = caller.scene;
if (caller.suspendedAt !== undefined) this.holdTime(caller.scene, this.state.now - caller.suspendedAt);
for (const t of caller.timers) { const { remaining, ...rest } = t; this.state.timers.push({ ...rest, due: t.scale === 0 ? OFF : this.state.now + remaining, seq: this.state.seq++ }); }
this.state.outputs.push({ name: 'entered', slot: 'stage', scene: caller.scene, link: l.id });
this.queue.push({ address: caller.scene, name: 'returned', payload: { scene: from } });
this.noteChapter();
return;
}
let to = l.to;
if (l.chapter) {
const c = this.chapter(l.chapter);
const next = this.presentStep(c, l.step + l.dir, l.dir);
to = next ?? (l.dir > 0 ? c.after : c.before);
if (!to) return;
}
to = this.resolveTo(to);
if (l.visit) {
if (s.stack.length >= FORMAT.visitStack) fault('E-RETURN', `the visit stack would hold ${FORMAT.visitStack + 1} scenes`, from);
const mine = (t) => t.owner === from || t.owner.startsWith(from + '/');
const timers = this.state.timers.filter(mine).map(t => ({ ...t, remaining: t.scale === 0 ? 0 : t.due - this.state.now }));
this.state.timers = this.state.timers.filter(t => !mine(t));
s.stack.push({ scene: from, timers, suspendedAt: this.state.now });
} else {
const callers = s.stack.map(x => this.state.blocks[x.scene]).filter(Boolean);
const closing = (this.closing ??= new Set());
for (const b of callers) closing.add(b);
try {
this.leave(from);
while (s.stack.length) this.leave(s.stack.pop().scene);
} finally { for (const b of callers) closing.delete(b); }
}
this.enter(to, l.id, carry);
}
timedLink(t) {
const s = this.state.story;
const l = this.links.find(x => x.id === t.link);
if (!l || s.current !== t.owner) return;
if (this.eligible(l, {})) this.fireLink(l, {});
if (this.ends.includes(t.owner) && !this.state.timers.some(x => x.owner === t.owner && x.link)) this.reportEnded(t.owner);
}
choices() {
const s = this.state.story;
return this.links.filter(l => l.from === s.current && l.choice !== undefined && this.eligible(l, {})).map(l => ({ id: l.id, label: this.template(s.current, l.choice) }));
}
pick(linkId) {
const r = this.transaction('person', () => {
const l = this.links.find(x => x.id === linkId && x.choice !== undefined && x.from === this.state.story.current);
if (!l || !this.eligible(l, {})) fault('E-STORY-CHOICE-PLACE', `${linkId} is not an eligible choice`, this.state.story.current);
this.fireLink(l, {});
});
this.afterCommit();
return r;
}
afterCommit() {
if (this.stopped) return { ok: false, fault: this.stopped, stopped: true };
const s = this.state.story;
if (s.current && !s.painted[s.current]) s.painted[s.current] = true;
while (s.held.length) {
const h = s.held.shift();
const r = this.transaction('link', () => this.outcome(h.scene, h.name, h.payload));
if (s.current && !s.painted[s.current]) s.painted[s.current] = true;
if (!r.ok) return r;
}
this.updatePause();
return null;
}
send(address, name, payload = {}, source = 'person') { const r = super.send(address, name, payload, source); this.afterCommit(); return r; }
timerOrder(a, b) { return a.due - b.due || (a.late ? 1 : 0) - (b.late ? 1 : 0) || a.seq - b.seq; }
}

exp.endsOf = endsOf; exp.Player = Player;
};
defs[6] = function (exp) { 'use strict'; // engine/v2/src/runtime.mjs
exp.overflowFault = overflowFault; exp.checkSetting = checkSetting; exp.urlProblem = urlProblem; exp.checkValue = checkValue; exp.wordingOf = wordingOf; exp.markTextColumns = markTextColumns; exp.checkContent = checkContent;
const { channelOf } = req(7);
const { parse, evaluate, renderTemplate, deepEqual, FormulaError, oneName, slotFormula } = req(8);
const { Stored } = req(10);
const { FORMAT, raisedLimits, activeLimits, refusedLimits, refusalMessage } = req(9);
const { installLimits } = req(11);
const { installCapabilities, packageNeeds, needsGap, capabilityNames, registered } = req(14);
const { isTierObject, wordingAt, fieldShown, giveWayRules } = req(16);
const { entryKey } = req(15);
const REFUSED_ONLY = new Set(['host', 'seat', 'widget']);
const WHOLE_FIELD = /^\s*\{\{\s*[A-Za-z_][\w.]*\s*\}\}\s*$/;
const scaled = (t) => t.lineRun === undefined && t.cap === undefined;
const earlier = (a, b) => (!a ? b : !b ? a : b.due < a.due ? b : a);
const ROW_KEY_UNSAFE = new Set(['__proto__', 'prototype', 'constructor']);
class EngineFault extends Error {
constructor(code, message, address) { super(`${code} ${address || ''}: ${message}`); this.code = code; this.address = address; }
}
const fault = (code, msg, addr) => { throw new EngineFault(code, msg, addr); };
function overflowFault(e, address) {
if (e instanceof EngineFault || !(e instanceof RangeError || e?.name === 'InternalError')) return e;
return new EngineFault('E-EVENT-LOOP', `the evaluation went too deep or too large (${String(e.message).slice(0, 80)})`, address);
}
const clone = (v) => (v === undefined ? undefined : structuredClone(v));
const KEY_CODE = /^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$/;
const AMBIENT_SETTINGS = Object.freeze({ muted: { type: 'boolean' }, volume: { type: 'number', minimum: 0, maximum: 1 }, voice: { type: 'boolean' }, reducedMotion: { type: 'boolean' }, timeLimits: { type: 'number', minimum: 0, maximum: 10 } });
function checkSetting(name, v) {
const bad = checkValue(AMBIENT_SETTINGS[name], v);
if (bad) return bad;
if (name === 'timeLimits' && v > 0 && v < 1) return ['E-RANGE', `${v} is between 0 (off) and 1; a time limit is never shortened`];
return null;
}
const OFF = Number.MAX_SAFE_INTEGER;
const motionOf = (a) => a.motionSystem === true || a.motionChosen === true;
const URL_PARAM_ID = /^[a-z][a-z0-9-]{0,63}$/;
const HOST_OUTPUTS = Object.freeze(['entered', 'ended', 'openUrl', 'firstInput', 'hookHealth']);
const SKIP_TOP = new Set(['now', 'seq', 'revision', 'blocks', 'records', 'timers', 'outputs', 'deliveries']);
const AMBIENT = ['now', 'elapsed', 'reducedMotion', 'timeLimits', 'inputMode', 'language', 'size', 'muted', 'volume', 'voice', 'spoken', 'visits', 'canReturn', 'chapter', 'hooks', 'layout'];
const MOVES = Object.freeze(['activate', 'hold', 'key', 'send', 'trigger', 'setInput', 'hostPicture', 'applySettings', 'setPause', 'setSize', 'pick', 'seatInput', 'start', 'restart', 'clearStorage', 'snap', 'closeDialog', 'setLanguage', 'motion', 'shellEvent', 'firstInput', 'advance']);
const own = (o, k) => o != null && typeof o === 'object' && Object.hasOwn(o, k);
function urlProblem(v) {
if ([...v].length > 2048) return 'a url is at most 2048 characters';
if (!/^https:\/\/[^\s\\]+$/i.test(v)) return `${JSON.stringify(v.slice(0, 40))} is not an absolute https: address`;
let u; try { u = new URL(v); } catch { u = null; }
if (!u || u.protocol !== 'https:' || !u.hostname) return `${JSON.stringify(v.slice(0, 40))} is not an absolute https: address`;
return null;
}
const slack = (b) => 1e-9 * Math.max(1, Math.abs(b));
const onBound = (decl, v) => (typeof v !== 'number' || decl?.type !== 'number' ? v : decl.minimum !== undefined && v < decl.minimum ? decl.minimum : decl.maximum !== undefined && v > decl.maximum ? decl.maximum : v);
function checkValue(decl, v, depth = 0) {
if (depth > FORMAT.dataDepth) return ['E-RANGE', `nested deeper than ${FORMAT.dataDepth}`];
const t = decl.type;
const typeOk = t === 'number' ? typeof v === 'number' && Number.isFinite(v) : t === 'boolean' ? typeof v === 'boolean'
: t === 'string' ? typeof v === 'string' : t === 'array' ? Array.isArray(v) : t === 'object' ? v !== null && typeof v === 'object' && !Array.isArray(v) : false;
if (!typeOk) return ['E-TYPE', `expected ${t}, found ${v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v}`];
if (t === 'number') {
if (decl.minimum !== undefined && v < decl.minimum - slack(decl.minimum)) return ['E-RANGE', `${v} is below ${decl.minimum}`];
if (decl.maximum !== undefined && v > decl.maximum + slack(decl.maximum)) return ['E-RANGE', `${v} is above ${decl.maximum}`];
if (decl.step !== undefined) { const n = (v - (decl.minimum ?? 0)) / decl.step; if (Math.abs(n - Math.round(n)) > 1e-9) return ['E-RANGE', `${v} is off the step ${decl.step}`]; }
}
if (t === 'string') {
if (decl.maxLength !== undefined && [...v].length > decl.maxLength) return ['E-RANGE', `longer than ${decl.maxLength}`];
if (decl.enum && !decl.enum.includes(v)) return ['E-RANGE', `${JSON.stringify(v)} is not one of the enum`];
if (decl.contentType === 'url') { const why = urlProblem(v); if (why) return ['E-TYPE', why]; }
}
if (t === 'array') {
if (decl.maxItems !== undefined && v.length > decl.maxItems) return ['E-RANGE', `more than ${decl.maxItems} items`];
if (decl.items) for (const x of v) { const r = checkValue(decl.items, x, depth + 1); if (r) return r; }
}
if (t === 'object' && decl.properties) {
for (const k of Object.keys(v)) if (!own(decl.properties, k)) return ['E-TYPE', `unknown member ${k}`];
const req = Array.isArray(decl.required) ? decl.required : Object.keys(decl.properties);
for (const [k, d] of Object.entries(decl.properties)) {
if (!own(v, k)) { if (req.includes(k)) return ['E-TYPE', `missing member ${k}`]; continue; }
const r = checkValue(d, v[k], depth + 1); if (r) return r;
}
}
return null;
}
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const LANG_KEY = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const isLanguageObject = (v) => isObj(v) && Object.keys(v).length > 0 && Object.keys(v).every(k => LANG_KEY.test(k) && !['short', 'medium', 'rich'].includes(k));
function wordingOf(v, { tier = 'short', language = 'en', defaultLanguage = 'en' } = {}) {
for (let i = 0; i < 4 && isObj(v); i++) {
if (isTierObject(v)) v = wordingAt(v, tier);
else if (isLanguageObject(v)) v = v[language] ?? v[String(language).split('-')[0]] ?? v[defaultLanguage] ?? v[Object.keys(v)[0]];
else break;
}
return v;
}
function emptyOf(decl) {
if (decl.type === 'array') return [];
if (decl.type === 'boolean') return false;
if (decl.type === 'number') return decl.initial ?? 0;
if (decl.type === 'object') return decl.initial;
return '';
}
const CONTENT_TYPES = {};
const ownedType = (decl) => (decl?.contentType === 'richText' ? CONTENT_TYPES.richText ?? { check: () => ['E-NEEDS-MISSING', 'a richText field needs the rich-text capability, which is not installed'], read: () => [] } : null);
const TEXT_COLUMNS = new WeakMap();
function markTextColumns(decl, table) {
const cols = Object.entries(table?.columns || {}).filter(([, c]) => c?.text === true).map(([k]) => k);
if (cols.length && decl && typeof decl === 'object') TEXT_COLUMNS.set(decl, cols);
}
const textCells = (decl, rows, each) => rows.map(r => (isObj(r) ? Object.fromEntries(Object.entries(r).map(([k, x]) => [k, TEXT_COLUMNS.get(decl).includes(k) && isObj(x) ? each(k, x) : x])) : r));
function checkContent(decl, v) {
const own = ownedType(decl);
if (own) return own.check(decl, v, checkValue);
if (TEXT_COLUMNS.has(decl) && Array.isArray(v)) {
let bad = null;
const flat = textCells(decl, v, (k, x) => { bad ??= checkContent(decl.items?.properties?.[k] ?? { type: 'string' }, x); return wordingOf(x); });
return bad ?? checkValue(decl, flat);
}
if (decl?.type === 'string' && isObj(v)) {
const leaves = []; (function walk(x) { if (isObj(x)) Object.values(x).forEach(walk); else leaves.push(x); })(v);
if (!(isTierObject(v) || isLanguageObject(v))) return ['E-TYPE', 'expected string, found object'];
for (const w of leaves) { const bad = checkValue(decl, w); if (bad) return bad; }
return null;
}
return checkValue(decl, v);
}
class WordView {
constructor(engine, address, extra, scopeOf, map) { Object.assign(this, { engine, address, extra, scopeOf, map }); }
get(t, k) { return typeof k === 'string' && own(this.map, k) ? this.engine.wordText(this.address, k, this.map[k], this.extra, this.scopeOf()) : Reflect.get(t, k); }
getOwnPropertyDescriptor(t, k) { const d = Reflect.getOwnPropertyDescriptor(t, k); if (d) d.value = this.get(t, k); return d; }
set() { return false; }
defineProperty() { return false; }
deleteProperty() { return false; }
}
class Engine {
constructor(experience, opts = {}) {
this.exp = experience;
for (const x of [experience, ...Object.values(experience.scenes || {}), experience.shell, ...Object.values(experience.blocks || {})]) {
for (const d of Object.values(x?.doc?.inputs || {})) if (d?.kind === 'content' && typeof d.table === 'string') markTextColumns(d, x.doc.data?.[d.table] ?? experience.doc.data?.[d.table]);
}
this.opts = opts;
const raised = experience.raised ?? raisedLimits([experience.doc]);
const refused = refusedLimits(raised, opts.host ?? null);
if (refused.length) throw new EngineFault('E-HOST-LIMIT', `the host does not allow the limits this experience raises: ${refusalMessage(refused)}`, 'experience');
this.limits = experience.limits ?? activeLimits(raised);
this.defs = Object.fromEntries(Object.entries(experience.blocks || {}).map(([k, b]) => [k, b]));
this.listeners = [];
this.capabilities = opts.capabilities || {};
installLimits(this, EngineFault);
this.caps = installCapabilities(this, EngineFault, opts.modules ?? null);
const gap = needsGap(experience, (id) => this.caps.has(id));
if (gap) throw new EngineFault('E-NEEDS-MISSING', `${gap.field} in ${gap.address} belongs to the capability ${gap.id}, which its needs do not name (10.11)`, gap.address);
for (const n of packageNeeds(experience)) {
if (typeof n !== 'string' || n.startsWith('font:') || n.indexOf('@') < 1) continue;
const name = n.slice(0, n.indexOf('@'));
if (!this.caps.has(name)) throw new EngineFault(name.includes('.') ? 'E-ADDON' : 'E-MODULE-REVIEW', name.includes('.') ? `needs names the add-on ${n}, but no package or host carries its code (a packed page carries it; a host in Node registers it with tools/addons.mjs loadAddons)` : `needs names the module ${n}, but no package or host carries it`, 'experience');
}
if (this.caps.has('fit') && !this.caps.has('ladder')) {
const docs = [experience.doc, experience.shell?.doc, ...Object.values(experience.scenes || {}).map(s => s.doc), ...Object.values(experience.blocks || {}).map(b => b.doc)];
if (giveWayRules(docs).some(r => ['fits', 'limit', 'keep'].includes(r.kind))) throw new EngineFault('E-NEEDS-MISSING', 'give-way rules while playing need the ladder capability, which is not installed', 'experience');
}
this.seatHook = this.caps.list.find(c => c.seatHook)?.seatHook ?? null;
this.seatHook?.bind(Object.freeze({ input: (actor, name, payload) => this.seatInput(actor, name, payload) }));
this.lines = this.caps.runner('lines', this, fault);
this.resetEngine();
if (opts.onMove) for (const k of MOVES) { const f = this[k]; this[k] = (...a) => (k === 'advance' ? this.moveIn(0, 0, () => f.apply(this, a)) : this.moveIn(k, this.movePayload(k, a), () => f.apply(this, a))); }
}
moveIn(source, payload, fn) {
const h = this.opts.onMove;
if (!h || this.moving) return fn();
this.moving = 1;
try {
if (source) try { h(JSON.parse(JSON.stringify({ t: this.state.now, source, payload: payload.map(x => x ?? null) }))); } catch (e) { this.deliveryError(e, 'listener'); }
return fn();
} finally { this.moving = 0; }
}
movePayload(k, a) {
if (k === 'start') return [this.state.ambient];
if (k === 'setInput' && this.exp.doc.inputs?.[a[0]]?.contentType === 'freeText' && typeof a[1] === 'string') return [a[0], { freeText: a[1].length }, ...a.slice(2)];
if (k === 'restart' && a[0]) return [Object.fromEntries(Object.entries(a[0]).map(e => this.movePayload('setInput', e)))];
return a;
}
resetEngine() {
const ambient = this.state?.ambient;
this.state = { now: 0, seq: 0, revision: 0, blocks: {}, timers: [], records: {}, outputs: [], deliveries: [], ambient: ambient ? { ...ambient } : { reducedMotion: false, timeLimits: 1, inputMode: 'pointer', language: this.exp.doc.language || 'en', muted: false, volume: 1, voice: false, canReturn: false, size: { shape: '', width: 0, height: 0 } }, story: null };
this.queue = [];
this.computing = new Set();
this.cache = new WeakMap();
this.counters = { events: 0, actions: 0 };
this.running = this.reading = this.movedAny = 0;
this.source = null;
this.stored = new Stored(this.exp.doc, this.opts.storage);
this.dirty = 'all';
this.mountRoot();
}
changedBlocks(snap) {
const s = this.state;
for (const k of Object.keys(s)) if (!SKIP_TOP.has(k) && JSON.stringify(s[k]) !== JSON.stringify(snap.top[k])) return 'all';
for (const [k, list, n] of snap.records) if (s.records[k] !== list || list.length !== n) return 'all';
if (Object.keys(s.records).length !== snap.records.length) return 'all';
const out = new Set();
const rest = (b) => { const r = {}; for (const k of Object.keys(b)) if (k !== 'values' && k !== 'inputs') r[k] = b[k]; return JSON.stringify(r); };
const differs = (x, y) => { const kx = Object.keys(x); if (kx.length !== Object.keys(y).length) return true; for (const k of kx) if (x[k] !== y[k] || !(k in y)) return true; return false; };
for (const [a, b] of Object.entries(s.blocks)) {
const o = snap.blocks[a];
if (!o || differs(b.values, o.values) || differs(b.inputs, o.inputs) || rest(b) !== JSON.stringify(o.rest)) out.add(a);
}
for (const a of Object.keys(snap.blocks)) if (!s.blocks[a]) out.add(a);
if (out.has('experience')) for (const [a, b] of Object.entries(s.blocks)) if (b.kind === 'scene' || b.kind === 'shell') out.add(a);
for (const a of [...out]) for (let i = a.lastIndexOf('/'); i > 0; i = a.lastIndexOf('/', i - 1)) out.add(a.slice(0, i));
return out;
}
noteChanged(changed) {
if (this.dirty === 'all' || changed === 'all') { this.dirty = 'all'; return; }
for (const a of changed) this.dirty.add(a);
if (this.dirty.size > FORMAT.liveBlockUses) this.dirty = 'all';
}
takeDirty() { const d = this.dirty; this.dirty = new Set(); return d; }
mountRoot() {
const d = this.exp.doc;
const owned = this.caps.missingContentType(d) ?? this.caps.missingField(d);
if (owned) throw new EngineFault('E-NEEDS-MISSING', `${owned.field} needs the ${owned.id} capability, which is not installed`, 'experience');
this.checkInitials(d, 'experience', true);
const values = {};
for (const [k, v] of Object.entries(d.values || {})) values[k] = this.stored.value('experience', k, v);
const inputs = {};
for (const [k, v] of Object.entries(d.inputs || {})) {
if (v.kind === 'trigger') continue;
inputs[k] = v.kind === 'knob' ? this.stored.knob(k, v) : this.caps.inputHook('initial', k, v, this.dataView()) ?? clone(v.initial);
}
this.state.blocks.experience = { kind: 'experience', values, inputs, machines: {}, uses: [], clips: {}, attach: {}, born: 0 };
}
dataView() { return (this.frozenData ??= Object.freeze(structuredClone(this.exp.data || {}))); }
checkInitials(doc, address, inputs) {
const lists = [['value', doc.values]];
if (inputs) lists.push(['input', doc.inputs]);
for (const [what, decls] of lists) for (const [k, decl] of Object.entries(decls || {})) {
if (decl.kind === 'trigger' || decl.initial === undefined) continue;
const bad = checkContent(decl, decl.initial);
if (bad) fault(bad[0], `the initial of ${what} ${k}: ${bad[1]}`, address);
}
}
def(address) {
const b = this.state.blocks[address];
if (!b) return null;
if (b.kind === 'experience') return this.exp.doc;
if (b.kind === 'scene') return this.exp.scenes[b.def].doc;
if (b.kind === 'shell') return this.exp.shell?.doc;
return this.defs[b.def]?.doc;
}
words(address) {
const b = this.state.blocks[address];
const lang = this.state.ambient.language;
const own = b?.kind === 'scene' ? this.exp.scenes[b.def]?.words : b?.kind === 'shell' ? this.exp.shell?.words : b?.kind === 'component' ? this.defs[b.def]?.words : null;
const expw = this.exp.words || {};
const base = this.exp.doc.language || 'en';
const key = b && b.kind !== 'experience' ? `${b.kind} ${b.def}` : '';
const hit = (this.wordMaps ??= new Map()).get(key);
if (hit && hit.lang === lang && hit.own === own && hit.expw === expw && hit.base === base) return hit.map;
const pick = (w) => w?.[lang] || w?.[lang.split('-')[0]] || w?.[base] || {};
const map = Object.freeze({ ...pick(expw), ...pick(own) });
this.wordMaps.set(key, { lang, own, expw, base, map });
(this.wordKeys ??= new WeakMap()).set(map, { ...map });
return map;
}
mount(address, kind, defId, parent = null, inputs = {}) {
this.build(address, kind, defId, parent, inputs);
if (!this.running && !this.reading) this.settle();
return address;
}
build(address, kind, defId, parent, inputs, use = null) {
const doc = kind === 'scene' ? this.exp.scenes[defId]?.doc : kind === 'shell' ? this.exp.shell?.doc : this.defs[defId]?.doc;
if (!doc) fault('E-REF-UNKNOWN', `no ${kind} ${defId}`, address);
this.checkInitials(doc, address, true);
const values = {};
for (const [k, v] of Object.entries(doc.values || {})) values[k] = this.stored.value(address, k, v);
const later = inputs === null ? new Set(Object.keys(use?.with || {})) : null, ins = {};
for (const [k, v] of Object.entries(doc.inputs || {})) {
if (v.kind === 'trigger') continue;
ins[k] = later?.has(k) ? clone(v.initial) : own(inputs, k) ? inputs[k] : v.from !== undefined ? this.fed(v.from) : clone(v.initial);
if (!later?.has(k)) this.checkInput(address, doc, k, ins[k]);
}
const block = this.state.blocks[address] = { kind, def: defId, parent, values, inputs: ins, machines: {}, uses: [], clips: {}, attach: {}, born: this.state.now, wait: later?.size ? 2 : 1 };
for (const u of doc.uses || []) {
if (u.use === undefined) continue;
if (!this.defs[u.use]) fault('E-REF-UNKNOWN', `use ${u.id} names block ${u.use}, which is not defined`, address);
if (u.items) { block.uses.push({ id: u.id, keys: [] }); continue; }
block.uses.push({ id: u.id });
this.build(`${address}/${u.id}`, 'component', u.use, address, null, u);
this.useClock(`${address}/${u.id}`, u);
}
return block;
}
checkInput(address, doc, k, v) {
if (v === undefined) fault('E-KEY-REQUIRED', `input ${k} has no initial and the use gives none`, address);
const bad = checkContent(doc.inputs[k], v); if (bad) fault(bad[0], `input ${k}: ${bad[1]}`, address);
}
useOf(address) {
const b = this.state.blocks[address];
const m = b?.parent && /\/([^/[]+)(\[([^\]]*)\])?$/.exec(address);
return m ? (this.def(b.parent)?.uses || []).find(x => x.id === m[1]) ?? null : null;
}
startBlock(address) {
const block = this.state.blocks[address];
if (!block?.wait) return;
delete block.wait;
const doc = this.def(address);
if (block.kind === 'scene' && this.lines) this.lines.sceneMounted(address);
const owned = this.caps.missingField(doc);
if (owned) fault('E-NEEDS-MISSING', `${owned.field} needs the ${owned.id} capability, which is not installed`, address);
this.caps.phase('mount', address, doc);
const here = () => this.state.blocks[address] === block;
for (const u of block.uses) {
for (const k of u.keys ? [...u.keys] : [null]) { this.startBlock(k === null ? `${address}/${u.id}` : `${address}/${u.id}[${k}]`); if (!here()) return; }
}
this.runActions(address, doc.entry, 'entry');
for (const [mid, m] of Object.entries(doc.machines || {})) { if (!here()) return; this.enterNode(address, mid, [], m); }
if (here()) this.caps.phase('entered', address, doc);
}
listRows(parent, u) {
const items = this.eval(parent, u.items);
if (items !== undefined && items !== null && !Array.isArray(items)) fault('E-TYPE', `use ${u.id}: items is not an array`, parent);
const seen = new Set();
return (items || []).map((item, index) => {
const key = String(this.evalWith(parent, u.key, { item, index }));
if (!key || /[/[\]]/.test(key) || ROW_KEY_UNSAFE.has(key)) fault('E-ID-SHAPE', `use ${u.id}: the key ${JSON.stringify(key)} cannot name a row (4.5)`, parent);
if (seen.has(key)) fault('E-ID-DUPLICATE', `use ${u.id}: the key ${key} is given twice`, parent);
seen.add(key);
return { item, index, key };
});
}
settle() {
if (this.running || this.reading) return this.withs();
const fan = (this.fan ??= {});
try {
for (let returns = 0; ; returns++) {
const moved = this.readAll();
if (returns && moved.length && ++this.counters.events > FORMAT.eventsPerTransaction) fault('E-EVENT-LOOP', `rows starting and leaving kept changing their lists: ${moved.join('; ')} (more than ${FORMAT.eventsPerTransaction} events in one transaction, 4.5)`, 'experience');
const [off, starts] = this.pending();
if (!off.length && !starts.length) return;
this.running = 1;
try {
for (const a of off) this.leaveUse(a);
for (const a of starts) this.startBlock(a);
} finally { this.running = 0; }
}
} finally { if (this.fan === fan && !this.running) this.fan = null; }
}
readAll() {
this.reading = 1;
this.movedAny = 0;
const moved = [];
try {
for (let round = 1; ; round++) {
const [lists, listFault] = this.readLists();
const [ins, failed] = this.walk();
moved.push(...lists);
if (lists.length) (this.listLog ??= []).push(...lists);
if (!lists.length && !ins.length) { if (listFault || failed) throw listFault || failed; return moved; }
if (round >= FORMAT.settleRounds) fault('E-EVENT-LOOP', `one change kept changing ${ins.length ? `the inputs of ${[...new Set(ins)].slice(0, 6).join(', ')}` : `the rows of ${lists.slice(0, 6).join('; ')}`} for ${FORMAT.settleRounds} rounds (4.5)`, 'experience');
}
} finally { this.reading = 0; }
}
readLists() {
const out = [];
let failed = null;
for (const addr of Object.keys(this.state.blocks)) {
const b = this.state.blocks[addr];
if (!b || b.wait === 2 || this.leavingFrom(addr)) continue;
for (const u of this.def(addr)?.uses || []) {
if (!u.items || u.use === undefined) continue;
const entry = b.uses.find(x => x.id === u.id && x.keys);
let rows;
try { rows = this.listRows(addr, u); } catch (e) { if (!(e instanceof EngineFault)) throw e; failed ??= e; continue; }
const at = (k) => `${addr}/${u.id}[${k}]`;
(this.rowsNow ??= new Map()).set(`${addr}#${u.id}`, new Map(rows.map(r => [r.key, r])));
const next = rows.map(r => r.key), before = entry.keys;
if (next.length !== before.length || next.some((k, i) => k !== before[i])) {
entry.keys = next;
this.state.lists = (this.state.lists || 0) + 1;
const kept = new Set(next), had = new Set(before), changed = [];
for (const k of [...before].reverse()) {
if (kept.has(k)) continue;
changed.push(`-${k}`);
if (this.state.blocks[at(k)]?.wait) this.unmount(at(k));
else { this.offList(at(k)); (entry.off ??= []).push(k); }
}
for (const k of next) {
if (had.has(k)) continue;
changed.push(`+${k}`);
if (entry.off?.includes(k) && this.state.blocks[at(k)]?.off) { entry.off = entry.off.filter(x => x !== k); this.offList(at(k), true); }
else this.build(at(k), 'component', u.use, addr, null, u);
}
if (changed.length) out.push(`${addr === 'experience' ? '' : `${addr} `}${u.id} ${changed.slice(0, 8).join(' ')}`);
}
for (const r of rows) this.useClock(at(r.key), u, r);
}
}
return [out, failed];
}
walk() {
const ins = [];
let failed = null;
const fan = this.fan ??= {};
for (const [addr, b] of Object.entries(this.state.blocks)) {
if (b.kind !== 'component' || !b.parent || !this.state.blocks[b.parent] || this.state.blocks[addr] !== b) continue;
const u = this.useOf(addr);
if (!u) continue;
let row;
if (u.items) {
row = this.rowsNow?.get(`${b.parent}#${u.id}`)?.get(/\[([^\]]*)\]$/.exec(addr)[1]);
if (!row) continue;
}
let next;
try { next = this.useInputs(b.parent, u, row); } catch (e) { if (!(e instanceof EngineFault)) throw e; failed ??= e; continue; }
const doc = this.def(addr);
const changed = [], set = [];
try {
for (let [k, v] of Object.entries(next)) {
if (!(k in (doc.inputs || {}))) continue;
if (v === undefined && doc.inputs[k].initial !== undefined) v = clone(doc.inputs[k].initial);
if (b.wait === 2 || !deepEqual(v, b.inputs[k])) { this.checkInput(addr, doc, k, v); set.push([k, v]); }
}
} catch (e) { if (!(e instanceof EngineFault)) throw e; failed ??= e; continue; }
for (const [k, v] of set) { if (!deepEqual(v, b.inputs[k])) changed.push(k); b.inputs[k] = v; }
if (b.wait) { if (b.wait === 2) { b.wait = 1; ins.push(addr); } else if (changed.length) ins.push(addr); continue; }
for (const k of changed) { this.queue.push({ address: addr, name: `changed:${k}`, payload: {}, fan }); (this.inLog ??= []).push(`${addr}.${k}`); }
if (changed.length) ins.push(addr);
}
return [ins, failed];
}
withs() {
for (let round = 1; ; round++) {
const [ins, failed] = this.walk();
if (!ins.length) { if (failed) throw failed; return; }
if (round >= FORMAT.settleRounds) fault('E-EVENT-LOOP', `one change kept changing the inputs of ${[...new Set(ins)].slice(0, 6).join(', ')} for ${FORMAT.settleRounds} rounds (4.5)`, 'experience');
}
}
pending() {
const off = [], starts = [];
const visit = (a) => {
const b = this.state.blocks[a];
if (!b || this.leavingFrom(a)) return;
if (b.wait) { starts.push(a); return; }
for (const u of b.uses) {
if (u.off) { for (const k of u.off) off.push(`${a}/${u.id}[${k}]`); delete u.off; }
for (const k of u.keys || [null]) visit(k === null ? `${a}/${u.id}` : `${a}/${u.id}[${k}]`);
}
};
for (const [a, b] of Object.entries(this.state.blocks)) if (!b.parent) visit(a);
return [off, starts];
}
leavingFrom(address) {
if (!this.leaving?.size && !this.closing?.size) return false;
for (let a = address; a; a = this.state.blocks[a]?.parent) { const b = this.state.blocks[a]; if (b && (this.leaving?.has(b) || this.closing?.has(b))) return true; }
return false;
}
offList(address, back = false) { const b = this.state.blocks[address]; if (back) delete b.off; else b.off = 1; }
leaveUse(address) {
const b = this.state.blocks[address];
if (!b) return;
if (this.leave) this.leave(address);
if (this.state.blocks[address] === b) this.unmount(address);
}
fed(name) {
const root = this.state.blocks.experience;
if (root && own(root.inputs, name)) return clone(root.inputs[name]);
if (root && own(root.values, name)) return clone(root.values[name]);
return this.eval('experience', name);
}
feed(name) {
for (const [addr, b] of Object.entries(this.state.blocks)) {
if (b.kind !== 'scene' && b.kind !== 'shell') continue;
for (const [k, d] of Object.entries(this.def(addr)?.inputs || {})) {
if (d.from !== name) continue;
const v = this.fed(name);
if (deepEqual(v, b.inputs[k])) continue;
const bad = checkContent(d, v); if (bad) fault(bad[0], `input ${k}: ${bad[1]}`, addr);
b.inputs[k] = v;
this.queue.push({ address: addr, name: `changed:${k}`, payload: {} });
}
}
}
useInputs(parent, u, row) {
const out = {};
for (const [k, f] of Object.entries(u.with || {})) {
if (f !== null && typeof f === 'object') { out[k] = this.defs[u.use]?.doc?.inputs?.[k]?.kind === 'content' ? clone(f) : this.literalWith(f); continue; }
const decl = this.defs[u.use]?.doc?.inputs?.[k];
const raw = !row && decl?.kind === 'content' ? this.rawInput(parent, slotFormula(decl, f)) : undefined;
if (raw !== undefined) { out[k] = raw; continue; }
out[k] = this.slot(parent, decl, f, row || undefined);
}
return out;
}
contentRead(address, decl, v) {
if (decl?.kind !== 'content') return v;
const late = decl.required === false && decl.tier && decl.tier !== 'short';
if (TEXT_COLUMNS.has(decl) && Array.isArray(v) && !late) {
const at = { tier: this.tierAt?.(address) ?? 'short', language: this.state.ambient?.language || this.exp.doc.language || 'en', defaultLanguage: this.exp.doc.language || 'en' };
return textCells(decl, v, (k, x) => wordingOf(x, at));
}
if (!late && !isObj(v)) return v;
const tier = this.tierAt?.(address) ?? 'short';
if (late && !fieldShown(decl, tier)) return emptyOf(decl);
if (!isObj(v)) return v;
const at = { tier, language: this.state.ambient?.language || this.exp.doc.language || 'en', defaultLanguage: this.exp.doc.language || 'en' };
const own = ownedType(decl);
if (own) return own.read(v, at);
return decl.type === 'string' ? wordingOf(v, at) : v;
}
literalWith(v) {
if (Array.isArray(v)) return v;
const lang = this.state.ambient?.language;
const LANG = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const keys = Object.keys(v);
if (keys.length && keys.every(k => LANG.test(k) && !['short', 'medium', 'rich'].includes(k))) {
const w = v[lang] ?? v[lang?.split('-')[0]] ?? v[keys[0]];
return w !== null && typeof w === 'object' ? this.literalWith(w) : w;
}
const w = v.short ?? v.medium ?? v.rich ?? v[keys[0]];
return w !== null && typeof w === 'object' ? this.literalWith(w) : w;
}
unmount(address) {
const all = this.state.blocks;
const gone = [];
const walk = (a) => {
const b = all[a];
if (!b) return;
gone.push([a, b]);
delete all[a];
for (const u of b.uses || []) { if (u.keys) for (const k of [...u.keys, ...u.off || []]) walk(`${a}/${u.id}[${k}]`); else walk(`${a}/${u.id}`); }
};
walk(address);
if (this.state.timers.length) this.state.timers = this.state.timers.filter(t => !(t.owner === address || t.owner.startsWith(address + '/')));
return gone;
}
scope(address, extra = {}, deps = null) {
const b = this.state.blocks[address];
const doc = this.def(address);
const exp = this.exp.doc;
const ambient = this.state.ambient;
const self = this;
const shared = b.kind === 'scene' || b.kind === 'shell';
const root = this.state.blocks.experience;
let wobj = null; let sc = null;
const builtin = (n) => {
if (n === 'event' && own(extra, 'event')) return extra.event;
if (n === 'data') return self.exp.data;
if (n === 'words') return (wobj ??= self.wordObject(address, extra, () => sc));
if (n === 'uses') return self.useOutputs(address);
if (n === 'elapsed' && self.heldElapsed !== undefined) return self.heldElapsed;
if (n === 'elapsed' || n === 'now') self.timeRead = true;
if (n === 'elapsed') return self.state.now - b.born;
if (n === 'now') return self.nowValue();
if (n === 'visits') return self.state.story?.visits || {};
if (n === 'canReturn') return !!self.state.story?.stack?.length;
if (n === 'chapter') return self.chapterNow();
if (n === 'spoken') return self.lines ? self.lines.spoken(address) : { line: '', text: '', word: -1 };
if (n === 'layout') return ambient.layout ?? {};
if (AMBIENT.includes(n) && own(ambient, n)) return ambient[n];
throw new FormulaError('E-FORMULA', `unknown name ${n} in ${address}`);
};
sc = {
get words() { if (deps) self.track(deps, address, 'words', true); return self.words(address); },
get language() { if (deps) self.track(deps, address, 'language', true); return ambient.language; },
name(n) {
if (deps && !own(extra, n)) { const v = sc.find(n); self.track(deps, address, n, false, v); return v; }
return sc.find(n);
},
find(n) {
if (own(extra, n)) return extra[n];
if (own(b.inputs, n)) { if (b.inputs[n] === undefined && b.kind === 'component') fault('E-KEY-REQUIRED', `input ${n} is read before its use gives it (4.5)`, address); return self.contentRead(address, doc.inputs?.[n], b.inputs[n]); }
if (own(b.values, n)) return b.values[n];
if (own(doc.computed, n)) return self.computed(address, n);
if (shared || b.kind === 'experience') {
if (own(root.inputs, n)) return self.contentRead(address, exp.inputs?.[n], root.inputs[n]);
if (own(root.values, n)) return root.values[n];
if (own(exp.computed, n)) return self.computed('experience', n);
}
return builtin(n);
},
builtin: deps ? (n) => { self.track(deps, address, n, true); return builtin(n); } : builtin,
has(n) {
if (own(extra, n) || own(b.inputs, n) || own(b.values, n) || own(doc.computed, n)) return true;
return (shared || b.kind === 'experience') && (own(root.inputs, n) || own(root.values, n) || own(exp.computed, n));
},
active(id) { if (deps) self.depend(deps, `active#${id}`, () => self.isActive(address, id)); return self.isActive(address, id); },
template(w, id) { return self.wordText(address, id, w, extra, sc); },
};
return sc;
}
wordObject(address, extra, scopeOf) {
const map = this.words(address);
return new Proxy(this.wordKeys.get(map), new WordView(this, address, extra, scopeOf, map));
}
wordText(address, id, text, extra, scope) {
if (!text.includes('{{')) return text;
const key = `${address}#${id}`;
const reading = (this.wordsReading ??= new Set());
if (id !== undefined && reading.has(key)) fault('E-CYCLE', `word ${id} reads itself`, address);
if (id !== undefined) reading.add(key);
try { return renderTemplate(text, scope || this.scope(address, extra), this.meter()); } finally { if (id !== undefined) reading.delete(key); }
}
useOutputs(address) {
const out = {};
const one = (addr) => { const d = this.def(addr), r = {}; for (const [k, o] of Object.entries(d?.outputs || {})) if (o.kind === 'result') Object.defineProperty(r, k, { enumerable: true, get: () => this.eval(addr, o.value) }); return r; };
for (const u of this.state.blocks[address].uses) {
if (!u.keys) { out[u.id] = one(`${address}/${u.id}`); continue; }
out[u.id] = {};
for (const k of u.keys) out[u.id][k] = one(`${address}/${u.id}[${k}]`);
}
return out;
}
chapterNow() { return { id: '', index: 0, count: 0 }; }
computed(address, n) {
const key = `${address}#${n}`;
if (this.computing.has(key)) fault('E-CYCLE', `computed ${n} reads itself`, address);
const f = this.def(address).computed[n];
this.computing.add(key);
try { return this.kept(this.cache, this.state.blocks[address], n, f, (deps) => this.eval(address, f, undefined, deps)); } finally { this.computing.delete(key); }
}
kept(m, b, key, f, run) {
const hit = m.get(b)?.get(key);
if (hit && hit.f === f && this.fresh(hit.deps)) return hit.v;
const deps = { seen: new Set(), list: [], live: false };
const v = run(deps);
if (deps.live || !b) m.get(b)?.delete(key);
else (m.get(b) || m.set(b, new Map()).get(b)).set(key, { f, deps: deps.list, v });
return v;
}
fresh(list) {
for (let i = 0; i < list.length; i += 2) if (!Object.is(list[i](), list[i + 1])) return false;
return true;
}
depend(deps, id, read, ...was) {
if (deps.live || deps.seen.has(id)) return;
deps.seen.add(id);
deps.list.push(read, was.length ? was[0] : read());
}
track(deps, address, n, only, v) {
if (deps.live) return;
const b = this.state.blocks[address];
const doc = this.def(address);
const blocks = () => this.state.blocks;
if (!only) {
const shared = b.kind === 'scene' || b.kind === 'shell' || b.kind === 'experience';
const root = blocks().experience;
const input = (at, decl) => {
this.depend(deps, `i#${at}#${n}`, () => blocks()[at].inputs[n]);
if (decl?.kind === 'content') { this.depend(deps, 'language', () => this.state.ambient.language); this.depend(deps, `tier#${address}`, () => this.tierAt?.(address)); }
};
if (own(b.inputs, n)) return input(address, doc.inputs?.[n]);
if (own(b.values, n)) return this.depend(deps, `v#${address}#${n}`, () => blocks()[address].values[n]);
if (own(doc.computed, n)) return this.depend(deps, `c#${address}#${n}`, () => this.computed(address, n), v);
if (shared && own(root.inputs, n)) return input('experience', this.exp.doc.inputs?.[n]);
if (shared && own(root.values, n)) return this.depend(deps, `v#experience#${n}`, () => blocks().experience.values[n]);
if (shared && own(this.exp.doc.computed, n)) return this.depend(deps, `c#experience#${n}`, () => this.computed('experience', n), v);
}
switch (n) {
case 'data': return this.depend(deps, 'data', () => this.exp.data);
case 'words': return this.depend(deps, `words#${address}`, () => this.words(address));
case 'visits': return this.depend(deps, 'visits', () => JSON.stringify(this.state.story?.visits || {}));
case 'canReturn': return this.depend(deps, 'canReturn', () => !!this.state.story?.stack?.length);
case 'hooks': return this.depend(deps, 'hooks', () => JSON.stringify(this.state.ambient.hooks ?? null));
case 'now': case 'elapsed': case 'uses': case 'spoken': case 'chapter': case 'event': deps.live = true; deps.list.length = 0; return;
default: return this.depend(deps, `a#${n}`, () => this.state.ambient[n]);
}
}
meter() {
const phase = this.budget;
if (!phase) return { steps: 0 };
let own = 0;
return {
get steps() { return Math.max(own, FORMAT.formulaSteps - (FORMAT.formulaStepsPerTransaction - phase.steps)); },
charge(n) { own += n; phase.steps += n; return Math.max(own, FORMAT.formulaSteps - (FORMAT.formulaStepsPerTransaction - phase.steps)); },
};
}
urlGranted(address) {
if (this.grants?.openUrl === true) return true;
this.note('grant', address, 'openUrl is not granted: the link does nothing');
return false;
}
formulaFault(e, text, address) {
if (!(e instanceof FormulaError)) return overflowFault(e, address);
if (this.budget && this.budget.steps > FORMAT.formulaStepsPerTransaction) return new EngineFault('E-EVENT-LOOP', `more than ${FORMAT.formulaStepsPerTransaction} formula steps in one ${this.budget.phase || 'transaction'} [${text.slice(0, 120)}]`, address);
const f = new EngineFault(e.code, `${e.message} [${text.slice(0, 120)}]`, address);
f.of = e.of;
return f;
}
outside(fn) {
if (this.budget) return fn();
this.budget = { steps: 0, phase: 'evaluation' };
try { return fn(); } finally { this.budget = null; }
}
eval(address, f, extra, deps) {
if (typeof f !== 'string') return f;
if (!this.budget) return this.outside(() => this.eval(address, f, extra, deps));
try { return evaluate(parse(f), this.scope(address, extra, deps), this.meter()); } catch (e) { throw this.formulaFault(e, f, address); }
}
evalWith(address, f, extra) { return this.eval(address, f, extra); }
slot(address, decl, f, extra) { return this.eval(address, f, extra); }
template(address, t, extra, deps) {
if (!this.budget) return this.outside(() => this.template(address, t, extra, deps));
try { return renderTemplate(t, this.scope(address, extra, deps), this.meter()); } catch (e) { throw this.formulaFault(e, t, address); }
}
bound(address, f, text) {
if (typeof f !== 'string') return f;
const run = (deps) => this[text ? 'template' : 'eval'](address, f, undefined, deps);
return this.bindCache === false ? run() : this.kept(this.bcache ??= new WeakMap(), this.state.blocks[address], f, text, run);
}
bindingPhase(fn) {
const outer = this.budget;
if (outer) return fn();
this.budget = { steps: 0, phase: 'binding phase' };
try { return fn(); } finally { this.budget = outer; }
}
owner(address, name) {
const b = this.state.blocks[address];
if (own(b.values, name)) return address;
if ((b.kind === 'scene' || b.kind === 'shell') && own(this.state.blocks.experience.values, name)) return 'experience';
return null;
}
write(address, name, v, how = 'set') {
const at = this.owner(address, name);
if (!at) {
const b = this.state.blocks[address];
if (own(b.inputs, name) || own(this.state.blocks.experience.inputs, name)) fault('E-WRITE-INPUT', `${name} is an input; ${how} writes body values only`, address);
fault('E-REF-UNKNOWN', `no value ${name}`, address);
}
const decl = (this.def(at).values || {})[name];
const bad = checkValue(decl, v);
if (bad) fault(bad[0], `${how} ${name}: ${bad[1]}`, address);
const store = this.state.blocks[at].values;
if (!this.written.has(`${at}#${name}`)) this.written.set(`${at}#${name}`, { at, name, before: clone(store[name]) });
store[name] = onBound(decl, v);
}
read(address, name) { return this.scope(address).name(name); }
nodeAt(address, mid, path) {
let n = this.def(address).machines[mid];
for (const s of path) n = n.states[s];
return n;
}
isActive(address, id) {
const b = this.state.blocks[address];
return Object.values(b.machines).some(path => path.includes(id)) || own(b.machines, id);
}
enterNode(address, mid, path, node) {
const b = this.state.blocks[address];
if (!b) return;
b.machines[mid] = [...path];
this.moved();
this.runActions(address, node.entry, `machine ${mid} entry`);
if (this.state.blocks[address] !== b) return;
this.armAfter(address, mid, path, node);
if (node.states) {
if (!node.initial || !node.states[node.initial]) fault('E-MACHINE-INITIAL', `${mid}/${path.join('/')} has no valid initial`, address);
this.enterNode(address, mid, [...path, node.initial], node.states[node.initial]);
}
}
armAfter(address, mid, path, node) {
(node.after || []).forEach((t, i) => {
const delay = this.eval(address, t.delayMs);
if (typeof delay !== 'number' || delay < 1 || delay > 3600000) fault('E-RANGE', `delayMs ${delay} is outside 1..3600000`, address);
this.state.timers.push({ ...this.personTimer(delay), seq: this.state.seq++, owner: address, mid, path: [...path], index: i });
});
}
exitTo(address, mid, keep) {
const b = this.state.blocks[address];
const path = b.machines[mid];
const exiting = (this.exiting ??= new WeakMap());
let marks = exiting.get(b);
if (!marks) exiting.set(b, (marks = {}));
const outer = marks[mid];
try {
for (let d = Math.min(path.length, outer === undefined ? Infinity : outer - 1); d > keep; d--) {
const p = path.slice(0, d);
marks[mid] = d;
this.state.timers = this.state.timers.filter(t => !(t.owner === address && t.mid === mid && t.path.length === p.length && t.path.every((x, i) => x === p[i])));
this.runActions(address, this.nodeAt(address, mid, p).exit, `machine ${mid} exit`);
if (this.state.blocks[address] !== b) return;
}
} finally { if (outer === undefined) delete marks[mid]; else marks[mid] = outer; }
if (path.length > keep) this.moved();
b.machines[mid] = path.slice(0, keep);
}
moved() { this.movedAny = 1; }
refreshMoved() { if (this.movedAny) { this.movedAny = 0; this.settle(); } }
findPath(node, id, path = []) {
if (!node.states) return null;
for (const [k, s] of Object.entries(node.states)) {
if (k === id) return [...path, k];
const r = this.findPath(s, id, [...path, k]);
if (r) return r;
}
return null;
}
transition(address, mid, fromPath, t) {
const machine = this.def(address).machines[mid];
if (t.target === undefined) { this.runActions(address, t.actions, `transition ${t.id}`); return; }
const to = this.findPath(machine, t.target);
if (!to) fault('E-MACHINE-TARGET', `${t.target} is not a state of ${mid}`, address);
let k = 0;
while (k < fromPath.length && k < to.length && fromPath[k] === to[k]) k++;
const lca = Math.max(0, Math.min(k, fromPath.length - 1, to.length - 1));
const b = this.state.blocks[address];
const gone = () => this.state.blocks[address] !== b;
this.exitTo(address, mid, lca);
if (gone()) return;
this.runActions(address, t.actions, `transition ${t.id}`);
for (let d = lca + 1; d <= to.length; d++) {
if (gone()) return;
const p = to.slice(0, d);
const node = this.nodeAt(address, mid, p);
b.machines[mid] = p;
this.moved();
if (d < to.length) {
this.runActions(address, node.entry, `machine ${mid} entry`);
if (gone()) return;
this.armAfter(address, mid, p, node);
} else this.enterNode(address, mid, p, node);
}
}
emit(address, name, payload = {}) { this.queue.push({ address, name, payload }); }
declares(address, n) {
const b = this.state.blocks[address]; const doc = this.def(address);
if (own(b?.inputs, n) || own(b?.values, n) || own(doc?.computed, n)) return true;
if (b?.kind !== 'scene' && b?.kind !== 'shell') return false;
const root = this.state.blocks.experience;
return own(root?.inputs, n) || own(root?.values, n) || own(this.exp.doc.computed, n);
}
builtinKey(address, on, n) {
if (on?.[`changed:hsvg.${n}`]) return `changed:hsvg.${n}`;
return on?.[`changed:${n}`] && !this.declares(address, n) ? `changed:${n}` : null;
}
deliver(ev) {
const { address, payload } = ev;
const b = ev.left?.b ?? this.state.blocks[address];
const doc = ev.left?.doc ?? this.def(address);
if (!doc || !b) return;
const n = ev.builtin && ev.name.startsWith('changed:') ? ev.name.slice(8) : null;
const keyIn = (on) => (n === null ? ev.name : this.builtinKey(address, on, n));
const name = ev.name;
const extra = { event: payload };
const passes = (r) => r.guard === undefined || this.eval(address, r.guard, extra) === true;
const holder = this.state.blocks[b.parent];
const left = () => this.state.blocks[address] !== b;
let gone = ev.left ? 1 : 0;
for (const [mid, machine] of Object.entries(gone ? {} : doc.machines || {})) {
const path = b.machines[mid];
if (!path) continue;
for (let d = path.length; d >= 0; d--) {
const node = this.nodeAt(address, mid, path.slice(0, d));
const list = node.on?.[keyIn(node.on)];
const r = list?.find(passes);
if (r) { this.withEvent(extra, () => this.transition(address, mid, path.slice(0, d), r)); break; }
}
if ((gone = left())) break;
}
if (!gone) {
const r = doc.on?.[keyIn(doc.on)]?.find(passes);
if (r) this.withEvent(extra, () => this.runActions(address, r.actions, `reaction ${entryKey(doc, r)}`));
gone = left();
}
if (gone && (b.kind !== 'component' || this.state.blocks[b.parent] !== holder)) return;
const out = doc.outputs?.[name];
const heard = !out && (b.kind === 'scene' || b.kind === 'shell') && !name.includes(':') && this.linkHears?.(address, name);
if ((out?.kind === 'event' || heard) && !ev.forwarded) {
if (b.kind === 'component' && b.parent) {
const [, id, , k] = /\/([^/[]+)(\[([^\]]*)\])?$/.exec(address);
this.queue.push({ address: b.parent, name: `${id}.${name}`, payload: k != null ? { ...payload, itemKey: k } : payload });
} else if (b.kind === 'scene' || b.kind === 'shell') this.onOutcome?.(address, name, payload);
else if (b.kind === 'experience') this.state.outputs.push({ name, ...payload });
} else if (!out && (b.kind === 'scene' || b.kind === 'shell') && !ev.forwarded && this.caps.has(name.slice(0, Math.max(0, name.indexOf(':'))))) {
this.onOutcome?.(address, name, payload);
}
if ((b.kind === 'scene' || b.kind === 'shell') && !ev.forwarded && !name.includes(':') && this.exp.doc.outputs?.[name]?.kind === 'event') {
const p = this.exp.doc.outputs[name].payload;
const bad = p ? checkValue(p, payload) : Object.keys(payload).length ? ['E-TYPE', 'it takes no payload'] : null;
if (bad) fault(bad[0], `output ${name}: ${bad[1]}`, address);
this.state.outputs.push({ name, ...payload });
}
}
withEvent(extra, fn) { const prev = this.eventExtra; this.eventExtra = extra; try { fn(); } finally { this.eventExtra = prev; } }
runActions(address, list, where) {
if (!list || !list.length) return;
const outer = this.written;
const mine = !outer;
if (mine) this.written = new Map();
const owner = this.state.blocks[address];
for (const a of list) { if (this.state.blocks[address] !== owner) break; this.action(address, a, where); }
if (mine) {
const changed = [...this.written.values()].filter(w => !deepEqual(w.before, this.state.blocks[w.at]?.values[w.name]));
this.written = null;
for (const w of changed) {
const hearers = w.at === 'experience' ? Object.keys(this.state.blocks).filter(k => ['scene', 'shell'].includes(this.state.blocks[k].kind)) : [w.at];
this.fanOut(hearers, `changed:${w.name}`);
if (w.at === 'experience') this.feed(w.name);
}
if (changed.length) this.settle();
}
}
action(address, a, where) {
if (++this.counters.actions > FORMAT.actionsPerTransaction) fault('E-EVENT-LOOP', `more than ${FORMAT.actionsPerTransaction} actions in one transaction${this.loopWhere()}`, address);
const extra = this.eventExtra;
const E = (f) => this.eval(address, f, extra);
if ('set' in a) { const at = this.owner(address, a.set); return this.write(address, a.set, 'value' in a ? a.value : this.slot(address, at && this.def(at).values?.[a.set], a.to, extra), 'set'); }
if ('if' in a) { const c = E(a.if); if (typeof c !== 'boolean') fault('E-TYPE', 'if needs a boolean', address); return this.runActions(address, c ? a.then : a.else, where); }
if ('emit' in a) {
const p = {}; for (const [k, f] of Object.entries(a.with || {})) p[k] = E(f);
if (a.as === 'trigger') {
const [use, trig] = a.emit.split('.');
const u = (this.state.blocks[address]?.uses || []).find(x => x.id === use);
if (!u?.keys) return this.emit(`${address}/${use}`, trig, p);
const key = a.itemKey !== undefined ? String(E(a.itemKey)) : null;
for (const k of u.keys) if (key === null || String(k) === key) this.emit(`${address}/${use}[${k}]`, trig, { ...p });
return;
}
if (a.as === 'record') return this.addRow(address, a.emit, p);
return this.emit(address, a.emit, p);
}
if ('play' in a && a.as === 'sound') {
const name = E(a.play); const group = a.group || 'sounds'; const gain = a.volume ?? 1;
const source = typeof name === 'string' ? this.soundSource(address, name) : null;
if (!source) fault('E-REF-UNKNOWN', `sound ${JSON.stringify(name)} is no sound resource or made sound (audioSynths) in scope`, address);
if (!['sounds', 'voice'].includes(group)) fault('E-RANGE', `sound group ${group} is not sounds or voice`, address);
if (typeof gain !== 'number' || gain < 0 || gain > 1) fault('E-RANGE', `sound volume ${gain} is outside 0..1`, address);
this.state.deliveries.push({ kind: 'sound', address, sound: name, group, gain, source });
return;
}
if ('play' in a) return this.caps.play(address, a.play) ? undefined : this.playClip(address, a.play);
if ('stop' in a) return this.caps.stop(address, a.stop, true) ? undefined : a.keep === true ? this.keepClip(address, a.stop) : this.stopClip(address, a.stop, true);
if ('open' in a || 'close' in a) { this.dialog(a.open ?? a.close, 'open' in a, address); return; }
if (typeof a.call === 'string' && a.call.startsWith('player.')) return this.playerCall(address, a, E, extra);
if (this.caps.action(address, a, E, (decl, f) => this.slot(address, decl, f, extra))) return;
if ('call' in a) {
const mod = String(a.call).slice(0, Math.max(0, String(a.call).lastIndexOf('.')));
const rec = mod && !mod.includes('.') ? registered().get(mod) : null;
const named = capabilityNames(packageNeeds(this.exp)).includes(mod);
if (rec && !rec.module) fault('E-NEEDS-MISSING', `call ${a.call} needs the ${mod} capability, which ${named ? 'is not installed' : 'its needs do not name'}`, address);
fault('E-MODULE-CALL', `call ${a.call}: no module is installed in this engine`, address);
}
for (const [cap, impl] of Object.entries(this.capabilities)) {
if (!Array.isArray(impl?.actions) || !impl.actions.some(n => n in a)) continue;
const door = this.caps.plugin(cap);
if (!door) break;
impl.run?.(door, address, structuredClone(a)); this.state.deliveries.push({ kind: 'capability', capability: cap, address, action: a }); return;
}
fault('E-NEEDS-MISSING', `action ${Object.keys(a).filter(k => k !== 'id').join('+')} needs a capability this engine does not run`, address);
}
addRow(address, name, row) {
const kind = this.state.blocks[address]?.kind;
const own = this.def(address)?.outputs?.[name]?.kind === 'record';
const toExp = this.exp.doc.outputs?.[name]?.kind === 'record' && (address === 'experience' || ((kind === 'scene' || kind === 'shell') && !own));
const at = toExp ? 'experience' : address;
if (toExp) this.checkRecordRow(name, row, address);
(this.state.records[`${at}#${name}`] ??= []).push(row);
this.state.deliveries.push({ kind: 'record', address, record: name, row });
if (toExp) this.state.outputs.push({ name, row, atMs: this.state.now, seat: this.actor?.seat ?? null, filler: this.actor?.filler ?? (this.source === 'person' ? 'human' : 'program') });
}
playerCall(address, a, E, extra) {
const w = a.with || {};
if (a.call === 'player.openUrl') {
this.humanOnly(address, 'openUrl');
if (!this.urlGranted(address)) return;
const field = E(w.field);
const out = {}; const refused = [];
for (const [k, f] of Object.entries(w)) { if (k === 'field') continue; const v = E(f); if ((typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && URL_PARAM_ID.test(v))) out[k] = v; else refused.push(k); }
this.state.outputs.push({ name: 'openUrl', field, with: out, ...(refused.length ? { refused } : {}) });
return;
}
if (a.call === 'player.resetSaved') { this.resetSaved(E(w.settings ?? false) === true); return; }
if (a.call === 'player.attach') {
const part = E(w.part); const to = E(w.to ?? null);
if (to === null) delete this.state.blocks[address].attach[part]; else this.state.blocks[address].attach[part] = to;
return;
}
if (a.call === 'player.setting') {
const name = Object.keys(w)[0];
const v = 'value' in a ? a.value : this.slot(address, own(AMBIENT_SETTINGS, name) ? AMBIENT_SETTINGS[name] : this.exp.doc.inputs?.[name], w[name], extra);
this.humanOnly(address, 'setting', name === 'voice' && v === false);
if (own(AMBIENT_SETTINGS, name)) {
const bad = checkSetting(name, v); if (bad) fault(bad[0], `setting ${name}: ${bad[1]}`, address);
this.setAmbient(name, v);
return;
}
const decl = this.exp.doc.inputs?.[name];
if (!decl || decl.kind !== 'knob') fault('E-SETTING', `${name} is not a knob of the experience`, address);
const bad = checkValue(decl, v); if (bad) fault(bad[0], `setting ${name}: ${bad[1]}`, address);
this.writeInput(name, onBound(decl, v));
return;
}
fault('E-REF-UNKNOWN', `${a.call}: the player's calls are player.openUrl, player.setting, player.resetSaved and player.attach`, address);
}
checkRecordRow(name, row, address) {
const out = this.exp.doc.outputs[name];
const props = out.row?.properties || {};
for (const k of Object.keys(row)) if (!own(props, k)) fault('E-TYPE', `record ${name}: ${k} is not a property of its row`, address);
for (const k of out.row?.required || Object.keys(props)) if (!own(row, k)) fault('E-TYPE', `record ${name}: the row has no ${k}`, address);
for (const [k, v] of Object.entries(row)) { const bad = checkValue(props[k], v); if (bad) fault(bad[0], `record ${name}, ${k}: ${bad[1]}`, address); }
const n = (this.state.records[`experience#${name}`] || []).length;
if (out.maxRows !== undefined && n >= out.maxRows) fault('E-RANGE', `record ${name} has its ${out.maxRows} rows already`, address);
}
dialog(slot, open, address = null) {
const shell = this.exp.shell?.doc;
const s = shell?.slots?.[slot];
if (!s || s.kind !== 'dialog') fault('E-REF-UNKNOWN', `no dialog slot ${slot} in the shell`, address || 'experience');
const values = this.state.blocks[shell.id]?.values;
if (!values || values[s.openValue] === open) return;
values[s.openValue] = open;
this.queue.push({ address: shell.id, name: `changed:${s.openValue}`, payload: {} });
this.state.deliveries.push({ kind: open ? 'open' : 'close', address, slot });
}
openDialogs() {
const shell = this.exp.shell?.doc;
const values = shell && this.state.blocks[shell.id]?.values;
if (!values) return [];
return Object.entries(shell.slots || {}).filter(([, s]) => s.kind === 'dialog' && values[s.openValue] === true).map(([id, s]) => ({ id, ...s }));
}
holdTime(prefix, ms) {
const mine = (a) => a === prefix || a.startsWith(prefix + '/');
for (const t of this.state.timers) if (mine(t.owner)) t.due += ms;
for (const [a, b] of Object.entries(this.state.blocks)) {
if (!mine(a)) continue;
b.born += ms;
for (const run of Object.values(b.clips || {})) { run.startedAt += ms; if (run.keptAt !== undefined) run.keptAt += ms; }
this.lines?.hold(a, ms);
this.caps.hold(a, ms);
}
}
useClock(address, u, r) {
const b = this.state.blocks[address];
if (b && u.clock) b.clock = { use: u.id, ...(r ? { row: { item: clone(r.item), index: r.index } } : {}) };
}
ownClock(address) {
const b = this.state.blocks[address];
const c = b?.kind === 'scene' ? this.def(address)?.clock : b?.clock && (this.def(b.parent)?.uses || []).find(u => u?.id === b.clock.use)?.clock;
if (!c || typeof c !== 'object') return null;
const at = b.kind === 'scene' ? address : b.parent;
const row = b.clock?.row;
const speed = c.speed === undefined ? 1 : this.eval(at, c.speed, row);
if (typeof speed !== 'number' || !(speed >= 0.01 && speed <= 100)) fault('E-CLOCK-SPEED', `clock speed ${JSON.stringify(speed)} is outside 0.01..100`, address);
return { speed, paused: c.paused === undefined ? false : this.eval(at, c.paused, row) === true };
}
clockStates() {
this.clocked ??= [...Object.values(this.exp.scenes || {}).map(s => s.doc), ...Object.values(this.defs || {}).map(d => d.doc), this.exp.shell?.doc]
.some(d => d?.clock || (d?.uses || []).some(u => u?.clock));
const frozen = this.pausedStage?.();
if (!this.clocked && !frozen) return null;
const out = new Map();
const of = (a) => {
if (out.has(a)) return out.get(a);
const b = this.state.blocks[a];
const up = b?.parent && this.state.blocks[b.parent] ? of(b.parent) : { rate: a === frozen ? 0 : 1, authored: false };
const c = this.clocked ? this.ownClock(a) : null;
const st = { rate: c?.paused ? 0 : up.rate * (c ? c.speed : 1), authored: up.authored || !!c?.paused };
out.set(a, st);
return st;
};
try { for (const a of Object.keys(this.state.blocks)) of(a); } catch (e) { this.stop(e, 'clock'); return null; }
return out;
}
clockRates() {
const st = this.clockStates();
if (!st) return null;
const out = new Map();
for (const [a, x] of st) if (x.rate !== 1) out.set(a, x.rate);
return out.size ? out : null;
}
clockHeld(address) { return this.clockStates()?.get(address)?.rate === 0; }
clockStep(rates, ms) {
for (const [a, r] of rates) {
const b = this.state.blocks[a];
if (!b) continue;
const by = (1 - r) * ms;
for (const t of this.state.timers) if (t.owner === a && (r === 0 || scaled(t))) t.due += by;
b.born += by;
for (const run of Object.values(b.clips || {})) { run.startedAt += by; if (run.keptAt !== undefined) run.keptAt += by; }
if (r === 0) { this.lines?.hold(a, by); this.caps.hold(a, by); }
}
}
particlesNow(address) {
const b = this.state.blocks[address];
if (!b?.effects || this.state.ambient.reducedMotion) return [];
return Object.entries(b.effects).map(([id, run]) => ({ effect: id, run }));
}
soundSource(address, name) {
const b = this.state.blocks[address];
const own = b && b.kind !== 'experience' ? this.def(address)?.resources?.[name] : null;
if (own?.kind === 'sound') {
const file = b.kind === 'scene' ? this.exp.scenes[b.def]?.file : this.defs[b.def]?.file;
const dir = file && file.includes('/') ? file.slice(0, file.lastIndexOf('/') + 1) : '';
return { resource: own, path: dir + own.file };
}
const top = this.exp.doc.resources?.[name];
if (top?.kind === 'sound') return { resource: top, path: top.file };
const synth = this.exp.doc.audioSynths?.[name] ?? null;
return synth ? { synth } : null;
}
mix() {
const a = this.exp.doc.audio || {};
const amb = this.state.ambient;
const knob = (n) => this.state.blocks.experience.inputs[n] ?? this.state.blocks.experience.values[n];
const out = {};
for (const g of ['music', 'sounds', 'voice']) {
const level = a.groups?.[g] ? knob(a.groups[g]) : 1;
const muted = amb.muted || (a.mutes?.[g] ? knob(a.mutes[g]) === true : false);
out[g] = muted ? 0 : (typeof level === 'number' ? level : 1) * amb.volume;
}
return out;
}
rawInput(address, f) {
const n = oneName(f);
if (!n) return undefined;
const b = this.state.blocks[address];
const doc = this.def(address);
if (b && own(b.inputs, n) && doc?.inputs?.[n]?.kind === 'content') return isObj(b.inputs[n]) ? clone(b.inputs[n]) : undefined;
const shared = b && (b.kind === 'scene' || b.kind === 'shell');
const root = this.state.blocks.experience;
if (shared && !own(b.inputs, n) && !own(b.values, n) && own(root.inputs, n) && this.exp.doc.inputs?.[n]?.kind === 'content') return isObj(root.inputs[n]) ? clone(root.inputs[n]) : undefined;
return undefined;
}
queueAll(name, builtin = name.startsWith('changed:') && AMBIENT.includes(name.slice(8))) { if (name.startsWith('changed:')) this.feed(name.slice(8)); this.fanOut(this.broadcastOrder(), name, {}, builtin); }
broadcastOrder() {
const blocks = this.state.blocks;
const out = []; const seen = new Set();
const kids = new Map();
for (const [k, b] of Object.entries(blocks)) if (b.parent && b.kind === 'component') { if (!kids.has(b.parent)) kids.set(b.parent, []); kids.get(b.parent).push(k); }
const walk = (a) => {
const b = blocks[a];
if (!b || seen.has(a)) return;
seen.add(a); out.push(a);
for (const u of b.uses || []) { if (u.keys) for (const k of u.keys) walk(`${a}/${u.id}[${k}]`); else walk(`${a}/${u.id}`); }
for (const k of kids.get(a) || []) walk(k);
};
const roots = Object.keys(blocks).filter(k => (blocks[k].kind === 'shell' || blocks[k].kind === 'scene') && !blocks[k].parent);
for (const k of roots.filter(r => blocks[r].kind === 'shell')) walk(k);
for (const k of roots.filter(r => blocks[r].kind === 'scene')) walk(k);
return out;
}
fanOut(addresses, name, payload = {}, builtin = false) { const fan = {}; for (const address of addresses) this.queue.push({ address, name, payload, fan, ...(builtin ? { builtin } : {}) }); }
humanOnly(address, what, exempt = false) { if (!exempt && this.source !== 'person') fault('E-HUMAN-ONLY', `${what} needs a person's trusted activation; source is ${this.source}`, address); }
resetSaved(settings) {
const w = this.written;
for (const [address, b] of Object.entries(this.state.blocks)) for (const [k, v] of Object.entries(this.def(address)?.values || {})) if (['session', 'saved'].includes(v.lifetime)) {
if (w && !w.has(`${address}#${k}`)) w.set(`${address}#${k}`, { at: address, name: k, before: clone(b.values[k]) });
b.values[k] = clone(v.initial);
}
this.stored.reset(settings);
if (settings) for (const item of this.exp.doc.addons?.widgets?.settings?.items || []) { const d = this.exp.doc.inputs?.[item.knob]; if (d) this.writeInput(item.knob, clone(d.initial)); }
this.state.deliveries.push({ kind: 'resetSaved', settings });
}
playClip(address, id) {
const doc = this.def(address);
const clip = doc.clips?.[id];
if (!clip) fault('E-REF-UNKNOWN', `no clip ${id}`, address);
const b = this.state.blocks[address];
if (b.clips[id]) this.stopClip(address, id, true);
if (doc.clips?.[id]) this.yieldKept(address, doc, doc.clips[id]);
const speed = clip.speed !== undefined ? this.eval(address, clip.speed) : 1;
b.clips[id] = { startedAt: this.state.now, speed, lane: clip.lane };
if (clip.lane) for (const [other, run] of Object.entries(b.clips)) if (other !== id && run.lane === clip.lane) this.stopClip(address, other, true);
const loop = clip.loop === true ? Infinity : typeof clip.loop === 'number' ? clip.loop : 1;
const dur = clip.durationMs ?? clip.lifeMs ?? 0;
if (Number.isFinite(loop) && dur > 0) this.state.timers.push({ due: this.state.now + (dur * loop) / speed, seq: this.state.seq++, owner: address, clip: id, startedAt: this.state.now });
for (const m of clip.markers || []) this.armMarker({ owner: address, clip: id, marker: m.event, atMs: m.atMs, iter: 0, dur, loop: Number.isFinite(loop) ? loop : null, pingPong: clip.loopMode === 'ping-pong', speed, startedAt: this.state.now }, this.state.now);
}
armMarker(t, start) {
const at = t.pingPong && t.iter % 2 === 1 ? t.dur - t.atMs : t.atMs;
this.state.timers.push({ ...t, due: start + at / t.speed, seq: this.state.seq++ });
}
nextMarker(t) {
if ((t.loop !== null && t.iter + 1 >= t.loop) || !(t.dur > 0)) return;
const at = t.pingPong && t.iter % 2 === 1 ? t.dur - t.atMs : t.atMs;
this.armMarker({ ...t, iter: t.iter + 1 }, t.due + (t.dur - at) / t.speed);
}
clipEnded(address, id) {
const b = this.state.blocks[address];
const doc = this.def(address);
const clip = doc.clips?.[id];
if (clip?.loopMode === 'hold' && b.clips[id]) b.clips[id].ended = true;
else delete b.clips[id];
return this.emit(address, `ended:${id}`, { interrupted: false });
}
stopClip(address, id, interrupted) {
const b = this.state.blocks[address];
const run = b.clips[id];
if (!run) return;
delete b.clips[id];
this.state.timers = this.state.timers.filter(t => !(t.owner === address && t.clip === id));
if (!run.ended && run.keptAt === undefined) this.queue.push({ address, name: `ended:${id}`, payload: { interrupted } });
}
keepClip(address, id) {
const b = this.state.blocks[address];
const run = b.clips[id];
if (!run || run.keptAt !== undefined) return;
this.state.timers = this.state.timers.filter(t => !(t.owner === address && t.clip === id));
b.clips[id] = { ...run, keptAt: this.state.now };
if (!run.ended) this.queue.push({ address, name: `ended:${id}`, payload: { interrupted: true } });
}
yieldKept(address, doc, clip) {
const b = this.state.blocks[address];
const writes = new Set();
for (const tr of clip.tracks || []) for (const t of [tr.target, ...(tr.stagger?.targets || [])]) writes.add(`${t}|${channelOf(tr)}`);
for (const [other, run] of Object.entries(b.clips)) {
if (run.keptAt === undefined) continue;
const mine = [];
for (const tr of doc.clips?.[other]?.tracks || []) for (const t of [tr.target, ...(tr.stagger?.targets || [])]) mine.push(`${t}|${channelOf(tr)}`);
const dropped = [...new Set([...(run.dropped || []), ...mine.filter(k => writes.has(k))])];
if (dropped.length >= new Set(mine).size) delete b.clips[other];
else if (dropped.length !== (run.dropped || []).length) b.clips[other] = { ...run, dropped };
}
}
snapshot() {
const s = this.state;
const blocks = {};
for (const [a, b] of Object.entries(s.blocks)) {
const rest = {};
for (const k of Object.keys(b)) if (k !== 'values' && k !== 'inputs') rest[k] = b[k];
blocks[a] = { order: Object.keys(b), values: { ...b.values }, inputs: { ...b.inputs }, rest: structuredClone(rest) };
}
const top = {};
for (const k of Object.keys(s)) if (k !== 'blocks' && k !== 'records') top[k] = s[k];
return { order: Object.keys(s), top: structuredClone(top), blocks, records: Object.entries(s.records).map(([k, list]) => [k, list, list.length]) };
}
restore(snap) {
const blocks = {};
for (const [a, k] of Object.entries(snap.blocks)) {
const b = {};
for (const key of k.order) b[key] = key === 'values' ? k.values : key === 'inputs' ? k.inputs : k.rest[key];
blocks[a] = b;
}
const records = {};
for (const [k, list, n] of snap.records) { list.length = n; records[k] = list; }
const state = {};
for (const key of snap.order) state[key] = key === 'blocks' ? blocks : key === 'records' ? records : snap.top[key];
this.state = state;
}
transaction(source, fn) {
if (this.stopped) return { ok: false, fault: this.stopped, stopped: true };
const snapshot = this.snapshot();
const queue = this.queue;
this.queue = [];
this.source = source;
this.counters = { events: 0, actions: 0 };
this.running = this.reading = this.movedAny = 0;
this.fan = this.rowsNow = this.evLog = this.listLog = this.inLog = null;
this.budget = { steps: 0 };
this.state.deliveries = [];
this.state.outputs = [];
try {
fn();
this.drain();
this.checkBindings(this.changedBlocks(snapshot));
} catch (e) {
this.restore(snapshot);
this.movedAny = 0;
this.queue = queue;
this.source = null;
e = overflowFault(e);
if (!(e instanceof EngineFault)) throw e;
this.lastFault = e;
if (!REFUSED_ONLY.has(source)) this.stop(e, source);
return { ok: false, fault: e };
} finally {
this.written = null;
this.budget = null;
}
this.state.revision++;
this.noteChanged(this.changedBlocks(snapshot));
const deliveries = this.state.deliveries;
const outputs = this.state.outputs;
try {
try { this.stored.persist(this, this.graphMemory?.(), this.exp.doc.story?.lifetime); } catch (e) { this.deliveryError(e, 'storage'); }
for (const l of [...this.listeners]) {
try { l({ revision: this.state.revision, deliveries, outputs }); } catch (e) { this.deliveryError(e, 'listener'); }
}
} finally { this.source = null; }
return { ok: true, deliveries, outputs };
}
checkBindings(changed) {
const addrs = changed === 'all' ? Object.keys(this.state.blocks) : [...changed].filter(a => this.state.blocks[a]);
const outer = this.budget;
this.budget = { steps: 0, phase: 'binding phase' };
try {
for (const a of addrs) {
for (const bd of this.def(a)?.bindings || []) {
try {
if (typeof bd.text === 'string' && !WHOLE_FIELD.test(bd.text)) this.bound(a, bd.text, 1);
if (typeof bd.label === 'string') this.bound(a, bd.label, 1);
for (const k of ['visible', 'variant', 'color', 'move', 'rotate', 'scale', 'opacity', 'draw']) if (bd[k] !== undefined) this.bound(a, bd[k]);
} catch (e) {
if (e instanceof EngineFault) e.message = `binding ${entryKey(this.def(a), bd)}: ${e.message}`;
throw e;
}
}
}
} finally { this.budget = outer; }
}
stop(f, source = 'engine') {
if (this.stopped) return;
this.stopped = f;
this.queue = [];
try { this.onStop?.(f, source); } catch (e) { this.deliveryError(e, 'listener'); }
}
deliveryError(e, source) {
const d = { code: e?.code || null, message: String(e?.message ?? e), source };
if (this.onDeliveryError) { try { this.onDeliveryError(d); return; } catch {   } }
console.error('hsvg deliver phase:', d);
}
loopWhere() {
const last = (a, n) => { const o = []; for (const x of [...(a || [])].reverse()) if (!o.includes(x) && o.push(x) >= n) break; return o.reverse(); };
const ev = last(this.evLog, 4), li = last(this.listLog, 3), ins = last(this.inLog, 4);
return `${ev.length ? `; the loop ran through ${ev.join(', ')}` : ''}${li.length ? `; lists that changed: ${li.join('; ')}` : ''}${ins.length ? `; inputs that changed: ${ins.join(', ')}` : ''}`;
}
drain() {
this.refreshMoved();
while (this.queue.length) {
const ev = this.queue.shift();
if (!ev.fan?.counted && ++this.counters.events > FORMAT.eventsPerTransaction) fault('E-EVENT-LOOP', `more than ${FORMAT.eventsPerTransaction} events in one transaction${this.loopWhere()}`, 'experience');
(this.evLog ??= []).push(`${ev.address} ${ev.name}`);
if (ev.fan) ev.fan.counted = true;
if (this.budget && this.budget.steps > FORMAT.formulaStepsPerTransaction) fault('E-EVENT-LOOP', `more than ${FORMAT.formulaStepsPerTransaction} formula steps in one transaction`);
this.deliver(ev);
this.refreshMoved();
this.afterEvent?.();
}
}
controlEnabled(address, id, option) {
const def = this.def(address);
const c = def?.controls?.[id];
if (!c) return false;
if (c.enabled !== undefined && this.eval(address, c.enabled) !== true) return false;
if (option !== undefined && c.options?.[option]?.enabled !== undefined && this.eval(address, c.options[option].enabled) !== true) return false;
const t = option !== undefined ? c.options?.[option]?.target : null;
if (t) for (const b of def.bindings || []) if (b?.target === t && b.visible !== undefined && (typeof b.visible === 'boolean' ? b.visible : this.eval(address, b.visible)) !== true) return false;
return true;
}
activate(address, id, arg, source = 'person', actor = null) {
const kind = this.def(address)?.controls?.[id]?.kind;
if (kind && !this.controlEnabled(address, id, kind === 'choice' ? arg : undefined)) return { ok: true, ignored: 'disabled' };
if (source === 'person' && this.seatHook) { actor = this.seatHook.person(address, id, arg); if (actor === false) return { ok: true, ignored: 'not this seat\'s turn' }; }
const r = this.asSeat(actor, `${address}/${id}`, source, () => {
const c = this.def(address)?.controls?.[id];
if (!c) fault('E-REF-UNKNOWN', `no control ${id}`, address);
const writeValue = (v) => {
if (c.value === undefined) return;
if (this.exp.doc.inputs?.[c.value]?.kind === 'knob') { this.humanOnly(address, 'setting'); this.action(address, { id: `${id}-setting`, call: 'player.setting', with: { [c.value]: null }, value: v }, 'control'); return; }
this.runActions(address, [{ id: `${id}-value`, set: c.value, value: v }], 'control');
};
if (c.kind === 'button' || c.kind === 'toggle') { if (c.kind === 'toggle') { const flip = this.controlValue(address, id) !== true; if (this.exp.doc.inputs?.[c.value]?.kind === 'knob') writeValue(flip); else this.runActions(address, [{ id: `${id}-value`, set: c.value, value: flip }], 'control'); } this.emit(address, c.event || `press:${c.target}`, {}); return; }
if (c.kind === 'choice') {
const o = c.options?.[arg];
if (!o) fault('E-REF-UNKNOWN', `no option ${arg}`, address);
writeValue(this.optionValue(address, c, o));
if (c.event) this.emit(address, c.event, {});
return;
}
if (c.kind === 'slider' || c.kind === 'dial') { writeValue(arg); if (c.event) this.emit(address, c.event, {}); return; }
if (c.kind === 'drag') {
const drop = arg ?? '';
const okDrop = drop !== '' && (c.drops || []).includes(drop) && (c.accept === undefined || this.eval(address, c.accept, { event: { drop } }) === true);
if (c.snap === true) this.setSnap(address, id, okDrop ? drop : undefined);
if (okDrop) { if (c.event) this.emit(address, c.event, { drop }); } else if (c.missEvent) this.emit(address, c.missEvent, { drop });
return;
}
if (this.caps.control(address, id, c, arg)) return;
const [capId, cap] = Object.entries(this.capabilities).find(([, x]) => Array.isArray(x?.controls) && x.controls.includes(c.kind)) || [];
const door = capId && this.caps.plugin(capId);
if (!door) fault('E-NEEDS-MISSING', `control kind ${c.kind} needs a capability this engine does not run`, address);
cap.activate?.(door, address, id, structuredClone(c), arg);
});
this.afterCommit?.();
return r;
}
controlAccess(address, id) {
const c = this.def(address)?.controls?.[id];
const a = c && this.caps.access(address, id, c);
if (!a) return null;
const d = this.controlValueDecl(address, id); const v = c.value === undefined ? null : this.controlValue(address, id);
return { role: a.role, valueText: a.valueText, valueNow: v, valueMin: d?.minimum ?? null, valueMax: d?.maximum ?? null, gestures: a.gestures };
}
optionValue(address, c, o) {
const at = typeof c.value === 'string' ? this.owner(address, c.value) : null;
return this.slot(address, at ? this.def(at).values?.[c.value] : this.exp.doc.inputs?.[c.value], o.value);
}
asSeat(actor, name, source, fn) {
const r = this.transaction(source, () => {
if (!actor) return fn();
if (!this.seatHook) fault('E-NEEDS-MISSING', 'a seat\'s input needs the seats capability, which this module does not run', 'experience');
this.actor = actor;
this.seatHook.step(actor, name, () => { fn(); this.drain(); });
});
this.actor = null;
return r;
}
seatInput(actor, name, payload) {
const slash = name.indexOf('/');
if (slash > 0) return this.activate(name.slice(0, slash), name.slice(slash + 1), payload?.option ?? payload?.value, 'seat', actor);
const link = this.links?.find(l => l.id === name && l.choice !== undefined);
const r = this.asSeat(actor, name, 'seat', () => {
if (link) {
if (link.from !== this.state.story.current || !this.eligible(link, {})) fault('E-SEAT-INPUT', `${name} is not an eligible choice`, 'experience');
return this.fireLink(link, {});
}
const decl = this.exp.doc.inputs?.[name];
if (decl?.kind !== 'trigger') fault('E-SEAT-INPUT', `${name} is not a trigger, a control or a choice link`, 'experience');
const p = payload ?? {};
const bad = decl.payload ? checkValue(decl.payload, p) : !isObj(p) || Object.keys(p).length ? ['E-TYPE', 'the trigger takes no payload'] : null;
if (bad) fault(bad[0], `${name}: ${bad[1]}`, 'experience');
this.queueTrigger(name, p);
});
this.afterCommit?.();
return r;
}
queueTrigger(name, payload = {}) {
this.emit('experience', name, clone(payload));
const fan = {};
for (const [k, b] of Object.entries(this.state.blocks)) if (b.kind === 'scene' || b.kind === 'shell') this.queue.push({ address: k, name, payload: clone(payload), fan });
}
trigger(name, payload = {}, source = 'host') {
const r = this.transaction(source, () => this.queueTrigger(name, payload));
this.afterCommit?.();
return r;
}
hold(address, id, down, source = 'person') {
const c = this.def(address)?.controls?.[id];
const name = ['button', 'toggle', 'slider', 'dial'].includes(c?.kind) ? c.held : c?.kind === 'drag' ? c.picked : undefined;
const unsnap = !!down && c?.kind === 'drag' && c.snap === true && this.state.blocks[address]?.snaps?.[id] !== undefined;
if (!name && !unsnap) return { ok: true, ignored: 'nothing to hold' };
if (down && !this.controlEnabled(address, id)) return { ok: true, ignored: 'disabled' };
const r = this.transaction(source, () => {
if (unsnap) this.setSnap(address, id, undefined);
if (name) this.runActions(address, [{ id: `${id}-${c.kind === 'drag' ? 'picked' : 'held'}`, set: name, value: !!down }], 'control');
});
this.afterCommit?.();
return r;
}
setSnap(address, id, drop) {
const b = this.state.blocks[address];
if (!b) return;
const snaps = { ...(b.snaps || {}) };
if (drop == null) delete snaps[id]; else snaps[id] = drop;
b.snaps = snaps;
}
step(source, fn) { const r = this.transaction(source, fn); this.afterCommit?.(); return r; }
snap(address, id, drop) { return this.step('person', () => this.setSnap(address, id, drop)); }
closeDialog(slot) { return this.step('person', () => this.dialog(slot, false)); }
firstInput() {
if (this.state.firstInput) return { ok: true, ignored: 'reported' };
return this.step('person', () => { this.state.firstInput = true; this.state.outputs.push({ name: 'firstInput' }); });
}
setLanguage(lang) { return this.step('host', () => { this.state.ambient.language = lang; this.queueAll('changed:language'); }); }
motion(on) { return this.step('host', () => this.motionPreference(on)); }
shellEvent(name) { return this.step('widget', () => { this.emit('experience', name); this.queueAll(name); }); }
key(code, up = false, source = 'person') {
if (!KEY_CODE.test(code)) return { ok: true, ignored: 'not a key of the set' };
const r = this.transaction(source, () => this.queueAll(`${up ? 'keyUp' : 'key'}:${code}`));
this.afterCommit?.();
return r;
}
controlValueDecl(address, id) {
const c = this.def(address)?.controls?.[id];
if (!c?.value) return null;
if (this.exp.doc.inputs?.[c.value]?.kind === 'knob') return this.exp.doc.inputs[c.value];
const at = this.owner(address, c.value);
return at ? this.def(at).values[c.value] : null;
}
controlValue(address, id) {
const c = this.def(address)?.controls?.[id];
if (!c?.value) return undefined;
if (this.exp.doc.inputs?.[c.value]?.kind === 'knob') return this.state.blocks.experience.inputs[c.value];
return this.read(address, c.value);
}
sliderValueAt(address, id, t) {
const c = this.def(address)?.controls?.[id];
const d = this.controlValueDecl(address, id);
if ((c?.kind !== 'slider' && c?.kind !== 'dial') || d?.type !== 'number' || d.minimum === undefined || d.maximum === undefined) return null;
let s = Math.max(0, Math.min(1, t));
const n = this.controlPositions(address, id);
if (n) s = Math.round(s * (n - 1)) / (n - 1);
let v = d.minimum + s * (d.maximum - d.minimum);
if (d.step) v = d.minimum + Math.round((v - d.minimum) / d.step) * d.step;
else if (!n && d.maximum > d.minimum) { const u = 10 ** Math.floor(Math.log10((d.maximum - d.minimum) / 100)); v = Math.round(v / u) * u; }
return Math.max(d.minimum, Math.min(d.maximum, +v.toFixed(10)));
}
sliderStep(address, id) {
const c = this.def(address)?.controls?.[id];
const d = this.controlValueDecl(address, id);
if (!d || d.minimum === undefined || !c) return 0;
const n = this.controlPositions(address, id);
return (d.maximum - d.minimum) / (n ? n - 1 : 10);
}
sliderPage(address, id) {
const n = this.controlPositions(address, id);
return n ? Math.max(1, Math.round((n - 1) / 10)) * this.sliderStep(address, id) : this.sliderStep(address, id);
}
controlValueText(address, id) {
const t = this.def(address)?.controls?.[id]?.valueText;
return typeof t === 'string' ? String(this.template(address, t)) : undefined;
}
controlPositions(address, id) {
const p = this.def(address)?.controls?.[id]?.positions;
if (typeof p !== 'string') return p;
const n = Math.trunc(Number(this.eval(address, p)));
return Number.isFinite(n) ? Math.max(2, Math.min(1000, n)) : undefined;
}
setInput(name, value, source = 'host') {
const decl = this.exp.doc.inputs?.[name];
const r = this.transaction(source, () => {
if (!decl || decl.kind === 'trigger') fault('E-REF-UNKNOWN', `${name} is not a content field or knob`, 'experience');
const bad = checkContent(decl, value) ?? this.caps.inputHook('check', name, decl, value); if (bad) fault(bad[0], `${name}: ${bad[1]}`, 'experience');
this.writeInput(name, onBound(decl, value));
});
const back = !r.ok && source === 'host' && decl && decl.kind !== 'trigger' ? this.caps.inputHook('refused', name, decl, this.dataView()) : undefined;
if (back !== undefined) this.transaction(source, () => this.writeInput(name, back));
this.afterCommit?.();
return r;
}
hostPicture(name, uri) {
(this.hostPictures ??= {})[name] = uri;
const r = this.transaction('host', () => this.writeInput(name, `host:${name}`));
this.dirty = 'all';
this.afterCommit?.();
return r;
}
writeInput(name, value) {
if (deepEqual(this.state.blocks.experience.inputs[name], value)) return;
this.state.blocks.experience.inputs[name] = clone(value);
this.state.deliveries.push({ kind: 'input', name, value: clone(value), source: this.source });
this.queueAll(`changed:${name}`, false);
this.feed(name);
this.settle();
}
setAmbient(name, v) {
const a = this.state.ambient;
if (name === 'reducedMotion') { a.motionChosen = v; v = motionOf(a); }
if (name === 'timeLimits' && (a.timeLimits ?? 1) !== v) this.rescaleTimers(v);
if (a[name] !== v) { a[name] = v; this.queueAll(`changed:${name}`); }
}
personTimer(ms) {
const f = this.state.ambient.timeLimits ?? 1;
return f === 0 ? { due: OFF, scale: 0, rest: ms } : { due: this.state.now + ms * f, scale: f };
}
rescaleTimers(g) {
const now = this.state.now;
for (const t of this.state.timers) {
if (t.scale === undefined) continue;
const left = t.scale === 0 ? t.rest : Math.max(0, t.due - now) / t.scale;
delete t.rest;
Object.assign(t, g === 0 ? { due: OFF, scale: 0, rest: left } : { due: now + left * g, scale: g });
}
for (const caller of this.state.story?.stack || []) {
for (const t of caller.timers || []) {
if (t.scale === undefined) continue;
const left = t.scale === 0 ? t.rest : Math.max(0, t.remaining) / t.scale;
delete t.rest;
Object.assign(t, g === 0 ? { remaining: 0, scale: 0, rest: left } : { remaining: left * g, scale: g });
}
}
}
setSize(size) {
const v = { shape: String(size?.shape ?? ''), width: Math.round(Number(size?.width) || 0), height: Math.round(Number(size?.height) || 0) };
const a = this.state.ambient;
if (a.size && a.size.shape === v.shape && a.size.width === v.width && a.size.height === v.height) return null;
if (Object.keys(this.state.blocks).length <= 1) { a.size = v; return null; }
const r = this.transaction('host', () => { this.state.ambient.size = v; this.queueAll('changed:size'); });
this.afterCommit?.();
return r;
}
motionPreference(on) { this.state.ambient.motionSystem = on === true; this.setAmbient('reducedMotion', this.state.ambient.motionChosen === true); }
applySettings(changes, source = 'widget') {
const r = this.transaction(source, () => {
const ambient = Object.keys(AMBIENT_SETTINGS);
for (const [name, v] of changes) {
if (ambient.includes(name)) {
const bad = checkSetting(name, v); if (bad) fault(bad[0], `${name}: ${bad[1]}`, 'experience');
continue;
}
const d = this.exp.doc.inputs?.[name];
if (d?.kind !== 'knob') fault('E-SETTING', `${name} is not a knob of the experience`, 'experience');
const bad = checkValue(d, v); if (bad) fault(bad[0], `${name}: ${bad[1]}`, 'experience');
}
for (const [name, v] of changes) {
if (own(AMBIENT_SETTINGS, name)) { this.setAmbient(name, v); continue; }
this.writeInput(name, onBound(this.exp.doc.inputs[name], v));
}
});
this.afterCommit?.();
return r;
}
send(address, name, payload = {}, source = 'person') { return this.transaction(source, () => this.emit(address, name, payload)); }
timerOrder(a, b) { return a.due - b.due || a.seq - b.seq; }
advance(ms) {
if (this.stopped) return [];
const end = this.state.now + ms;
const results = [];
let heldTo = this.state.now;
const ticked = { to: this.state.now };
this.caps.clockBegin();
const base = this.epochBase();
for (;;) {
if (heldTo < this.state.now) heldTo = this.state.now;
const rates = this.clockRates();
if (this.stopped) break;
const due = (x) => {
const r = rates?.get(x.owner) ?? 1;
if (r === 1 || (r > 0 && !scaled(x))) return x.due;
return r === 0 ? Infinity : Math.max(heldTo, heldTo + Math.ceil((x.due - heldTo) / r - 1e-9));
};
this.state.timers.sort((a, b) => this.timerOrder(a, b));
let t = null; let tDue = Infinity;
for (const x of this.state.timers) { const d = due(x); if (d < tDue) { t = x; tDue = d; } }
const tick = earlier(this.caps.clockNext(end, this), this.nowTick(end, base, ticked));
const next = Math.min(tDue <= end ? tDue : end, tick ? tick.due : end, end);
if (rates && next > heldTo) { this.clockStep(rates, next - heldTo); heldTo = next; continue; }
if (tick && (!t || tDue > end || tick.due < tDue)) { tick.run(results); if (this.stopped) break; continue; }
if (!t || tDue > end) break;
this.state.now = t.due = tDue;
this.state.timers.splice(this.state.timers.indexOf(t), 1);
results.push(this.transaction('timer', () => this.fire(t)));
this.afterCommit?.();
if (this.stopped) break;
}
if (!this.stopped) this.state.now = end;
this.caps.clockEnd(this.state.now);
return results;
}
epochBase() {
if (typeof this.opts.epochMs === 'number') return this.opts.epochMs;
if (typeof this.opts.wallClock === 'function') return this.opts.wallClock(this.state.now) - this.state.now;
return 0;
}
nowValue() { return Math.floor((this.epochBase() + this.state.now) / 1000) * 1000; }
nowTick(end, base, ticked = { to: this.state.now }) {
const hearers = Object.keys(this.state.blocks).filter(a => this.builtinKey(a, this.def(a)?.on, 'now'));
if (!hearers.length) return null;
const due = (Math.floor((base + ticked.to) / 1000) + 1) * 1000 - base;
if (!(due >= this.state.now) || due > end) return null;
return { due, run: (results) => {
this.state.now = due;
ticked.to = due;
results.push(this.transaction('timer', () => { for (const a of hearers) if (this.state.blocks[a]) this.queue.push({ address: a, name: 'changed:now', payload: {}, builtin: true }); }));
this.afterCommit?.();
} };
}
fire(t) {
if (!this.state.blocks[t.owner]) return;
if (t.cap !== undefined) { this.caps.timer(t); return; }
if (t.link) return this.onTimedLink?.(t);
if (t.marker) { this.nextMarker(t); return this.emit(t.owner, t.marker, {}); }
if (t.clip) return this.clipEnded(t.owner, t.clip);
if (this.lines?.timer(t)) return;
const b = this.state.blocks[t.owner];
const node = this.nodeAt(t.owner, t.mid, t.path);
const tr = node.after[t.index];
if (tr.guard !== undefined && this.eval(t.owner, tr.guard) !== true) return;
this.transition(t.owner, t.mid, t.path, tr);
void b;
}
get mouthLooks() { return this.lines ? this.lines.mouthLooks(this.loudMouths || []) : (this.loudMouths || []); }
set mouthLooks(v) { this.loudMouths = v; }
note(kind, address, message) { (this.notes ??= []).push({ kind, address, message }); }
on(name, fn) {
if (typeof name === 'function') { const l = name; this.listeners.push(l); return () => { this.listeners = this.listeners.filter(x => x !== l); }; }
const out = this.exp.doc.outputs?.[name];
if (typeof fn !== 'function') fault('E-TYPE', `on(${name}) needs a function`, 'experience');
if (!HOST_OUTPUTS.includes(name) && !(out && (out.kind === 'event' || out.kind === 'record'))) {
this.deliveryError({ code: 'E-REF-UNKNOWN', message: `${name} is not an output event or record of the experience: nothing to hear` }, 'host');
return () => {};
}
const freeze = (x) => { if (x && typeof x === 'object') { for (const v of Object.values(x)) freeze(v); Object.freeze(x); } return x; };
return this.on(({ outputs }) => {
for (const o of outputs) {
if (o.name !== name) continue;
const { name: _n, ...detail } = o;
fn(freeze({ name, detail: structuredClone(detail) }));
}
});
}
}

exp.EngineFault = EngineFault; exp.AMBIENT_SETTINGS = AMBIENT_SETTINGS; exp.OFF = OFF; exp.HOST_OUTPUTS = HOST_OUTPUTS; exp.MOVES = MOVES; exp.own = own; exp.onBound = onBound; exp.CONTENT_TYPES = CONTENT_TYPES; exp.Engine = Engine;
};
defs[7] = function (exp) { 'use strict'; // engine/v2/src/binding-words.mjs
exp.wordOf = wordOf; exp.channelOf = channelOf; exp.isMirror = isMirror;
const { parse } = req(8);
const BINDING_WORDS = Object.freeze(['text', 'label', 'visible', 'variant', 'color', 'move', 'rotate', 'scale', 'opacity', 'draw']);
function wordOf(o) {
if (!o || typeof o !== 'object') return null;
if (typeof o.channel === 'string' && Array.isArray(o.keys)) return o.channel;
for (const k of BINDING_WORDS) if (k in o) return k;
return Object.keys(o).find(k => /^[a-z][a-z0-9-]*\.[a-z]/.test(k)) ?? null;
}
const valueOf = (o) => o?.[wordOf(o)];
function channelOf(o) {
const w = wordOf(o);
const as = o?.as; const axis = o?.axis;
switch (w) {
case 'move': return axis === 'route' ? 'route' : axis === 'y' ? 'translate-y' : 'translate-x';
case 'rotate': return as === 'lean' ? 'skew' : 'rotate';
case 'scale': return as === 'line' ? 'stroke-width' : as === 'box' ? null : axis === 'x' ? 'scale-x' : axis === 'y' ? 'scale-y' : 'scale';
case 'opacity': return 'opacity';
case 'color': return as === 'fill' || as === 'stroke' ? as : null;
case 'draw': return as === 'wipe' ? 'wipe' : as === 'points' ? null : 'dash';
case 'variant': return !as || as === 'drawn' ? 'look' : null;
case 'motion.morph': return 'morph';
default: return null;
}
}
const mirrors = new WeakMap();
function isMirror(b) {
if (!b || typeof b !== 'object' || channelOf(b) !== 'scale-x') return false;
if (mirrors.has(b)) return mirrors.get(b);
let r = false;
if (typeof b.scale === 'number') r = b.scale === 1 || b.scale === -1;
else if (typeof b.scale === 'string') {
try {
const ends = (n) => (n.k === 'if' ? ends(n.a) && ends(n.b) : n.k === 'lit' ? n.v === 1 || n.v === -1 : n.k === 'un' && n.op === '-' && n.v.k === 'lit' && n.v.v === 1);
r = ends(parse(b.scale));
} catch { r = false; }
}
mirrors.set(b, r);
return r;
}

exp.BINDING_WORDS = BINDING_WORDS; exp.valueOf = valueOf;
};
defs[8] = function (exp) { 'use strict'; // engine/v2/src/formula.mjs
exp.parse = parse; exp.mix = mix; exp.pluralForm = pluralForm; exp.pointOrder = pointOrder; exp.evaluate = evaluate; exp.printNumber = printNumber; exp.numberText = numberText; exp.parseTemplate = parseTemplate; exp.splitTemplate = splitTemplate; exp.renderTemplate = renderTemplate; exp.oneName = oneName; exp.slotFormula = slotFormula;
const { FORMAT } = req(9);
class FormulaError extends Error {
constructor(code, message) { super(message); this.code = code; }
}
const fault = (m, code = 'E-FORMULA') => { throw new FormulaError(code, m); };
const UNSAFE = new Set(['__proto__', 'prototype', 'constructor']);
const RESERVED = new Set(['and', 'or', 'not']);
const PREC = { '||': 2, '&&': 3, '===': 4, '!==': 4, '<': 5, '<=': 5, '>': 5, '>=': 5, '+': 6, '-': 6, '*': 7, '/': 7, '%': 7 };
const FUNCTIONS = {
min: [1, 32], max: [1, 32], clamp: [3, 3], remap: [5, 5], floor: [1, 1], ceil: [1, 1], round: [1, 1], pow: [2, 2], sqrt: [1, 1], exp: [1, 1], log: [1, 1], sin: [1, 1], cos: [1, 1], length: [1, 1],
at: [3, 3], includes: [2, 2], lookup: [4, 4], append: [3, 3], filter: [2, 2], count: [2, 2], sum: [2, 2],
minBy: [2, 2], pick: [2, 2], shuffle: [2, 2], random: [3, 3], active: [1, 1], numberText: [2, 2],
formatNumber: [3, 3], plural: [2, 2], sort: [2, 3], range: [1, 1], fold: [3, 3],
};
const ROW_FUNCTIONS = new Set(['filter', 'count', 'sum', 'minBy', 'sort', 'fold']);
const BUILTIN_ROOT = 'hsvg';
function tokenize(src) {
if (typeof src !== 'string') fault('a formula is a string');
if (src.length > FORMAT.formulaSource) fault(`formula source over ${FORMAT.formulaSource} units`, 'E-RANGE');
const out = [];
let i = 0;
while (i < src.length) {
const c = src[i];
if (/\s/.test(c)) { i++; continue; }
const start = i;
if (c === '"' || c === "'") {
i++;
let v = '';
for (;;) {
if (i >= src.length) fault('unterminated string');
const ch = src[i++];
if (ch === c) break;
if (ch < ' ') fault('raw control character in a string');
if (ch === '\\') {
const e = src[i++];
const map = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', '\\': '\\', '"': '"', '/': '/' };
if (e === 'u') { const h = src.slice(i, i + 4); if (!/^[0-9a-fA-F]{4}$/.test(h)) fault('bad \\u escape'); v += String.fromCharCode(parseInt(h, 16)); i += 4; } else if (e === "'" && c === "'") v += "'";
else if (e in map) v += map[e];
else fault('bad escape');
} else v += ch;
}
out.push({ t: 'lit', v, start });
} else if (/[0-9]/.test(c)) {
const m = /^[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]+)?/.exec(src.slice(i));
i += m[0].length;
const n = Number(m[0]);
if (!Number.isFinite(n)) fault('number not finite');
out.push({ t: 'lit', v: n, start });
} else if (/[A-Za-z_$]/.test(c)) {
const m = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(src.slice(i));
const w = m[0];
i += w.length;
if (w === 'true' || w === 'false') out.push({ t: 'lit', v: w === 'true', start });
else if (w === 'null') out.push({ t: 'lit', v: null, start });
else {
if (!/^[a-z][A-Za-z0-9]*$/.test(w)) fault(`${w} is not a name`);
if (RESERVED.has(w)) fault(`${w} is reserved`);
if (UNSAFE.has(w)) fault(`${w} is refused`);
out.push({ t: 'name', v: w, start });
}
} else {
const m = /^(===|!==|&&|\|\||<=|>=|[+\-*/%<>!()[\]{}.,?:])/.exec(src.slice(i));
if (!m) fault(c === '=' ? equalsMessage(src, i) : `unexpected character ${c} at ${i}`);
if (src.startsWith('==', i) && !src.startsWith('===', i)) fault('== is not an operator; use ===');
if (src.startsWith('!=', i) && !src.startsWith('!==', i)) fault('!= is not an operator; use !==');
i += m[0].length;
out.push({ t: m[0], start });
}
if (out.length > FORMAT.formulaTokens) fault(`more than ${FORMAT.formulaTokens} tokens`, 'E-RANGE');
}
out.push({ t: 'end', start: i });
return out;
}
function equalsMessage(src, i) {
const op = src.startsWith('==', i) ? '==' : '=';
return `${op} at ${i} is not an operator: equality is === (and !==)`;
}
const cache = new Map();
function parse(src) {
if (cache.has(src)) return cache.get(src);
const tk = tokenize(src);
let p = 0;
let depth = 0;
const peek = () => tk[p].t;
const take = (t) => { if (tk[p].t !== t) fault(`expected ${t} at ${tk[p].start} in ${src}`); return tk[p++]; };
const deeper = () => { if (++depth > FORMAT.formulaDepth) fault(`nesting deeper than ${FORMAT.formulaDepth}`, 'E-RANGE'); };
function formula() {
deeper();
let n = binary(1);
if (peek() === '?') { p++; const yes = formula(); take(':'); const no = formula(); n = { k: 'if', c: n, a: yes, b: no }; }
depth--;
return n;
}
function binary(min) {
let left = unary();
for (;;) {
const op = peek();
const pr = PREC[op];
if (!pr || pr < min) return left;
p++;
const right = binary(pr + 1);
left = { k: 'bin', op, l: left, r: right };
}
}
function unary() {
const t = peek();
if (t === '!' || t === '-' || t === '+') { p++; deeper(); const n = { k: 'un', op: t, v: unary() }; depth--; return n; }
return member();
}
function member() {
let n = primary();
for (;;) {
if (peek() === '.') { p++; const nm = take('name'); n = { k: 'mem', o: n, key: { k: 'lit', v: nm.v } }; } else if (peek() === '[') { p++; const key = formula(); take(']'); n = { k: 'mem', o: n, key }; } else return n;
}
}
function args(close) {
const out = [];
if (peek() === close) { p++; return out; }
for (;;) { out.push(formula()); if (peek() === ',') { p++; continue; } take(close); return out; }
}
function primary() {
const t = tk[p++];
switch (t.t) {
case 'lit': return { k: 'lit', v: t.v };
case 'name':
if (t.v === BUILTIN_ROOT && peek() !== '(') {
if (peek() !== '.') fault(`${BUILTIN_ROOT} is read as ${BUILTIN_ROOT}.<name> (5.9)`);
p++;
return { k: 'name', v: take('name').v, hsvg: true };
}
if (peek() === '(') {
if (!FUNCTIONS[t.v]) fault(`unknown function ${t.v}`);
p++;
const a = args(')');
const [lo, hi] = FUNCTIONS[t.v];
if (a.length < lo || a.length > hi) fault(`${t.v} takes ${lo === hi ? lo : `${lo} to ${hi}`} arguments`);
return { k: 'call', f: t.v, a };
}
return { k: 'name', v: t.v };
case '(': { const n = formula(); take(')'); return n; }
case '[': return { k: 'arr', a: args(']') };
case '{': {
const e = [];
if (peek() === '}') { p++; return { k: 'obj', e }; }
for (;;) {
const key = take('lit');
if (typeof key.v !== 'string' || UNSAFE.has(key.v)) fault('bad object key');
take(':');
e.push([key.v, formula()]);
if (peek() === ',') { p++; continue; }
take('}');
return { k: 'obj', e };
}
}
default: fault(`unexpected ${t.t} at ${t.start} in ${src}`);
}
}
const tree = formula();
take('end');
if (cache.size > 20000) cache.clear();
cache.set(src, tree);
return tree;
}
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
const num = (v, what) => { if (typeof v !== 'number' || !Number.isFinite(v)) fault(`${what} needs a number, found ${typeOf(v)}`); return v; };
const bool = (v, what) => { if (typeof v !== 'boolean') fault(`${what} needs a boolean, found ${typeOf(v)}`); return v; };
const arr = (v, what) => { if (!Array.isArray(v)) fault(`${what} needs an array, found ${typeOf(v)}`); if (v.length > FORMAT.formulaArrayItems) fault(`array over ${FORMAT.formulaArrayItems} items`, 'E-RANGE'); return v; };
const deepEqual = (a, b) => a === b || (a && b && typeof a == 'object' && typeof b == 'object' ? JSON.stringify(canon(a)) === JSON.stringify(canon(b)) : JSON.stringify(a) === JSON.stringify(b));
function canon(v) { if (Array.isArray(v)) return v.map(canon); if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])); return v; }
const finite = (n) => { if (!Number.isFinite(n)) fault('the result is not finite'); return n; };
function mix(seed) {
let x = Math.trunc(seed) % 4294967296;
if (x < 0) x += 4294967296;
x >>>= 0;
x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
return (x ^ (x >>> 16)) >>> 0;
}
const PLURAL_RULES = new Map();
function pluralForm(count, language) {
const fallback = count === 1 ? 'one' : 'other';
const I = globalThis.Intl;
if (typeof language !== 'string' || !language || typeof I?.PluralRules !== 'function') return fallback;
if (!PLURAL_RULES.has(language)) {
let r = null;
try { if (I.PluralRules.supportedLocalesOf([language]).length) r = new I.PluralRules(language, { type: 'cardinal' }); } catch { r = null; }
PLURAL_RULES.set(language, r);
}
const r = PLURAL_RULES.get(language);
return r && I === globalThis.Intl ? r.select(count) : fallback;
}
function pointOrder(a, b) {
const n = Math.min(a.length, b.length);
for (let i = 0; i < n; i++) {
let x = a.charCodeAt(i); let y = b.charCodeAt(i);
if (x === y) continue;
if (x >= 0xd800) x += x >= 0xe000 ? -0x800 : 0x2000;
if (y >= 0xd800) y += y >= 0xe000 ? -0x800 : 0x2000;
return x < y ? -1 : 1;
}
return a.length - b.length < 0 ? -1 : a.length > b.length ? 1 : 0;
}
const QUARTERS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
function evaluate(tree, scope, budget = { steps: 0 }) {
const work = (n) => {
if ((budget.charge ? budget.charge(n) : (budget.steps += n)) > FORMAT.formulaSteps) fault(`more than ${FORMAT.formulaSteps} evaluation steps`, 'E-RANGE');
};
const step = () => work(1);
const bulk = (n) => work(Math.ceil(n / 16));
const points = (str, k = -1) => {
bulk(str.length);
let n = 0;
for (let i = 0; i < str.length; i++, n++) {
const c = str.charCodeAt(i);
const pair = c >= 0xd800 && c <= 0xdbff && i + 1 < str.length && (str.charCodeAt(i + 1) & 0xfc00) === 0xdc00;
if (n === k) return str.slice(i, pair ? i + 2 : i + 1);
if (pair) i++;
}
return k < 0 ? n : undefined;
};
const same = (a, b) => {
work(1);
if (a === b) return true;
if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
if (Array.isArray(a) !== Array.isArray(b)) return false;
if (Array.isArray(a)) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!same(a[i], b[i])) return false; return true; }
const ka = Object.keys(a); if (ka.length !== Object.keys(b).length) return false;
for (const k of ka) if (!Object.prototype.hasOwnProperty.call(b, k) || !same(a[k], b[k])) return false;
return true;
};
const rows = [];
const ev = (n) => {
step();
switch (n.k) {
case 'lit': return n.v;
case 'name': {
if (n.hsvg) return scope.builtin ? scope.builtin(n.v) : scope.name(n.v);
for (let i = rows.length - 1; i >= 0; i--) if (Object.hasOwn(rows[i], n.v)) return rows[i][n.v];
return scope.name(n.v);
}
case 'mem': {
if (n.o.k === 'name' && !n.o.hsvg && n.key.k === 'lit' && typeof n.key.v === 'string' && scope.has?.(`${n.o.v}.${n.key.v}`)) return scope.name(`${n.o.v}.${n.key.v}`);
const o = ev(n.o);
const key = ev(n.key);
if (typeof key === 'string' && UNSAFE.has(key)) fault('refused member');
if (typeof o === 'string' && Number.isInteger(key) && key >= 0) { const c = points(o, key); if (c !== undefined) return c; }
if (Array.isArray(o) && typeof key === 'number') { const i = Math.trunc(key); if (i >= 0 && i < o.length && Number.isInteger(key)) return o[i]; fault(`index ${key} is outside the array`); }
if (o && typeof o === 'object' && !Array.isArray(o) && typeof key === 'string' && Object.prototype.hasOwnProperty.call(o, key)) return o[key];
const e = new FormulaError('E-FORMULA', `missing member ${String(key)}`); e.of = o; throw e;
}
case 'un': {
const v = ev(n.v);
if (n.op === '!') return !bool(v, '!');
return n.op === '-' ? -num(v, 'unary -') : num(v, 'unary +');
}
case 'bin': {
if (n.op === '&&') return bool(ev(n.l), '&&') ? bool(ev(n.r), '&&') : false;
if (n.op === '||') return bool(ev(n.l), '||') ? true : bool(ev(n.r), '||');
const a = ev(n.l); const b = ev(n.r);
switch (n.op) {
case '===': return same(a, b);
case '!==': return !same(a, b);
case '<': return num(a, '<') < num(b, '<');
case '<=': return num(a, '<=') <= num(b, '<=');
case '>': return num(a, '>') > num(b, '>');
case '>=': return num(a, '>=') >= num(b, '>=');
case '+':
if ((typeof a === 'string' && (typeof b === 'string' || typeof b === 'number')) || (typeof b === 'string' && typeof a === 'number')) {
const x = typeof a === 'number' ? printNumber(a) : a; const y = typeof b === 'number' ? printNumber(b) : b;
if (x.length + y.length > FORMAT.formulaResultUnits) fault(`a string over ${FORMAT.formulaResultUnits} UTF-16 units`, 'E-RANGE');
bulk(x.length + y.length);
return x + y;
}
return finite(num(a, '+') + num(b, '+'));
case '-': return finite(num(a, '-') - num(b, '-'));
case '*': return finite(num(a, '*') * num(b, '*'));
case '/': if (num(b, '/') === 0) fault('division by zero'); return finite(num(a, '/') / b);
case '%': if (num(b, '%') === 0) fault('remainder by zero'); return finite(num(a, '%') % b);
}
break;
}
case 'if': return bool(ev(n.c), 'the condition of ? :') ? ev(n.a) : ev(n.b);
case 'arr': { const v = n.a.map(ev); return arr(v, 'an array'); }
case 'obj': return Object.fromEntries(n.e.map(([k, x]) => [k, ev(x)]));
case 'call': return call(n);
}
fault(`bad node ${n.k}`);
};
const rowFn = (n, each) => {
const list = arr(ev(n.a[0]), n.f);
work(list.length);
const out = [];
list.forEach((item, index) => { rows.push({ item, index }); try { out.push(each(ev(n.a[1]), item)); } finally { rows.pop(); } });
return out;
};
const call = (n) => {
const f = n.f;
if (ROW_FUNCTIONS.has(f)) {
if (f === 'fold') {
const list = arr(ev(n.a[0]), 'fold');
work(list.length);
let acc = ev(n.a[1]);
list.forEach((item, index) => { rows.push({ item, index, acc }); try { acc = ev(n.a[2]); } finally { rows.pop(); } });
return acc;
}
if (f === 'filter') return rowFn(n, (keep, item) => [bool(keep, 'filter'), item]).filter(([k]) => k).map(([, item]) => item);
if (f === 'count') return rowFn(n, (keep) => bool(keep, 'count')).filter(Boolean).length;
if (f === 'sum') return finite(rowFn(n, (v) => num(v, 'sum')).reduce((a, b) => a + b, 0));
if (f === 'minBy') {
const list = arr(ev(n.a[0]), 'minBy');
if (!list.length) fault('minBy needs a non-empty array');
const keys = rowFn(n, (v) => num(v, 'minBy'));
let best = 0; keys.forEach((k, i) => { if (k < keys[best]) best = i; });
return list[best];
}
if (f === 'sort') {
const list = arr(ev(n.a[0]), 'sort');
const keys = rowFn(n, (v) => v);
const kind = typeof keys[0];
if (!keys.every(k => (typeof k === 'number' && Number.isFinite(k)) || typeof k === 'string') || keys.some(k => typeof k !== kind)) fault('sort needs row keys that are all numbers or all strings');
const down = n.a.length > 2 ? bool(ev(n.a[2]), 'sort') : false;
const cmp = kind === 'string' ? pointOrder : (a, b) => (a < b ? -1 : a > b ? 1 : 0);
work(list.length * Math.ceil(Math.log2(list.length + 1)));
return list.map((item, i) => i).sort((i, j) => (down ? cmp(keys[j], keys[i]) : cmp(keys[i], keys[j])) || i - j).map(i => list[i]);
}
}
if (f === 'active') { const id = ev(n.a[0]); if (typeof id !== 'string') fault('active needs a state id'); return scope.active(id); }
const a = new Array(n.a.length);
for (let i = 0; i < a.length; i++) a[i] = ev(n.a[i]);
switch (f) {
case 'min': case 'max': { let m = f === 'min' ? Infinity : -Infinity; for (const x of a) { const v = num(x, f); m = f === 'min' ? Math.min(m, v) : Math.max(m, v); } return m; }
case 'clamp': { const [v, lo, hi] = a.map(x => num(x, 'clamp')); if (lo > hi) fault('clamp low is above high'); return Math.min(hi, Math.max(lo, v)); }
case 'remap': {
const [x, i0, i1, o0, o1] = a.map(v => num(v, 'remap'));
if (i0 === i1) return (x < i0 ? o0 : o1) + 0;
const t = finite((x - i0) / (i1 - i0));
if (t <= 0) return o0 + 0;
if (t >= 1) return o1 + 0;
const v = finite(o0 + t * (o1 - o0));
return Math.min(Math.max(o0, o1), Math.max(Math.min(o0, o1), v)) + 0;
}
case 'floor': return Math.floor(num(a[0], 'floor'));
case 'ceil': return Math.ceil(num(a[0], 'ceil'));
case 'round': { const v = num(a[0], 'round'); const r = Math.floor(v); return v - r < 0.5 ? r + 0 : r + 1; }
case 'pow': return finite(Math.pow(num(a[0], 'pow'), num(a[1], 'pow')));
case 'sqrt': { const v = num(a[0], 'sqrt'); if (v < 0) fault('sqrt needs a number 0 or more'); return Math.sqrt(v); }
case 'exp': return finite(Math.exp(num(a[0], 'exp')));
case 'log': { const v = num(a[0], 'log'); if (v <= 0) fault('log needs a number above 0'); return Math.log(v); }
case 'sin': case 'cos': { const d = num(a[0], f); const q = ((d % 360) + 360) % 360; if (q % 90 === 0) return QUARTERS[q / 90][f === 'sin' ? 0 : 1]; return (f === 'sin' ? Math.sin : Math.cos)(d * Math.PI / 180); }
case 'length': if (typeof a[0] === 'string') return points(a[0]); return arr(a[0], 'length').length;
case 'at': {
if (Array.isArray(a[0])) { const i = Math.trunc(num(a[1], 'at')); return i >= 0 && i < a[0].length ? a[0][i] : a[2]; }
if (a[0] && typeof a[0] === 'object') { const k = a[1]; if (typeof k !== 'string') fault('at on an object needs a string key'); return Object.prototype.hasOwnProperty.call(a[0], k) && !UNSAFE.has(k) ? a[0][k] : a[2]; }
fault('at needs an array or an object');
break;
}
case 'includes': return arr(a[0], 'includes').some(x => same(x, a[1]));
case 'lookup': {
const rowsList = arr(a[0], 'lookup');
if (typeof a[1] !== 'string') fault('lookup needs a column name');
for (const r of rowsList) { work(1); if (r && typeof r === 'object' && Object.prototype.hasOwnProperty.call(r, a[1]) && same(r[a[1]], a[2])) return r; }
return a[3];
}
case 'append': { const max = num(a[2], 'append'); if (max < 1 || max > FORMAT.listItems) fault(`append maximum is 1..${FORMAT.listItems}`); const from = arr(a[0], 'append'); bulk(from.length + 1); const out = [...from, a[1]]; return out.slice(Math.max(0, Math.ceil(out.length - max))); }
case 'pick': { const list = arr(a[0], 'pick'); if (!list.length) fault('pick needs a non-empty array'); return list[mix(num(a[1], 'pick')) % list.length]; }
case 'shuffle': {
const list = [...arr(a[0], 'shuffle')]; work(list.length); const seed = num(a[1], 'shuffle'); const len = list.length;
for (let i = len - 1; i >= 1; i--) { const j = mix(seed + (len - 1 - i)) % (i + 1); [list[i], list[j]] = [list[j], list[i]]; }
return list;
}
case 'random': { const [lo, hi, seed] = a.map(x => num(x, 'random')); return finite(lo + ((hi - lo) * mix(seed)) / 4294967296); }
case 'range': {
const c = Math.trunc(num(a[0], 'range'));
if (c < 0 || c > FORMAT.formulaArrayItems) fault(`range takes 0..${FORMAT.formulaArrayItems}, found ${c}`, 'E-RANGE');
bulk(c);
const out = new Array(c);
for (let i = 0; i < c; i++) out[i] = i;
return out;
}
case 'numberText': return numberText(num(a[0], 'numberText'), num(a[1], 'numberText'));
case 'formatNumber': {
const s = numberText(num(a[0], 'formatNumber'), num(a[1], 'formatNumber'));
const dec = scope.words?.decimalMark ?? '.'; const grp = scope.words?.groupMark ?? ',';
let [i, d] = s.replace('-', '').split('.');
if (bool(a[2], 'formatNumber')) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, grp);
return (s.startsWith('-') ? '-' : '') + i + (d ? dec + d : '');
}
case 'plural': {
const count = num(a[0], 'plural'); const id = a[1];
if (typeof id !== 'string') fault('plural needs a word id');
const form = pluralForm(count, scope.language);
const key = scope.words?.[`${id}.${form}`] !== undefined ? `${id}.${form}` : `${id}.other`;
const w = scope.words?.[key];
if (w === undefined) fault(`no word ${id}.${form}`);
return scope.template ? scope.template(w, key) : w;
}
}
fault(`unknown function ${f}`);
};
const v = ev(tree);
return v;
}
function printNumber(n) {
if (Object.is(n, -0)) return '0';
const s = String(n);
if (!/e/i.test(s)) return s;
const [m, e] = s.split(/e/i);
const exp = Number(e);
const neg = m.startsWith('-');
let [ip, fp = ''] = m.replace('-', '').split('.');
let digits = ip + fp;
let point = ip.length + exp;
if (point <= 0) return (neg ? '-' : '') + '0.' + '0'.repeat(-point) + digits;
if (point >= digits.length) return (neg ? '-' : '') + digits + '0'.repeat(point - digits.length);
return (neg ? '-' : '') + digits.slice(0, point) + '.' + digits.slice(point);
}
function numberText(n, d) {
d = Math.trunc(d);
if (d < 0 || d > 8) fault('decimals are 0..8');
const s = printNumber(n);
const neg = s.startsWith('-');
let [ip, fp = ''] = s.replace('-', '').split('.');
if (fp.length <= d) return (neg && /[1-9]/.test(ip + fp) ? '-' : '') + ip + (d ? '.' + fp.padEnd(d, '0') : '');
const keep = fp.slice(0, d);
const rest = fp.slice(d);
const half = rest[0] >= '5';
const exactHalf = rest === '5' || /^50*$/.test(rest);
const up = neg ? (half && !exactHalf) : half;
let digits = (ip + keep).split('').map(Number);
if (up) { let i = digits.length - 1; for (; i >= 0; i--) { if (digits[i] === 9) digits[i] = 0; else { digits[i]++; break; } } if (i < 0) digits.unshift(1); }
const all = digits.join('');
const intLen = all.length - d;
const out = d ? all.slice(0, intLen) + '.' + all.slice(intLen) : all;
const clean = out.replace(/^0+(?=\d)/, '');
return (neg && /[1-9]/.test(clean) ? '-' : '') + clean;
}
const tcache = new Map();
function parseTemplate(src) {
if (tcache.has(src)) return tcache.get(src);
const spans = splitTemplate(src).map(x => (typeof x === 'string' ? x : { f: parse(x.src) }));
tcache.set(src, spans);
return spans;
}
function splitTemplate(src) {
if (typeof src !== 'string' || src.length > FORMAT.formulaSource) fault(`template over ${FORMAT.formulaSource} units`, 'E-RANGE');
const spans = [];
let lit = '';
let i = 0;
while (i < src.length) {
if (src[i] === '\\' && (src.startsWith('{{', i + 1) || src.startsWith('}}', i + 1))) { lit += src.slice(i + 1, i + 3); i += 3; continue; }
if (!src.startsWith('{{', i)) { lit += src[i++]; continue; }
if (lit) { spans.push(lit); lit = ''; }
let j = i + 2; let q = null; let d = 0;
for (; j < src.length; j++) {
const c = src[j];
if (q) { if (c === '\\') j++; else if (c === q) q = null; continue; }
if (c === '"' || c === "'") q = c;
else if ('([{'.includes(c)) d++;
else if (')]}'.includes(c) && !(c === '}' && d === 0)) d--;
else if (c === '}' && d === 0 && src[j + 1] === '}') break;
}
if (j >= src.length) fault('unclosed {{ in a template');
spans.push({ src: src.slice(i + 2, j) });
i = j + 2;
}
if (lit) spans.push(lit);
return spans;
}
function renderTemplate(src, scope, budget) {
return parseTemplate(src).map(s => {
if (typeof s === 'string') return s;
const v = evaluate(s.f, scope, budget);
if (typeof v === 'string') return v;
if (typeof v === 'number') return printNumber(v);
if (typeof v === 'boolean') return String(v);
fault(`a template span cannot print ${typeOf(v)}`);
return '';
}).join('');
}
function oneName(src) {
if (typeof src !== 'string') return null;
let tree;
try { tree = parse(src); } catch { return null; }
return tree.k === 'name' && !tree.hsvg ? tree.v : null;
}
const quoteText = (s) => JSON.stringify(String(s));
function slotFormula(decl, src) { return src; }

exp.FormulaError = FormulaError; exp.FUNCTIONS = FUNCTIONS; exp.BUILTIN_ROOT = BUILTIN_ROOT; exp.deepEqual = deepEqual; exp.quoteText = quoteText;
};
defs[9] = function (exp) { 'use strict'; // engine/v2/src/limits.mjs
exp.raisedLimits = raisedLimits; exp.activeLimits = activeLimits; exp.refusedLimits = refusedLimits; exp.refusalMessage = refusalMessage;
const FORMAT = Object.freeze({
soundBytesEach: 200000,
soundBytesAll: 2000000,
soundMsEach: 30000,
imageBytesEach: 8388608,
fontBytesEach: 524288,
fontBytesAll: 1048576,
videoBytesEach: 67108864,
dataBytesEach: 8388608,
iconSetBytesEach: 1048576,
linePoints: 512,
dataTableRows: 1024,
listItems: 1024,
elementsPerDrawing: 30000,
charactersPerDrawing: 4000000,
expandedElements: 100000,
useNesting: 8,
filterPrimitives: 32,
filterOrMaskApplications: 64,
styleUnits: 65536,
dataUriDepth: 4,
mountedElements: 200000,
liveBlockUses: 2048,
liveRepeatedUses: 256,
particleCopiesPerBlock: 256,
mountDepth: 16,
imagePixelsEach: 16777216,
imagePixelsAll: 67108864,
filterSurface: 4,
savedBytes: 1048576,
sessionBytes: 4194304,
effectsPerBlock: 16,
liveTimers: 1024,
eventsPerTransaction: 100,
settleRounds: 1000,
actionsPerTransaction: 4096,
deliveriesPerTransaction: 100,
markerCrossingsPerMs: 100,
formulaStepsPerTransaction: 1000000,
deadlinesPerMs: 1000,
formulaSource: 4096,
formulaTokens: 1024,
formulaDepth: 32,
formulaSteps: 65536,
formulaArrayItems: 1024,
formulaResultUnits: 65536,
dataDepth: 16,
computedPerBlock: 256,
attachActionsPerBlock: 256,
visitStack: 16,
choiceLinksPerScene: 16,
chapterScenes: 64,
clipTracks: 1024,
trackKeys: 4096,
markers: 256,
particlesPerEffect: 64,
physicsBodies: 32,
physicsContacts: 32,
audioSynths: 64,
soundCopies: 4,
oneShotSounds: 16,
seats: 16,
seatQuestions: 64,
quickReplies: 6,
intents: 64,
intentExamples: 16,
intentAnswers: 8,
personaChars: 1200,
characterView: 16,
answerChars: 500,
answerOptions: 32,
aiPerMinute: 20,
aiTimeoutMs: 30000,
gameMoves: 4096,
shellSlots: 16,
formEntries: 64,
tableColumns: 32,
pageHooks: 64,
picksLibraries: 16,
picksItemsPerLibrary: 256,
rightsPerKit: 32,
layoutsPerBlock: 12,
capabilityBundleBytes: 10000,
coreBundleBytes: 120000,
videoBytesAll: 268435456,
richTextRuns: 64,
flowParts: 16,
fieldStyles: 16,
themeTextStyles: 32,
colorFontPaletteRoles: 16,
moduleCallMs: 1000,
askWith: 16,
legalEntries: 256,
seatValues: 64,
turnValues: 16,
legalTriggers: 16,
});
const UP_TO = Object.freeze({
soundBytesEach: 16777216,
soundBytesAll: 67108864,
soundMsEach: 1800000,
imageBytesEach: 33554432,
fontBytesEach: 4194304,
fontBytesAll: 16777216,
videoBytesEach: 1073741824,
dataBytesEach: 33554432,
iconSetBytesEach: 8388608,
linePoints: 1024,
elementsPerDrawing: 100000,
charactersPerDrawing: 16000000,
expandedElements: 400000,
filterOrMaskApplications: 256,
styleUnits: 262144,
mountedElements: 1000000,
liveBlockUses: 16384,
liveRepeatedUses: 4096,
particleCopiesPerBlock: 4096,
imagePixelsEach: 67108864,
imagePixelsAll: 268435456,
filterSurface: 16,
savedBytes: 16777216,
sessionBytes: 67108864,
effectsPerBlock: 64,
computedPerBlock: 1024,
attachActionsPerBlock: 1024,
choiceLinksPerScene: 64,
chapterScenes: 1024,
clipTracks: 8192,
trackKeys: 65536,
markers: 4096,
particlesPerEffect: 512,
physicsBodies: 256,
physicsContacts: 256,
audioSynths: 256,
soundCopies: 16,
oneShotSounds: 64,
seats: 64,
seatQuestions: 256,
quickReplies: 12,
intents: 512,
intentExamples: 64,
intentAnswers: 32,
personaChars: 4000,
characterView: 64,
gameMoves: 65536,
shellSlots: 64,
formEntries: 256,
tableColumns: 128,
pageHooks: 256,
rightsPerKit: 128,
layoutsPerBlock: 48,
seatValues: 256,
turnValues: 64,
legalTriggers: 64,
});
function raisedLimits(docs) {
const out = {};
for (const d of docs) for (const [id, v] of Object.entries(d?.limits || {})) {
if (!(id in UP_TO) || typeof v !== 'number' || v <= FORMAT[id] || v > UP_TO[id]) continue;
out[id] = Math.max(out[id] ?? 0, v);
}
return out;
}
function activeLimits(raised = {}) { return Object.freeze({ ...FORMAT, ...raised }); }
function refusedLimits(raised, hostProfile) {
const allows = hostProfile?.limits || {};
return Object.entries(raised).filter(([id, v]) => (allows[id] ?? FORMAT[id]) < v).map(([id, v]) => ({ id, needs: v, allows: allows[id] ?? FORMAT[id] }));
}
function refusalMessage(refused) {
return refused.map(r => `${r.id} needs ${r.needs}, the host allows ${r.allows}`).join('; ');
}

exp.FORMAT = FORMAT; exp.UP_TO = UP_TO;
};
defs[10] = function (exp) { 'use strict'; // engine/v2/src/storage.mjs

const { checkValue } = req(6);
const { storageGrant, restoredRecord } = req(11);
const SCOPES = ['session', 'saved'];
const clone = (v) => (v === undefined ? undefined : structuredClone(v));
const PARTITION = /^[A-Za-z0-9._-]{1,128}$/;
class Stored {
constructor(doc, host = null) {
this.doc = doc;
this.notices = new Set();
this.stores = {};
this.data = {};
this.written = {};
const granted = storageGrant(doc, host);
const partition = host?.partition ?? 'device';
if (!PARTITION.test(partition)) throw Object.assign(new Error(`partition ${partition} is not 1 to 128 of A-Z a-z 0-9 . _ -`), { code: 'E-RANGE' });
const page = String(host?.page ?? '').replace(/[?#].*$/, '').replace(/\/$/, '');
for (const scope of SCOPES) {
const store = host?.[scope];
if (!store || !granted.includes(scope)) continue;
this.stores[scope] = { store, key: `hsvg/2.0|${page}|${doc.id}|${partition}|${scope}` };
let rec = null; let t = null;
try { t = store.get(this.stores[scope].key); rec = t ? JSON.parse(t) : null; } catch { rec = null; this.notices.add('save:invalid'); }
rec = restoredRecord(t, rec, scope, host, this.notices);
if (rec && (typeof rec !== 'object' || rec.stamp !== (doc.saveStamp ?? ''))) { rec = null; this.notices.add('save:invalid'); }
this.data[scope] = { values: { ...(rec?.values || {}) }, knobs: { ...(rec?.knobs || {}) }, graph: rec?.graph ?? null };
this.written[scope] = rec ? JSON.stringify({ values: rec.values || {}, knobs: rec.knobs || {}, graph: rec.graph ?? null }) : null;
}
this.now = host?.now || (() => Date.now());
}
usable(scope) { return !!this.stores[scope]; }
value(address, name, decl) {
const scope = decl.lifetime;
if (!SCOPES.includes(scope)) return clone(decl.initial);
if (!this.usable(scope)) { this.notices.add('save:unavailable'); return clone(decl.initial); }
const key = `${address}#${name}`;
const map = this.data[scope].values;
if (!(key in map)) return clone(decl.initial);
if (checkValue(decl, map[key])) { delete map[key]; this.notices.add('save:invalid'); return clone(decl.initial); }
return clone(map[key]);
}
knob(name, decl) {
const scope = decl.lifetime;
if (!SCOPES.includes(scope)) return clone(decl.initial);
if (!this.usable(scope)) { this.notices.add('save:unavailable'); return clone(decl.initial); }
const map = this.data[scope].knobs;
if (!(name in map)) return clone(decl.initial);
if (checkValue(decl, map[name])) { delete map[name]; this.notices.add('save:invalid'); return clone(decl.initial); }
return clone(map[name]);
}
graph(lifetime) {
if (!SCOPES.includes(lifetime)) return null;
if (!this.usable(lifetime)) { this.notices.add('save:unavailable'); return null; }
return clone(this.data[lifetime].graph);
}
takeNotices() { const n = [...this.notices]; this.notices.clear(); return n; }
persist(engine, graph = null, graphLifetime = null) {
for (const scope of Object.keys(this.stores)) {
const d = this.data[scope];
for (const [address, b] of Object.entries(engine.state.blocks)) {
const doc = engine.def(address);
for (const [k, decl] of Object.entries(doc?.values || {})) if (decl.lifetime === scope) d.values[`${address}#${k}`] = clone(b.values[k]);
}
const exp = engine.exp.doc;
for (const [k, decl] of Object.entries(exp.inputs || {})) if (decl.kind === 'knob' && decl.lifetime === scope) d.knobs[k] = clone(engine.state.blocks.experience.inputs[k]);
if (graphLifetime === scope && graph) d.graph = clone(graph);
const body = JSON.stringify({ values: d.values, knobs: d.knobs, graph: d.graph });
if (body === this.written[scope]) continue;
try {
this.stores[scope].store.set(this.stores[scope].key, JSON.stringify({ stamp: exp.saveStamp ?? '', writtenAt: this.now(), values: d.values, knobs: d.knobs, graph: d.graph }));
this.written[scope] = body;
} catch {
delete this.stores[scope];
this.notices.add('save:unavailable');
}
}
}
reset(settings) {
for (const scope of Object.keys(this.data)) {
this.data[scope].values = {};
this.data[scope].graph = null;
if (settings) this.data[scope].knobs = {};
}
}
clear() {
for (const [scope, s] of Object.entries(this.stores)) {
try { s.store.remove(s.key); } catch {   }
this.data[scope] = { values: {}, knobs: {}, graph: null };
this.written[scope] = null;
}
}
}

exp.Stored = Stored;
};
defs[11] = function (exp) { 'use strict'; // engine/v2/src/limits-runtime.mjs
exp.imageSize = imageSize; exp.imagePixels = imagePixels; exp.storageGrant = storageGrant; exp.restoredRecord = restoredRecord; exp.installLimits = installLimits; exp.jsonUnits = jsonUnits; exp.bboxOf = bboxOf; exp.filterSurface = filterSurface; exp.watchArt = watchArt;
const { admitHost, budgetResults, expired } = req(12);
const { parseTransform } = req(13);
let EngineFault = class extends Error { constructor(code, m, a) { super(`${code} ${a || ''}: ${m}`); this.code = code; this.address = a; } };
const fault = (code, msg, addr) => { throw new EngineFault(code, msg, addr); };
const utf8 = (s) => new TextEncoder().encode(s).length;
const ELEMENT = /<[A-Za-z]/g;
const IMAGE = /<image\b[^>]*?\b(?:xlink:)?href\s*=\s*"([^"]*)"/g;
function imageSize(b) {
if (!b || b.length < 24) return null;
const s = (i, n) => String.fromCharCode(...b.slice(i, i + n));
const be32 = (i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
if (b[0] === 0x89 && s(1, 3) === 'PNG') return [be32(16), be32(20)];
if (s(0, 3) === 'GIF') return [b[6] | (b[7] << 8), b[8] | (b[9] << 8)];
if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') {
const kind = s(12, 4);
if (kind === 'VP8X') return [1 + (b[24] | (b[25] << 8) | (b[26] << 16)), 1 + (b[27] | (b[28] << 8) | (b[29] << 16))];
if (kind === 'VP8L') return [1 + (((b[22] & 0x3f) << 8) | b[21]), 1 + (((b[24] & 0xf) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6))];
if (kind === 'VP8 ') return [(b[26] | (b[27] << 8)) & 0x3fff, (b[28] | (b[29] << 8)) & 0x3fff];
return null;
}
if (b[0] === 0xff && b[1] === 0xd8) {
for (let i = 2; i + 9 < b.length;) {
if (b[i] !== 0xff) { i++; continue; }
const m = b[i + 1];
if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [(b[i + 7] << 8) | b[i + 8], (b[i + 5] << 8) | b[i + 6]];
i += 2 + ((b[i + 2] << 8) | b[i + 3]);
}
}
return null;
}
const fromBase64 = (s) => {
if (typeof atob === 'function') { const t = atob(s); const out = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) out[i] = t.charCodeAt(i); return out; }
return new Uint8Array(Buffer.from(s, 'base64'));
};
function imagePixels(text, imageBytes = null) {
const out = [];
for (const [, href] of text.matchAll(IMAGE)) {
let bytes = null;
const m = /^data:image\/[a-z+.-]+;base64,([A-Za-z0-9+/=\s]*)$/i.exec(href.trim());
if (m) { try { bytes = fromBase64(m[1].replace(/\s+/g, '').slice(0, 87384)); } catch { bytes = null; } } else if (imageBytes && !href.startsWith('#')) bytes = imageBytes(href);
const size = imageSize(bytes);
if (size) out.push(size[0] * size[1]);
}
return out;
}
function artOf(engine, kind, def) {
const cache = (engine.limitArt ??= new Map());
const key = `${kind}:${def}`;
if (cache.has(key)) return cache.get(key);
const owner = kind === 'scene' ? engine.exp.scenes?.[def] : kind === 'shell' ? engine.exp.shell : kind === 'component' ? engine.defs?.[def] : null;
let elements = 0; let pixels = [];
for (const f of Object.values(owner?.drawings || {})) {
const text = f?.text || '';
elements = Math.max(elements, (text.match(ELEMENT) || []).length);
const px = imagePixels(text, engine.opts.imageBytes);
if (px.reduce((a, b) => a + b, 0) > pixels.reduce((a, b) => a + b, 0)) pixels = px;
}
const art = { elements, pixels, pixelTotal: pixels.reduce((a, b) => a + b, 0) };
cache.set(key, art);
return art;
}
function storageGrant(doc, host) { return host?.grants ?? []; }
function restoredRecord(text, rec, scope, host, notices) {
if (!rec || !text) return rec;
const limit = scope === 'saved' ? host?.limits?.savedBytes : host?.limits?.sessionBytes;
if (limit && utf8(text) > limit) { notices.add('save:invalid'); return null; }
if (expired(rec.writtenAt, host?.profile, (host?.now || Date.now)())) return null;
return rec;
}
function storedTexts(engine) {
const st = engine.stored;
const out = {};
if (!st) return out;
const exp = engine.exp.doc;
const graph = engine.graphMemory?.() ?? null;
const lifetime = exp.story?.lifetime;
for (const scope of Object.keys(st.stores || {})) {
const d = st.data[scope];
const values = { ...d.values };
for (const [address, b] of Object.entries(engine.state.blocks)) {
const doc = engine.def(address);
for (const [k, decl] of Object.entries(doc?.values || {})) if (decl.lifetime === scope) values[`${address}#${k}`] = b.values[k];
}
const knobs = { ...d.knobs };
for (const [k, decl] of Object.entries(exp.inputs || {})) if (decl.kind === 'knob' && decl.lifetime === scope) knobs[k] = engine.state.blocks.experience.inputs[k];
out[scope] = JSON.stringify({ stamp: exp.saveStamp ?? '', writtenAt: st.now(), values, knobs, graph: lifetime === scope && graph ? graph : d.graph });
}
return out;
}
function installLimits(engine, Fault) {
if (Fault) EngineFault = Fault;
const L = engine.limits;
let host;
try { host = admitHost(engine.exp.doc, engine.opts.host ?? null, { options: engine.opts.options || {} }); } catch (e) {
if (e instanceof EngineFault || !e.code) throw e;
throw new EngineFault(e.code, e.message.replace(/^\S+ host: /, ''), 'host');
}
engine.host = host;
engine.grants = host.grants;
engine.options = host.options;
const rules = (host.profile?.rules || []).map(rule => ({ rule, from: 'host' }));
engine.hostRules = budgetResults(rules, host.profile, engine.opts.measures || {});
if (engine.opts.storage) engine.opts = { ...engine.opts, storage: { ...engine.opts.storage, grants: host.grants.storage || [], profile: host.profile, limits: L } };
const blocks = () => engine.state.blocks;
let tally = null;
const repParent = (a, b) => (b.kind === 'component' && b.parent && /^\/[^/]+\[[^/]*\]$/.test(a.slice(b.parent.length)) ? b.parent : null);
const add = (t, a, b, sign) => {
if (b.kind === 'experience' || b.off) return;
const art = artOf(engine, b.kind, b.def);
t.elements += sign * art.elements; t.pixels += sign * art.pixelTotal;
if (b.kind !== 'component') return;
t.live += sign;
const p = repParent(a, b);
if (p) t.repeated.set(p, (t.repeated.get(p) || 0) + sign);
};
const counts = () => {
const all = blocks();
if (tally?.blocks === all) return tally;
tally = { blocks: all, live: 0, repeated: new Map(), elements: 0, pixels: 0 };
for (const [a, b] of Object.entries(all)) add(tally, a, b, 1);
return tally;
};
const unmount = engine.unmount.bind(engine);
engine.unmount = (address) => {
const t = counts(); const all = blocks();
const gone = unmount(address);
if (t.blocks === all) for (const [a, b] of gone) add(t, a, b, -1);
return gone;
};
const offList = engine.offList.bind(engine);
engine.offList = (address, back = false) => {
const t = counts(), b = blocks()[address];
if (back) { offList(address, back); if (t.blocks === blocks() && b) add(t, address, b, 1); return; }
if (t.blocks === blocks() && b && !b.off) add(t, address, b, -1);
offList(address);
};
const build = engine.build.bind(engine);
engine.build = (address, kind, defId, parent = null, inputs = {}, use = null) => {
const all = blocks();
const t = counts();
if (kind === 'component') {
let depth = 1;
for (let p = parent; p && all[p]?.kind === 'component'; p = all[p].parent) depth++;
if (depth > L.mountDepth) fault('E-MOUNT-LIMIT', `a mount depth over ${L.mountDepth} (a use inside a use)`, address);
const repeats = parent && repParent(address, { kind, parent });
if (t.live + 1 > L.liveBlockUses) fault('E-MOUNT-LIMIT', `more than ${L.liveBlockUses} live block uses`, address);
if (repeats && (t.repeated.get(parent) || 0) + 1 > L.liveRepeatedUses) fault('E-REPEAT-CAPACITY', `more than ${L.liveRepeatedUses} live repeated uses in ${parent}`, address);
}
const art = artOf(engine, kind, defId);
for (const px of art.pixels) if (px > L.imagePixelsEach) fault('E-MOUNT-LIMIT', `an image of ${px} decoded pixels, over ${L.imagePixelsEach}`, address);
if (art.elements || art.pixelTotal) {
const old = all[address] && all[address].kind !== 'experience' ? artOf(engine, all[address].kind, all[address].def) : { elements: 0, pixelTotal: 0 };
const elements = t.elements - old.elements + art.elements; const pixels = t.pixels - old.pixelTotal + art.pixelTotal;
if (elements > L.mountedElements) fault('E-MOUNT-LIMIT', `${elements} SVG elements across mounted drawings, over ${L.mountedElements}`, address);
if (pixels > L.imagePixelsAll) fault('E-MOUNT-LIMIT', `${pixels} decoded image pixels mounted, over ${L.imagePixelsAll}`, address);
}
if (all[address]) tally = null;
else { const b = { kind, def: defId, parent }; const tt = counts(); add(tt, address, b, 1); }
try { return build(address, kind, defId, parent, inputs, use); } catch (e) { tally = null; throw e; }
};
const transaction = engine.transaction.bind(engine);
engine.transaction = (source, fn) => transaction(source, () => {
fn();
engine.drain();
let timers = 0;
for (const t of engine.state.timers) if (t.mid !== undefined || t.link !== undefined) timers++;
if (timers > L.liveTimers) fault('E-EVENT-LOOP', `more than ${L.liveTimers} live timers and timed links`);
if (engine.state.deliveries.length > L.deliveriesPerTransaction) fault('E-EVENT-LOOP', `more than ${L.deliveriesPerTransaction} deliveries in one transaction`);
for (const [scope, text] of Object.entries(storedTexts(engine))) {
const limit = scope === 'saved' ? L.savedBytes : L.sessionBytes;
const n = utf8(text);
if (n > limit) fault('E-MOUNT-LIMIT', `${scope} values would take ${n} bytes, over ${scope}Bytes (${limit})`);
}
});
let dueAt = null; let dueCount = 0; const crossings = new Map();
const fire = engine.fire.bind(engine);
engine.fire = (t) => {
const at = Math.floor(t.due);
if (at !== dueAt) { dueAt = at; dueCount = 0; crossings.clear(); }
if (++dueCount > L.deadlinesPerMs) fault('E-EVENT-LOOP', `more than ${L.deadlinesPerMs} deadlines at ${at} ms`, t.owner);
if (t.marker) {
const k = `${t.owner}|${t.clip}`;
const n = (crossings.get(k) || 0) + 1;
crossings.set(k, n);
if (n > L.markerCrossingsPerMs) fault('E-EVENT-LOOP', `more than ${L.markerCrossingsPerMs} crossings of clip ${t.clip}'s markers at ${at} ms`, t.owner);
}
return fire(t);
};
const sized = (address, v) => { const n = jsonUnits(v, L.formulaResultUnits); if (n > L.formulaResultUnits) fault('E-RANGE', `a formula result of more than ${L.formulaResultUnits} UTF-16 units`, address); return v; };
const evalOne = engine.eval.bind(engine);
engine.eval = (address, f, extra, deps) => (typeof f === 'string' ? sized(address, evalOne(address, f, extra, deps)) : f);
const template = engine.template.bind(engine);
engine.template = (address, ...a) => sized(address, template(address, ...a));
}
function jsonUnits(v, max) {
if (typeof v === 'string') return v.length;
if (v === null || typeof v !== 'object') return 0;
let n = 0;
const stack = [v];
while (stack.length && n <= max) {
const x = stack.pop();
if (x === null || typeof x !== 'object') { n += x === undefined ? 4 : JSON.stringify(x).length; continue; }
if (Array.isArray(x)) {
n += 1 + Math.max(0, x.length - 1) + 1;
for (let i = x.length - 1; i >= 0 && n <= max; i--) stack.push(x[i] === undefined ? null : x[i]);
continue;
}
const keys = Object.keys(x).filter(k => x[k] !== undefined);
n += 1 + Math.max(0, keys.length - 1) + 1;
for (let i = keys.length - 1; i >= 0 && n <= max; i--) { n += JSON.stringify(keys[i]).length + 1; stack.push(x[keys[i]]); }
}
return n > max ? Math.max(n, max + 1) : n;
}
const SKIP = new Set(['defs', 'mask', 'clipPath', 'symbol', 'pattern', 'filter', 'marker', 'linearGradient', 'radialGradient', 'title', 'desc', 'metadata', 'style']);
const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const frac = (v, d) => (v === undefined ? d : String(v).trim().endsWith('%') ? parseFloat(v) / 100 : num(v, d));
const viewBox = (n) => { const v = String(n.attrs.viewBox || '').trim().split(/[\s,]+/).map(Number); return v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0 ? v : null; };
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const union = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
const boxOf = (pts) => (pts.length ? [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))] : null);
const through = (m, b) => (b ? boxOf([apply(m, b[0], b[1]), apply(m, b[2], b[1]), apply(m, b[0], b[3]), apply(m, b[2], b[3])]) : null);
function pathPoints(d) {
const toks = String(d || '').match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) || [];
const pts = []; let x = 0; let y = 0; let sx = 0; let sy = 0; let cmd = null; let i = 0;
const n = () => Number(toks[i++]);
const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
while (i < toks.length) {
if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
if (!cmd) break;
const lc = cmd.toLowerCase(); const rel = cmd !== cmd.toUpperCase();
if (lc === 'z') { x = sx; y = sy; cmd = null; continue; }
if (i + ARGS[lc] > toks.length) break;
if (lc === 'h') { x = (rel ? x : 0) + n(); pts.push([x, y]); continue; }
if (lc === 'v') { y = (rel ? y : 0) + n(); pts.push([x, y]); continue; }
if (lc === 'a') { const rx = n(); const ry = n(); i += 3; const nx = (rel ? x : 0) + n(); const ny = (rel ? y : 0) + n(); pts.push([x - rx, y - ry], [x + rx, y + ry], [nx, ny]); x = nx; y = ny; continue; }
const k = ARGS[lc] / 2; let ex = x; let ey = y;
for (let j = 0; j < k; j++) { ex = (rel ? x : 0) + n(); ey = (rel ? y : 0) + n(); pts.push([ex, ey]); }
x = ex; y = ey;
if (lc === 'm') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; }
}
return pts;
}
function bboxOf(n, ids, depth = 0) {
if (!n?.name || depth > 16) return null;
try { if (n.dom?.getBBox) { const b = n.dom.getBBox(); if (b.width || b.height) return [b.x, b.y, b.x + b.width, b.y + b.height]; } } catch {   }
const a = n.attrs;
switch (n.name) {
case 'rect': case 'image': return [num(a.x), num(a.y), num(a.x) + num(a.width), num(a.y) + num(a.height)];
case 'circle': return [num(a.cx) - num(a.r), num(a.cy) - num(a.r), num(a.cx) + num(a.r), num(a.cy) + num(a.r)];
case 'ellipse': return [num(a.cx) - num(a.rx), num(a.cy) - num(a.ry), num(a.cx) + num(a.rx), num(a.cy) + num(a.ry)];
case 'line': return boxOf([[num(a.x1), num(a.y1)], [num(a.x2), num(a.y2)]]);
case 'polygon': case 'polyline': { const v = String(a.points || '').trim().split(/[\s,]+/).map(Number); const p = []; for (let k = 0; k + 1 < v.length; k += 2) p.push([v[k], v[k + 1]]); return boxOf(p); }
case 'path': return boxOf(pathPoints(a.d));
case 'use': {
const ref = ids.get(String(a.href || a['xlink:href'] || '').replace(/^#/, ''));
if (!ref) return null;
let b = ref.name === 'symbol' || ref.name === 'svg' ? (num(a.width) && num(a.height) ? [0, 0, num(a.width), num(a.height)] : viewBox(ref) && [0, 0, viewBox(ref)[2], viewBox(ref)[3]]) : through(parseTransform(ref.attrs.transform), bboxOf(ref, ids, depth + 1));
if (!b) return null;
return [b[0] + num(a.x), b[1] + num(a.y), b[2] + num(a.x), b[3] + num(a.y)];
}
case 'g': case 'a': case 'svg': {
if (n.name === 'svg' && depth > 0 && num(a.width) && num(a.height)) return [num(a.x), num(a.y), num(a.x) + num(a.width), num(a.y) + num(a.height)];
if (!n.children.some(c => c.name && !SKIP.has(c.name))) return [0, 0, 0, 0];
let b = null;
for (const c of n.children) if (c.name && !SKIP.has(c.name)) b = union(b, through(parseTransform(c.attrs.transform), bboxOf(c, ids, depth + 1)));
return b;
}
default: return null;
}
}
function filterSurface(root) {
const ids = new Map();
const index = (n) => { if (!n.name) return; if (n.attrs.id) ids.set(n.attrs.id, n); n.children.forEach(index); };
index(root);
const vb = viewBox(root) || [0, 0, num(root.attrs.width, 0), num(root.attrs.height, 0)];
const boxArea = vb[2] * vb[3];
let sum = 0; let filtered = 0; let unmeasured = 0;
const walk = (n, scale, isRoot) => {
if (!n.name) return;
if (n.name === 'defs') { for (const c of n.children) if (c.name === 'mask') walk(c, scale, false); return; }
if (SKIP.has(n.name) && n.name !== 'mask') return;
const m = parseTransform(n.attrs.transform);
let s = scale * Math.abs(m[0] * m[3] - m[1] * m[2]);
if (n.name === 'svg' && !isRoot) {
const v = viewBox(n); const w = num(n.attrs.width, 0); const h = num(n.attrs.height, 0);
if (v && w && h) { const k = n.attrs.preserveAspectRatio === 'none' ? (w * h) / (v[2] * v[3]) : Math.min(w / v[2], h / v[3]) ** 2; s *= k; }
}
const ref = /url\(\s*#([^)\s]+)\s*\)/.exec(n.attrs.filter || '');
const f = ref && ids.get(ref[1]);
if (f) {
filtered++;
const fa = f.attrs;
if (fa.filterUnits === 'userSpaceOnUse') sum += s * frac(fa.width, 1.2) * (String(fa.width ?? '').endsWith('%') ? vb[2] : 1) * frac(fa.height, 1.2) * (String(fa.height ?? '').endsWith('%') ? vb[3] : 1);
else {
const b = bboxOf(n, ids);
if (!b) unmeasured++;
else sum += s * (b[2] - b[0]) * (b[3] - b[1]) * frac(fa.width, 1.2) * frac(fa.height, 1.2);
}
}
for (const c of n.children) walk(c, s, false);
};
walk(root, 1, true);
return { ratio: boxArea > 0 ? sum / boxArea : 0, filtered, unmeasured };
}
const countElements = (n) => (n?.name ? 1 + n.children.reduce((a, c) => a + countElements(c), 0) : 0);
function watchArt(drawing) {
const L = drawing.engine.limits;
const measure = (address) => {
const root = drawing.root;
if (!root) return;
const elements = countElements(root);
if (elements > L.mountedElements) drawing.faults.push({ code: 'E-MOUNT-LIMIT', address, message: `${elements} SVG elements across mounted drawings, over ${L.mountedElements}` });
const fs = filterSurface(root);
drawing.filterSurface = fs;
if (fs.ratio > L.filterSurface) drawing.faults.push({ code: 'E-MOUNT-LIMIT', address, message: `a filter surface of ${fs.ratio.toFixed(2)} times the player box area, over ${L.filterSurface}` });
};
for (const name of ['mountScene', 'mountShell', 'mountStage']) {
const orig = drawing[name].bind(drawing);
drawing[name] = (...args) => { const r = orig(...args); measure(args[0]); return r; };
}
}


};
defs[12] = function (exp) { 'use strict'; // engine/v2/src/host-profile.mjs
exp.profileProblems = profileProblems; exp.effectiveGrants = effectiveGrants; exp.steeringCeiling = steeringCeiling; exp.readableFloor = readableFloor; exp.hostBudget = hostBudget; exp.budgetResults = budgetResults; exp.packageMeasures = packageMeasures; exp.hostOptions = hostOptions; exp.expired = expired; exp.admitHost = admitHost; exp.experienceResources = experienceResources;
const STEERING = ['none', 'ask', 'guided', 'open'];
const READABLE_DEFAULT = 12;
const LIST_KINDS = ['storage', 'network', 'fillers', 'signals', 'pageActions', 'hooks'];
const KINDS = [...LIST_KINDS, 'ai', 'widgets', 'openUrl'];
const WIDGET_LISTS = ['set', 'emit', 'read', 'listen'];
const MEASURES = ['archiveBytes', 'unpackedBytes', 'files', 'fontBytes', 'soundBytes', 'videoBytes', 'lengthMs', 'tableRows', 'repeatItems', 'pathsRewritten', 'suspendChars'];
const DAY_MS = 86400000;
const refuse = (code, message) => { const e = new Error(`${code} host: ${message}`); e.code = code; e.address = 'host'; throw e; };
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
function profileProblems(p) {
const out = [];
const bad = (code, path, message) => out.push({ code, path, message });
if (!isObj(p)) { bad('E-TYPE', '', 'a host profile is an object'); return out; }
if (p.retention !== undefined && !(Number.isInteger(p.retention) && p.retention >= 1)) bad('E-RANGE', 'retention', `retention is an integer of 1 or more, not ${JSON.stringify(p.retention)}`);
if (p.audience !== undefined && !['any', 'children'].includes(p.audience)) bad('E-TYPE', 'audience', `audience is any or children, not ${JSON.stringify(p.audience)}`);
if (p.readable !== undefined && !(typeof p.readable === 'number' && p.readable > 0)) bad('E-TYPE', 'readable', 'readable is a number of CSS pixels above 0');
if (p.options !== undefined && !isObj(p.options)) bad('E-TYPE', 'options', 'options maps an axis id to an option');
if (p.grants !== undefined && !isObj(p.grants)) bad('E-TYPE', 'grants', 'grants has the shape of 10.5');
if (p.capabilities !== undefined && !(Array.isArray(p.capabilities) && p.capabilities.every(c => typeof c === 'string'))) bad('E-TYPE', 'capabilities', 'capabilities is a list of capability names');
if (p.budgets !== undefined) {
const list = Array.isArray(p.budgets) ? p.budgets : isObj(p.budgets) ? Object.entries(p.budgets).map(([measure, maximum]) => ({ measure, maximum })) : null;
if (!list) bad('E-TYPE', 'budgets', 'budgets is a map from measure to number, or a list of {measure, on, maximum}');
else list.forEach((b, i) => {
if (!MEASURES.includes(b?.measure)) bad('E-RULE', `budgets.${b?.measure ?? i}`, `unknown budget measure ${b?.measure}`);
else if (typeof b.maximum !== 'number' || b.maximum < 0) bad('E-TYPE', `budgets.${b.measure}`, 'a budget value is a number of 0 or more');
});
}
if (p.rules !== undefined && !Array.isArray(p.rules)) bad('E-TYPE', 'rules', 'rules is a list (8.1)');
for (const [i, r] of (Array.isArray(p.rules) ? p.rules : []).entries()) {
if (r?.kind === 'budget' && !MEASURES.includes(r.measure)) bad('E-RULE', `rules.${i}`, `rule ${r.id}: unknown budget measure ${r.measure}`);
}
return out;
}
const asks = (kind, v) => (kind === 'openUrl' ? v === true : kind === 'ai' || kind === 'widgets' ? isObj(v) && Object.keys(v).length > 0 : Array.isArray(v) && v.length > 0);
function effectiveGrants(asked = {}, given = {}) {
const grants = {};
const refused = [];
for (const kind of KINDS) {
const a = asked?.[kind];
if (!asks(kind, a)) continue;
const g = given?.[kind];
let eff;
if (LIST_KINDS.includes(kind)) eff = Array.isArray(g) ? a.filter(n => g.includes(n)) : [];
else if (kind === 'openUrl') eff = g === true;
else if (kind === 'ai') {
eff = {};
for (const [src, ceiling] of Object.entries(a)) if (isObj(g) && src in g) eff[src] = STEERING[Math.min(STEERING.indexOf(ceiling), STEERING.indexOf(g[src]))] ?? 'none';
} else {
eff = {};
for (const [w, lists] of Object.entries(a)) {
if (!isObj(g) || !isObj(g[w])) continue;
eff[w] = {};
for (const k of WIDGET_LISTS) if (Array.isArray(lists?.[k])) eff[w][k] = lists[k].filter(n => (g[w][k] || []).includes(n));
}
}
if (!asks(kind, eff)) refused.push(kind);
grants[kind] = eff;
}
const optional = Array.isArray(asked?.optional) ? asked.optional : [];
return { grants, refused, optional };
}
function steeringCeiling(seatSteer = 'none', granted = 'none', audience = 'any') {
const ceiling = STEERING[Math.min(STEERING.indexOf(seatSteer), STEERING.indexOf(granted))] ?? 'none';
return { ceiling, refused: ceiling === 'open' && audience === 'children' };
}
function readableFloor(minTextPx, profile) {
if (minTextPx === 'host') return typeof profile?.readable === 'number' ? profile.readable : READABLE_DEFAULT;
return minTextPx;
}
function hostBudget(profile, measure, on) {
const b = profile?.budgets;
if (Array.isArray(b)) {
const hit = b.find(x => x?.measure === measure && (x.on ?? null) === (on ?? null)) ?? (on == null ? null : b.find(x => x?.measure === measure && x.on == null));
return typeof hit?.maximum === 'number' ? hit.maximum : null;
}
return isObj(b) && typeof b[measure] === 'number' ? b[measure] : null;
}
function budgetResults(rules, profile, measures = {}) {
const out = [];
for (const { rule: r, from } of rules) {
if (r?.kind !== 'budget') continue;
const host = hostBudget(profile, r.measure, r.on);
let maximum = null;
if (r.maximum === 'host') maximum = host;
else if (typeof r.maximum === 'number') maximum = host == null ? r.maximum : Math.min(r.maximum, host);
const m = measures[r.measure];
const measured = typeof m === 'number' ? m : isObj(m) ? (m[r.on ?? ''] ?? null) : null;
const status = maximum == null || measured == null ? 'not-run' : measured <= maximum ? 'pass' : 'fail';
out.push({ id: r.id, from, measure: r.measure, on: r.on ?? null, maximum, measured, status, strength: r.strength || 'must' });
}
return out;
}
function packageMeasures(members, resources = []) {
const unpacked = { '': 0 };
let files = 0;
for (const [p, b] of Object.entries(members)) { files++; unpacked[''] += b.length; unpacked[p] = b.length; }
const sum = (kind) => { let n = 0; const seen = new Set(); for (const r of resources) if (r.kind === kind && members[r.path] && !seen.has(r.path)) { seen.add(r.path); n += members[r.path].length; } return n; };
const fonts = { resources: sum('font') };
for (const r of resources) if (r.kind === 'font' && members[r.path]) fonts[`resource:${r.id}`] = members[r.path].length;
return { unpackedBytes: unpacked, files, soundBytes: sum('sound'), videoBytes: sum('video'), fontBytes: fonts };
}
function hostOptions(axes = [], given = {}, profile = null) {
const options = {};
const ignored = [];
const hostAxes = new Map();
for (const a of axes || []) {
const id = a.id ?? a.axis;
const select = a.select ?? (a.axis === 'language' ? 'host' : null);
if (select === 'host') hostAxes.set(id, a);
}
const choices = (a) => (Array.isArray(a.options) ? a.options : isObj(a.options) ? Object.keys(a.options) : isObj(a.sizes) ? Object.keys(a.sizes) : isObj(a.shapes) ? Object.keys(a.shapes) : Array.isArray(a.tiers) ? a.tiers.map(t => t.tier) : null);
for (const id of new Set([...Object.keys(profile?.options || {}), ...Object.keys(given || {})])) if (!hostAxes.has(id)) ignored.push(id);
for (const [id, a] of hostAxes) {
const pick = given?.[id] ?? profile?.options?.[id] ?? a.default;
if (pick === undefined) continue;
const list = choices(a);
if (list && !list.includes(pick)) refuse('E-AXIS-INPUT', `option ${JSON.stringify(pick)} is not one of axis ${id}'s options (${list.join(', ')})`);
options[id] = pick;
}
return { options, ignored };
}
function expired(writtenAt, profile, now) {
if (!Number.isInteger(profile?.retention) || typeof writtenAt !== 'number') return false;
return now - writtenAt > profile.retention * DAY_MS;
}
function admitHost(doc, profile, { options = {} } = {}) {
if (profile == null) {
const { options: picked, ignored } = hostOptions(doc.axes, options, null);
const { grants, refused } = effectiveGrants(doc.grants || {}, {});
return { profile: null, grants, refused, audience: 'any', readable: READABLE_DEFAULT, retention: null, options: picked, ignoredOptions: ignored };
}
const problems = profileProblems(profile);
if (problems.length) refuse(problems[0].code, `${problems[0].path}: ${problems[0].message}`);
if (Array.isArray(profile.capabilities)) {
const runs = new Set(profile.capabilities);
const missing = (doc.needs || []).map(n => String(n).split('@')[0]).filter(n => !runs.has(n));
if (missing.length) refuse('E-HOST-RUNS', `this host runs ${profile.capabilities.join(', ') || 'no capability'}; the package needs ${missing.join(', ')}`);
}
const { grants, refused, optional } = effectiveGrants(doc.grants || {}, profile.grants || {});
const fatal = refused.filter(k => !optional.includes(k));
if (fatal.length) refuse('E-GRANT', `the host does not give the grants this experience asks for: ${fatal.join(', ')}`);
const { options: picked, ignored } = hostOptions(doc.axes, options, profile);
return {
profile, grants, refused, audience: profile.audience ?? 'any', readable: readableFloor('host', profile),
retention: profile.retention ?? null, options: picked, ignoredOptions: ignored,
};
}
function experienceResources(e) {
const join = (dir, rel) => { const out = []; for (const p of [...(dir ? dir.split('/') : []), ...rel.split('/')]) { if (p === '..') out.pop(); else if (p && p !== '.') out.push(p); } return out.join('/'); };
const docs = [[e.file, e.doc], ...[e.shell, ...Object.values(e.scenes || {}), ...Object.values(e.blocks || {})].filter(Boolean).map(b => [b.file, b.doc])];
const out = [];
for (const [file, doc] of docs) for (const [id, r] of Object.entries(doc?.resources || {})) if (r && typeof r.file === 'string') out.push({ id, kind: r.kind, path: join(String(file || '').split('/').slice(0, -1).join('/'), r.file) });
return out;
}

exp.STEERING = STEERING; exp.READABLE_DEFAULT = READABLE_DEFAULT;
};
defs[13] = function (exp) { 'use strict'; // engine/v2/src/transform.mjs
exp.parseTransform = parseTransform;
const IDENTITY = [1, 0, 0, 1, 0, 0];
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
function parseTransform(s) {
let m = IDENTITY;
if (!s) return m;
const rad = (a) => (a * Math.PI) / 180;
for (const [, fn, args] of String(s).matchAll(/([a-zA-Z]+)\s*\(([^)]*)\)/g)) {
const v = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
let k = IDENTITY;
if (fn === 'translate') k = [1, 0, 0, 1, v[0] || 0, v[1] || 0];
else if (fn === 'scale') k = [v[0], 0, 0, v[1] ?? v[0], 0, 0];
else if (fn === 'rotate') { const c = Math.cos(rad(v[0])); const n = Math.sin(rad(v[0])); k = [c, n, -n, c, 0, 0]; if (v.length === 3) k = mul(mul([1, 0, 0, 1, v[1], v[2]], k), [1, 0, 0, 1, -v[1], -v[2]]); }
else if (fn === 'skewX') k = [1, 0, Math.tan(rad(v[0])), 1, 0, 0];
else if (fn === 'skewY') k = [1, Math.tan(rad(v[0])), 0, 1, 0, 0];
else if (fn === 'matrix') k = v.slice(0, 6);
m = mul(m, k);
}
return m;
}

exp.IDENTITY = IDENTITY; exp.mul = mul;
};
defs[14] = function (exp) { 'use strict'; // engine/v2/src/capabilities.mjs
exp.register = register; exp.unregister = unregister; exp.registered = registered; exp.packageNeeds = packageNeeds; exp.capabilityNames = capabilityNames; exp.timerView = timerView; exp.makeDoor = makeDoor; exp.makePageDoor = makePageDoor; exp.installCapabilities = installCapabilities; exp.needsGap = needsGap;
const { entryKey } = req(15);
const { slotFormula, quoteText } = req(8);
const registry = new Map();
function register(cap) {
if (!cap || typeof cap.id !== 'string') throw new Error('a capability needs an id');
registry.set(cap.id, cap);
return cap;
}
function unregister(id) { return registry.delete(id); }
function registered() { return new Map(registry); }
const OWNED_FIELDS = Object.freeze({});
const OWNED_EFFECT_KINDS = Object.freeze({});
const OWNED_BINDING_KEYS = Object.freeze({ media: 'media', "rich-text": 'rich-text' });
const OWNED_CONTENT_TYPES = Object.freeze({ richText: 'rich-text' });
const HUMAN_ONLY_CALLS = Object.freeze({ "page.invoke": 'page', "snapshot.save": 'snapshot' });
const TEXT_BINDING_KEYS = Object.freeze({ "rich-text": 'rich-text' });
const TEXT_CALL_INPUTS = Object.freeze({ "ai.ask": ['fallback', 'question', 'seat'], "effects.play": ['effect'], "effects.stop": ['effect'], "lines.say": ['line'], "media.pause": ['place'], "media.play": ['place'], "media.seek": ['place'], "page.focus": ['hook'], "page.highlight": ['hook'], "page.invoke": ['hook'], "page.point": ['hook'], "page.scroll": ['hook'], "physics.kick": ['body'], "physics.throw": ['body'], "snapshot.save": ['save'] });
const TEXT_DECL = Object.freeze({ type: 'string' });
function textInputs(a, S) {
const c = copy(a);
const keys = Object.hasOwn(TEXT_CALL_INPUTS, a.call) ? TEXT_CALL_INPUTS[a.call] : [];
if (!keys.length || !c.with || typeof c.with !== 'object') return c;
for (const k of keys) {
const src = c.with[k];
if (typeof src !== 'string') continue;
c.with[k] = slotFormula(TEXT_DECL, src) ?? quoteText(S(TEXT_DECL, src));
}
return c;
}
function packageNeeds(experience) {
const out = [];
const add = (doc) => { for (const n of Array.isArray(doc?.needs) ? doc.needs : []) if (typeof n === 'string' && !out.includes(n)) out.push(n); };
add(experience?.doc);
for (const s of Object.values(experience?.scenes || {})) add(s?.doc);
add(experience?.shell?.doc);
for (const b of Object.values(experience?.blocks || {})) add(b?.doc);
return out;
}
function capabilityNames(needs) {
const out = [];
for (const n of needs) {
if (n.startsWith('font:')) continue;
const name = n.includes('@') ? n.slice(0, n.indexOf('@')) : n;
if (!out.includes(name)) out.push(name);
}
return out;
}
const FROZEN = new WeakMap();
const deepFreeze = (x) => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.freeze(x); for (const v of Object.values(x)) deepFreeze(v); } return x; };
const frozenCopy = (x) => {
if (!x || typeof x !== 'object') return x;
let f = FROZEN.get(x);
if (!f) { f = deepFreeze(structuredClone(x)); FROZEN.set(x, f); }
return f;
};
const copy = (v) => (v === undefined ? undefined : structuredClone(v));
const CORE_BLOCK_KEYS = new Set(['kind', 'def', 'parent', 'values', 'inputs', 'machines', 'uses', 'clips', 'attach', 'born']);
const SCOPES = new WeakMap();
const scopeOf = (engine) => { let t = SCOPES.get(engine); if (!t) { t = Object.freeze({}); SCOPES.set(engine, t); } return t; };
function timerView(t) { return { ...copy(t.data || {}), due: t.due, seq: t.seq, owner: t.owner, cap: t.cap }; }
function makeDoor(engine, id, EngineFault) {
if (CORE_BLOCK_KEYS.has(id)) throw new Error(`a capability cannot be called ${id}`);
const fault = (code, message, address) => { throw new EngineFault(code, message, address); };
const blockOf = (address) => engine.state.blocks[address];
const mine = (t) => t.cap === id;
const inStep = (what) => { if (engine.source === null) throw new Error(`${id}: ${what} outside a step`); };
const door = {
id,
EngineFault,
fault,
get experience() { return frozenCopy(engine.exp.doc); },
scope: scopeOf(engine),
get host() { return frozenCopy(engine.opts.host ?? null); },
get port() { return engine.capabilities?.[id] ?? null; },
get limits() { return engine.limits; },
now: () => engine.state.now,
source: () => engine.source,
ambient: (name) => copy(engine.state.ambient[name]),
block(address) { const b = blockOf(address); return b ? { kind: b.kind, def: b.def, parent: b.parent ?? null, born: b.born } : null; },
addresses: () => Object.keys(engine.state.blocks),
def: (address) => frozenCopy(engine.def(address)),
settings: (address) => frozenCopy(engine.def(address))?.addons?.[id] ?? null,
entryKey: (address, entry) => { const k = entryKey(engine.def(address), entry); return k === '(no id)' ? entryKey(frozenCopy(engine.def(address)), entry) : k; },
drawings(address) {
const b = blockOf(address);
const src = !b ? null : b.kind === 'scene' ? engine.exp.scenes[b.def] : b.kind === 'shell' ? engine.exp.shell : b.kind === 'component' ? engine.defs[b.def] : null;
return Object.fromEntries(Object.entries(src?.drawings || {}).map(([k, d]) => [k, d.text]));
},
eval: (address, formula, extra = engine.eventExtra) => copy(engine.eval(address, formula, extra)),
read: (address, name) => copy(engine.read(address, name)),
wordIds: (address) => Object.keys(engine.words(address) || {}),
event: () => copy(engine.eventExtra?.event),
write(address, name, value) {
inStep('write');
if (!blockOf(address)) fault('E-REF-UNKNOWN', `no block ${address}`, address);
engine.withEvent({ event: { value: copy(value) } }, () => engine.runActions(address, [{ id: `${id}-write`, set: name, value: copy(value) }], `${id} write`));
},
emit(address, name, payload = {}) { inStep('emit'); engine.emit(address, name, copy(payload)); },
own: (address) => blockOf(address)?.[id],
setOwn(address, data) {
inStep('setOwn');
const b = blockOf(address);
if (!b) fault('E-REF-UNKNOWN', `no block ${address}`, address);
if (data === undefined) delete b[id]; else b[id] = data;
},
timers: {
add(owner, due, fields = {}) {
inStep('a timer');
if (typeof due !== 'number' || !Number.isFinite(due)) fault('E-RANGE', `${id}: a timer needs a finite due time`, owner);
engine.state.timers.push({ data: copy(fields), due, seq: engine.state.seq++, owner, cap: id });
},
drop(match) { inStep('a timer'); engine.state.timers = engine.state.timers.filter(t => !(mine(t) && match(timerView(t)))); },
list: () => engine.state.timers.filter(mine).map(timerView),
},
deliver(d) {
inStep('deliver');
if (d?.kind !== id) fault('E-NEEDS-MISSING', `${id} may deliver only kind ${id}`, d?.address);
engine.state.deliveries.push(copy(d));
},
humanOnly: (address, what) => engine.humanOnly(address, what),
transaction(source, fn, move) {
if (engine.source !== null) throw new Error(`${id}: a transaction is already running`);
return engine.moveIn(move ? move[0] : 'door', move ? move.slice(1) : [id, source], () => engine.step(source, fn));
},
fed: () => engine.fed === true,
note: (kind, address, message) => engine.note(kind, address, message),
onCommit: (fn) => engine.on(fn),
expose(name, value) {
if (name in engine) throw new Error(`${id} cannot expose ${name}: the engine has it`);
Object.defineProperty(engine, name, { value, enumerable: false, configurable: false, writable: false });
(engine.exposedNames ??= new Set()).add(name);
},
};
return Object.freeze(door);
}
function makePageDoor(player, id, page) {
const copy2 = (v) => (v === undefined ? undefined : structuredClone(v));
const report = (r, source = 'widget') => {
if (r && r.ok === false) {
if (page.fault) page.fault(r, source === 'widget' ? 'control' : source);
else page.errors?.push(r.fault.message);
}
return r;
};
const repaint = () => page.after?.();
const step = (r, source) => { report(r, source); repaint(); return r; };
const door = {
id,
get experience() { return frozenCopy(player.exp.doc); },
get shell() { return player.exp.shell?.doc ? frozenCopy(player.exp.shell.doc) : null; },
get shellId() { return player.shellId ?? null; },
scene: (sceneId) => (player.exp.scenes?.[sceneId]?.doc ? frozenCopy(player.exp.scenes[sceneId].doc) : null),
scenes: () => Object.keys(player.exp.scenes || {}),
block(address) { const b = player.state.blocks[address]; return b ? { kind: b.kind, def: b.def, parent: b.parent ?? null, born: b.born } : null; },
words: (address) => ({ ...(player.words(address) || {}) }),
template: (address, text) => String(player.template(address, text)),
eval: (address, formula) => copy2(player.eval(address, formula)),
read: (address, name) => copy2(player.read(address, name)),
input: (name) => copy2(player.state.blocks.experience.inputs[name]),
ambient: (name) => copy2(player.state.ambient[name]),
revision: () => player.state.revision,
choices: () => copy2(player.choices?.() ?? []),
exposed: (name) => (player.exposedNames?.has(name) ? player[name] : null),
setInput: (name, value) => step(player.setInput(name, copy2(value), 'widget')),
applySettings: (pairs) => step(player.applySettings(copy2(pairs), 'widget')),
send(address, name, payload = {}) { const r = player.send(address, name, copy2(payload), 'widget'); return step(r); },
fire: (name) => step(player.shellEvent(name)),
closeDialog: (slot) => step(player.closeDialog(slot), 'control'),
pick: (linkId) => step(player.pick(linkId), 'control'),
slot: (slotId) => page.drawing?.slots?.[slotId]?.dom ?? null,
part: (address, local) => page.drawing?.frames?.[address]?.byLocal?.get(local)?.dom ?? null,
colorRoles: () => ({ ...(page.drawing?.theme?.colorRoles || {}) }),
onDeliveries(fn) { return player.on(({ deliveries }) => fn({ deliveries: copy2(deliveries), source: player.source })); },
host: () => page.host ?? null,
report,
repaint,
};
return Object.freeze(door);
}
const HOOKS = ['actions', 'controls', 'access', 'paints', 'calls', 'timer', 'mount', 'entered', 'play', 'stop', 'hold', 'keep', 'clock', 'input', 'seatHook'];
function installCapabilities(engine, EngineFault, modules = null) {
const pool = modules ? new Map(modules.map(m => [m.id, m])) : registry;
const needs = capabilityNames(packageNeeds(engine.exp));
const doors = new Map();
const doorFor = (id) => { if (!needs.includes(id)) return null; if (!doors.has(id)) doors.set(id, makeDoor(engine, id, EngineFault)); return doors.get(id); };
const list = [];
for (const id of needs) {
const cap = pool.get(id);
if (!cap) continue;
const hooks = cap.install?.(doorFor(id)) || {};
const entry = { id, record: cap };
for (const k of HOOKS) if (hooks[k] !== undefined) entry[k] = hooks[k];
list.push(entry);
}
return new Installed(list, doorFor);
}
function ownedMissing(doc, has) {
for (const [field, id] of Object.entries(OWNED_FIELDS)) if (doc?.[field] !== undefined && !has(id)) return { field, id };
for (const id of Object.keys(doc?.addons && typeof doc.addons === 'object' ? doc.addons : {})) if (!id.includes('.') && !has(id)) return { field: `addons.${id}`, id };
for (const bd of Array.isArray(doc?.bindings) ? doc.bindings : []) for (const [key, id] of Object.entries(OWNED_BINDING_KEYS)) if (bd?.[key] !== undefined && !has(id)) return { field: `bindings (${key})`, id };
for (const k of ['inputs', 'values']) for (const [name, d] of Object.entries(doc?.[k] || {})) { const id = OWNED_CONTENT_TYPES[d?.contentType]; if (id && !has(id)) return { field: `${k}.${name} (${d.contentType})`, id }; }
for (const ef of Object.values(doc?.effects || {})) {
const id = OWNED_EFFECT_KINDS[ef?.kind];
if (id && !has(id)) return { field: `effects (kind ${ef.kind})`, id };
}
return null;
}
function needsGap(experience, installed = () => true) {
const top = capabilityNames(Array.isArray(experience?.doc?.needs) ? experience.doc.needs : []);
const own = (doc) => capabilityNames(Array.isArray(doc?.needs) ? doc.needs : []);
const docs = [['experience', experience?.doc, true], ...Object.entries(experience?.scenes || {}).map(([id, s]) => [id, s?.doc, true]),
...(experience?.shell ? [[experience.shell.doc?.id ?? 'shell', experience.shell.doc, true]] : []),
...Object.entries(experience?.blocks || {}).map(([id, b]) => [id, b?.doc, ['scene', 'shell'].includes(b?.doc?.kind)])];
for (const [address, doc, inherits] of docs) {
if (!doc) continue;
const have = new Set([...own(doc), ...(inherits && doc !== experience.doc ? top : [])]);
const gap = ownedMissing(doc, (id) => have.has(id) || !installed(id));
if (gap) return { address, ...gap };
}
return null;
}
class Installed {
constructor(list, doorFor) { this.list = list; this.ids = list.map(c => c.id); this.doorFor = doorFor; }
has(id) { return this.ids.includes(id); }
plugin(id) { return this.doorFor(id); }
attach(ctx) {
const parts = {};
for (const c of this.list) {
if (!c.record.attach) continue;
const door = makePageDoor(ctx.player, c.id, ctx.state);
const part = c.record.attach({ door, container: ctx.container, win: ctx.win, options: ctx.options || {}, player: ctx.player, state: ctx.state });
if (part) parts[c.id] = part;
}
return parts;
}
runner(id, engine, fault) {
const c = this.list.find(x => x.id === id);
const r = c?.record.runner ? c.record.runner(engine, fault) : null;
if (r?.calls && !c.calls) c.calls = r.calls;
return r;
}
drawing(id) { return this.list.find(x => x.id === id)?.record.drawing ?? null; }
missingField(doc) { return ownedMissing(doc, (id) => this.has(id)); }
missingContentType(doc) {
for (const k of ['inputs', 'values']) for (const [name, d] of Object.entries(doc?.[k] || {})) { const id = OWNED_CONTENT_TYPES[d?.contentType]; if (id && !this.has(id)) return { field: `${k}.${name} (${d.contentType})`, id }; }
return null;
}
inputHook(kind, ...args) { for (const c of this.list) { const v = c.input?.[kind]?.(...args); if (v !== undefined && v !== null) return v; } return kind === 'check' ? null : undefined; }
phase(name, address, doc) { for (const c of this.list) c[name]?.(address, frozenCopy(doc)); }
action(address, a, E, S = (decl, f) => E(f)) {
if (typeof a.call === 'string') {
const dot = a.call.lastIndexOf('.');
const c = dot > 0 ? this.list.find(x => x.calls && x.id === a.call.slice(0, dot)) : null;
if (c) {
const verb = a.call.slice(dot + 1);
const fn = Object.hasOwn(c.calls, verb) ? c.calls[verb] : c.calls['*'];
if (Object.hasOwn(HUMAN_ONLY_CALLS, a.call)) this.doorFor(c.id).humanOnly(address, `call ${a.call}`);
if (!fn) this.doorFor(c.id).fault('E-ADDON', `call ${a.call}: ${c.id} has no call ${verb}; it has ${Object.keys(c.calls).join(', ') || 'none'}`, address);
fn(address, textInputs(a, S), E, S); return true;
}
}
for (const c of this.list) for (const [key, fn] of Object.entries(c.actions || {})) if (key in a) { fn(address, copy(a), E); return true; }
return false;
}
control(address, id, c, arg) {
for (const cap of this.list) { const fn = cap.controls?.[c.kind]; if (fn) { fn(address, id, copy(c), copy(arg)); return true; } }
return false;
}
access(address, id, c) { for (const cap of this.list) { const fn = cap.access?.[c.kind]; if (fn) return fn(address, id, copy(c)); } return null; }
paint(word) { for (const c of this.list) if (c.paints?.[word]) return c.paints[word]; return null; }
timer(t) {
if (t.cap === undefined) return false;
const c = this.list.find(x => x.id === t.cap);
if (c?.timer) c.timer(timerView(t));
return true;
}
play(address, id) { return this.list.some(c => c.play?.(address, id) === true); }
stop(address, id, interrupted) { return this.list.some(c => c.stop?.(address, id, interrupted) === true); }
hold(address, ms) { for (const c of this.list) c.hold?.(address, ms); }
kept(block) {
const out = {};
for (const c of this.list) if (c.keep && block?.[c.id] !== undefined) { const d = c.keep.save(copy(block[c.id])); if (d !== null && d !== undefined) out[c.id] = d; }
return out;
}
restoreKept(block, data) {
if (!block || !data || typeof data !== 'object') return;
for (const c of this.list) if (c.keep && data[c.id] !== undefined) { const o = c.keep.load(copy(data[c.id])); if (o) block[c.id] = o; }
}
clockBegin() { for (const c of this.list) c.clock?.begin?.(); }
clockNext(end, engine) {
let best = null;
for (const c of this.list) { const n = c.clock?.next(end); if (n && (!best || n.due < best.due)) best = n; }
return best && { due: best.due, run: (results) => { engine.state.now = best.due; best.run(results); } };
}
clockEnd(end) { for (const c of this.list) c.clock?.end?.(end); }
}

exp.OWNED_FIELDS = OWNED_FIELDS; exp.OWNED_EFFECT_KINDS = OWNED_EFFECT_KINDS; exp.OWNED_BINDING_KEYS = OWNED_BINDING_KEYS; exp.OWNED_CONTENT_TYPES = OWNED_CONTENT_TYPES; exp.HUMAN_ONLY_CALLS = HUMAN_ONLY_CALLS; exp.TEXT_BINDING_KEYS = TEXT_BINDING_KEYS; exp.TEXT_CALL_INPUTS = TEXT_CALL_INPUTS;
};
defs[15] = function (exp) { 'use strict'; // engine/v2/src/entry-key.mjs
exp.entryKey = entryKey;
const known = new WeakMap();
function walk(node, at, map) {
if (!node || typeof node !== 'object') return;
if (Array.isArray(node)) { node.forEach((x, i) => walk(x, `${at}[${i}]`, map)); return; }
if (at && !map.has(node)) map.set(node, at);
for (const k of Object.keys(node)) walk(node[k], at ? `${at}.${k}` : k, map);
}
function entryKey(owner, entry) {
if (typeof entry?.id === 'string') return entry.id;
if (!owner || typeof owner !== 'object') return '(no id)';
let map = known.get(owner);
if (!map) { map = new Map(); walk(owner, '', map); known.set(owner, map); }
return map.get(entry) ?? '(no id)';
}


};
defs[16] = function (exp) { 'use strict'; // engine/v2/src/tiers.mjs
exp.isTierObject = isTierObject; exp.wordingAt = wordingAt; exp.wordingsDown = wordingsDown; exp.fieldShown = fieldShown; exp.tierEntry = tierEntry; exp.chooseTier = chooseTier; exp.badSteps = badSteps; exp.giveWayRules = giveWayRules; exp.ladderOrder = ladderOrder; exp.runLadder = runLadder;
const { inRange, rangeOf } = req(17);
const TIERS = ['short', 'medium', 'rich'];
const tierRank = (t) => TIERS.indexOf(t);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
function isTierObject(v) {
if (!isObj(v)) return false;
const keys = Object.keys(v);
return keys.length > 0 && keys.every(k => TIERS.includes(k));
}
function wordingAt(v, tier) {
if (!isTierObject(v)) return v;
return v[TIERS[sourceTier(v, tier)]];
}
function sourceTier(v, tier) {
const r = Math.max(0, tierRank(tier));
for (let i = r; i < TIERS.length; i++) if (TIERS[i] in v) return i;
for (let i = r - 1; i >= 0; i--) if (TIERS[i] in v) return i;
return -1;
}
function wordingsDown(v, tier) {
if (!isTierObject(v)) return [v];
const s = sourceTier(v, tier);
const out = [v[TIERS[s]]];
for (let i = s - 1; i >= 0; i--) {
const w = v[TIERS[i]];
if (w === undefined || w === '' || w === out[out.length - 1]) continue;
out.push(w);
}
return out;
}
function fieldShown(decl, tier) {
const own = decl && decl.required !== false ? 'short' : (decl?.tier ?? 'short');
return tierRank(own) <= tierRank(tier);
}
function tierEntry(docs) {
for (const d of docs) for (const a of d?.axes || []) {
if (!isObj(a) || a.axis !== 'content' || a.subject !== undefined) continue;
if (Array.isArray(a.tiers) || a.select === 'input') return a;
}
return null;
}
function chooseTier(entry, { space = null, maps = [], valueOf = () => undefined } = {}) {
if (!entry) return { tier: 'rich', why: 'none' };
const fallback = TIERS.includes(entry.default) ? entry.default : 'rich';
const select = entry.select ?? 'space';
if (select === 'input') {
const v = valueOf(entry.value);
return TIERS.includes(v) ? { tier: v, why: 'input' } : { tier: fallback, why: 'default' };
}
if (select === 'space' && Array.isArray(entry.tiers)) {
if (space) for (const t of entry.tiers) if (t?.shape !== undefined && inRange(rangeOf(t.shape, maps), space)) return { tier: t.tier, why: 'space' };
const last = entry.tiers.find(t => t && t.shape === undefined);
if (last) return { tier: last.tier, why: 'space' };
}
return { tier: fallback, why: 'default' };
}
const STEPS = ['short', 'wrap', 'one-line', 'shrink', 'ellipsis', 'column', 'crop', 'minimum-share', 'mark-only', 'simplify', 'remove'];
const STEPS_BY_KIND = {
fits: ['short', 'wrap', 'one-line', 'shrink', 'ellipsis', 'remove'],
limit: ['short', 'wrap', 'one-line', 'shrink', 'ellipsis', 'remove'],
keep: ['shrink', 'mark-only', 'simplify'],
inside: ['column', 'crop', 'minimum-share', 'shrink'],
relation: ['column', 'crop', 'minimum-share', 'shrink'],
clear: [], 'reading-order': [], intrinsic: [],
};
const FIT_STEPS = [...STEPS_BY_KIND.fits];
const DEFAULT_FIT_STEPS = ['short', 'wrap', 'shrink'];
function badSteps(rule) {
const allowed = STEPS_BY_KIND[rule?.kind];
if (!allowed || !Array.isArray(rule.steps)) return [];
return rule.steps.map((step, index) => ({ step, index })).filter(x => STEPS.includes(x.step) && !allowed.includes(x.step));
}
function giveWayRules(docs) {
const out = [];
for (const d of docs) for (const r of Array.isArray(d?.rules) ? d.rules : []) if (isObj(r) && r.strength === 'give-way' && Array.isArray(r.steps)) out.push(r);
return out;
}
function ladderOrder(rules) {
const p = (r) => (typeof r.priority === 'number' ? r.priority : 0.5);
return rules.map((r, i) => [r, i]).sort((a, b) => p(a[0]) - p(b[0]) || a[1] - b[1]).map(x => x[0]);
}
function runLadder(rules, { holds, apply, related = () => false, maxMoves = 512 } = {}) {
const used = [];
let moves = 0;
const failing = () => rules.filter(r => !holds(r));
if (!failing().length) return { outcome: 'unchanged', used, moves };
for (const r of ladderOrder(rules)) {
for (const step of r.steps) {
for (;;) {
const bad = failing();
if (!bad.length) return { outcome: 'reduced', used, moves };
if (!bad.some(x => x === r || related(r, x))) break;
if (moves >= maxMoves) return { outcome: 'incomplete', used, moves, ranOut: true };
if (!apply(r, step)) break;
moves++;
const last = used[used.length - 1];
if (last && last.rule === r.id && last.step === step) last.times++; else used.push({ rule: r.id, step, times: 1 });
}
}
}
return { outcome: failing().length ? 'incomplete' : 'reduced', used, moves };
}

exp.TIERS = TIERS; exp.tierRank = tierRank; exp.STEPS = STEPS; exp.STEPS_BY_KIND = STEPS_BY_KIND; exp.FIT_STEPS = FIT_STEPS; exp.DEFAULT_FIT_STEPS = DEFAULT_FIT_STEPS;
};
defs[17] = function (exp) { 'use strict'; // engine/v2/src/layout.mjs
exp.activeShape = activeShape; exp.parseSize = parseSize; exp.inRange = inRange; exp.shapeMapsOf = shapeMapsOf; exp.rangeOf = rangeOf; exp.applies = applies; exp.viewBoxAspect = viewBoxAspect; exp.directionOf = directionOf; exp.chooseLayout = chooseLayout; exp.aspectsOf = aspectsOf; exp.axisOptions = axisOptions; exp.inputAxes = inputAxes; exp.inputPicks = inputPicks; exp.picksFor = picksFor; exp.pickedLayout = pickedLayout; exp.trueSizes = trueSizes; exp.nearestSize = nearestSize; exp.resizedBox = resizedBox; exp.sizeValue = sizeValue;
const STANDARD_SHAPES = {
skyscraper: { maxAspect: 0.45 },
tall: { minAspect: 0.45, maxAspect: 0.7 },
portrait: { minAspect: 0.7, maxAspect: 0.9 },
square: { minAspect: 0.9, maxAspect: 1.3 },
landscape: { minAspect: 1.3, maxAspect: 2.5 },
banner: { minAspect: 2.12, maxAspect: 5 },
strip: { minAspect: 5, maxAspect: 10 },
superwide: { minAspect: 10 },
};
function activeShape(space, maps = []) {
for (const m of [...maps, STANDARD_SHAPES]) for (const [id, range] of Object.entries(m || {})) if (inRange(range, space)) return id;
return '';
}
function parseSize(s) {
const m = /^(\d+)x(\d+)$/.exec(String(s ?? ''));
return m ? { width: Number(m[1]), height: Number(m[2]) } : null;
}
function inRange(range, space) {
if (!range || typeof range !== 'object' || !space) return false;
const { width: w, height: h } = space;
if (!(w > 0 && h > 0)) return false;
const v = { Aspect: w / h, Width: w, Height: h, Pixels: w * h };
for (const [k, limit] of Object.entries(range)) {
if (k === 'direction') { if ((space.direction || 'ltr') !== limit) return false; continue; }
const m = /^(min|max)(Aspect|Width|Height|Pixels)$/.exec(k);
if (!m) continue;
if (m[1] === 'min' ? !(v[m[2]] >= limit) : !(v[m[2]] < limit)) return false;
}
return true;
}
function shapeMapsOf(blockDoc, experienceDoc) {
const maps = [];
for (const d of [blockDoc, experienceDoc]) for (const a of d?.axes || []) if (a?.axis === 'shape' && a.shapes) maps.push(a.shapes);
return maps;
}
function rangeOf(shape, maps = []) {
if (shape && typeof shape === 'object') return shape;
for (const m of maps) if (m[shape]) return m[shape];
return STANDARD_SHAPES[shape] || null;
}
function applies(layout, space, maps = []) {
if (!space) return false;
if (layout.size != null) { const s = parseSize(layout.size); return !!s && s.width === Math.round(space.width) && s.height === Math.round(space.height); }
if (layout.shape != null) return inRange(rangeOf(layout.shape, maps), space);
return false;
}
function viewBoxAspect(svgText) {
const m = /<svg\b[^>]*?\sviewBox\s*=\s*["']([^"']+)["']/.exec(String(svgText || ''));
if (!m) return null;
const v = m[1].trim().split(/[\s,]+/).map(Number);
return v.length === 4 && v[2] > 0 && v[3] > 0 ? v[2] / v[3] : null;
}
function directionOf(experienceDoc, language) {
for (const a of experienceDoc?.axes || []) {
if (a?.axis !== 'language' || !a.options || Array.isArray(a.options)) continue;
const o = a.options[language] || a.options[String(language || '').split('-')[0]];
if (o?.direction) return o.direction;
}
return 'ltr';
}
function chooseLayout(layouts, space, { forced = null, input = null, current = null, fits = () => undefined, aspectOf = () => null, maps = [] } = {}) {
const list = (layouts || []).filter(l => l && typeof l.id === 'string');
if (!list.length) return { id: null, why: 'none' };
const has = (id) => list.some(l => l.id === id);
if (forced != null && has(forced)) return { id: forced, why: 'use' };
if (input != null && has(input)) return { id: input, why: 'input' };
if (!space) return { id: list[0].id, why: 'first' };
const ok = (l) => fits(l.id) !== false;
const exact = list.find(l => l.size != null && applies(l, space, maps));
if (exact) return { id: exact.id, why: 'size' };
const applying = list.filter(l => applies(l, space, maps));
const cur = applying.find(l => l.id === current);
if (cur && ok(cur)) return { id: cur.id, why: 'current' };
const first = applying.find(ok);
if (first) return { id: first.id, why: 'order' };
if (applying.length) return { id: applying[0].id, why: 'incomplete' };
const target = Math.log(space.width / space.height);
let best = null; let bestD = Infinity;
for (const l of list) {
const a = aspectOf(l.id);
if (!(a > 0)) continue;
const d = Math.abs(Math.log(a) - target);
if (d < bestD - 1e-12) { best = l; bestD = d; }
}
return { id: (best || list[0]).id, why: 'nearest' };
}
function aspectsOf(block) {
const main = block?.drawings?.main?.text;
return (id) => viewBoxAspect(block?.drawings?.[id]?.text ?? main);
}
function axisOptions(a, block = null) {
if (!a || typeof a !== 'object') return null;
if (Array.isArray(a.options)) return a.options.map(String);
if (a.options && typeof a.options === 'object') return Object.keys(a.options);
if (a.axis === 'shape') { const out = [...Object.keys(a.sizes || {}), ...Object.keys(a.shapes || {})]; return out.length ? out : null; }
if (a.axis === 'content' && Array.isArray(a.tiers)) return a.tiers.map(t => t?.tier).filter(Boolean);
if (a.axis === 'layout' && Array.isArray(block?.layouts)) return block.layouts.map(l => l?.id).filter(Boolean);
if (a.axis === 'theme' && block?.themes && typeof block.themes === 'object') return Object.keys(block.themes);
return null;
}
function inputAxes(doc) {
const out = [];
for (const a of doc?.axes || []) {
if (a?.select !== 'input' || typeof a.value !== 'string' || a.axis === 'look') continue;
out.push({ entry: a, id: a.id ?? a.axis, options: axisOptions(a, doc) });
}
return out;
}
function inputPicks(blocks, read) {
const out = { experience: {}, blocks: {}, bad: [] };
for (const [address, doc] of blocks) {
for (const { entry, id, options } of inputAxes(doc)) {
let v;
try { v = read(address, entry.value); } catch { v = undefined; }
if (v === undefined || v === null) continue;
if (options && !options.includes(v)) { out.bad.push({ address, id, value: v, options }); continue; }
const into = address === 'experience' ? out.experience : (out.blocks[address] ??= {});
into[entry.axis] = v;
}
}
return out;
}
function picksFor(picks, address) {
return { ...(picks?.experience || {}), ...(picks?.blocks?.[address] || {}) };
}
function pickedLayout(layouts, pick, maps = []) {
const list = (layouts || []).filter(l => l && typeof l.id === 'string');
if (pick?.layout != null && list.some(l => l.id === pick.layout)) return pick.layout;
const s = pick?.shape;
if (s == null) return null;
if (parseSize(s)) return list.find(l => l.size === s)?.id ?? null;
const named = list.find(l => l.shape === s);
if (named) return named.id;
const range = rangeOf(s, maps);
return (range && list.find(l => l.shape && typeof l.shape === 'object' && JSON.stringify(l.shape) === JSON.stringify(range))?.id) ?? null;
}
function trueSizes(experienceDoc) {
const shapes = (experienceDoc?.axes || []).filter(a => a?.axis === 'shape' && (a.id ?? 'shape') === 'shape');
const a = shapes[shapes.length - 1];
if (!a || a.shapes || !a.sizes || typeof a.sizes !== 'object') return null;
const out = Object.keys(a.sizes).map(parseSize).filter(Boolean);
return out.length ? out : null;
}
function nearestSize(sizes, win) {
if (!sizes?.length) return null;
let best = sizes[0];
if (win?.width > 0 && win?.height > 0) {
const t = Math.log(win.width / win.height);
let d = Infinity;
for (const s of sizes) { const x = Math.abs(Math.log(s.width / s.height) - t); if (x < d - 1e-12) { d = x; best = s; } }
}
const scale = win?.width > 0 && win?.height > 0 ? Math.min(1, win.width / best.width, win.height / best.height) : 1;
return { width: best.width, height: best.height, scale };
}
const SHARE = { start: 0, middle: 0.5, end: 1 };
function resizedBox(drawn, size, anchor = null) {
const [w, h] = size;
const fx = SHARE[anchor?.[0]] ?? 0.5; const fy = SHARE[anchor?.[1]] ?? 0.5;
return { x: drawn.x + (drawn.width - w) * fx, y: drawn.y + (drawn.height - h) * fy, width: w, height: h };
}
function sizeValue(v) {
const fail = (code, msg) => { const e = new Error(msg); e.code = code; throw e; };
if (!Array.isArray(v) || v.length !== 2 || !v.every(x => typeof x === 'number' && Number.isFinite(x))) fail('E-TYPE', `a size is [width, height], two numbers; got ${JSON.stringify(v)}`);
if (!(v[0] >= 1 && v[1] >= 1)) fail('E-RANGE', `a size is at least 1 each way; got ${JSON.stringify(v)}`);
return v;
}

exp.STANDARD_SHAPES = STANDARD_SHAPES;
};
defs[18] = function (exp) { 'use strict'; // engine/v2/src/ends.mjs
exp.endsOf = endsOf;
function endsOf(story, links = story?.links || [], shellId = null) {
if (Array.isArray(story?.ends)) return story.ends;
if (story?.endless === true) return [];
const ids = Object.keys(story?.scenes || {});
if (shellId && links.some(l => l?.from === shellId)) return [];
return ids.filter(id => !links.some(l => l?.from === id));
}


};
defs[19] = function (exp) { 'use strict'; // engine/v2/src/host.mjs
exp.hostPicture = hostPicture; exp.modulePort = modulePort; exp.hostApi = hostApi;
const { checkValue, checkContent } = req(6);
const { FORMAT } = req(9);
function hostPicture(b, type, limits) {
const no = (m) => refuse('E-HOST-PICTURE', `the picture ${m}`);
if (!(b instanceof Uint8Array)) no('is bytes: give a Uint8Array');
if (b.length > limits.imageBytesEach) no(`is ${b.length} bytes, over imageBytesEach ${limits.imageBytesEach}`);
const at = (i) => b[i] ?? 0; const be = (i) => at(i) * 256 + at(i + 1); const le = (i, n) => { let v = 0; for (let k = n - 1; k >= 0; k--) v = v * 256 + at(i + k); return v; };
const tag = (i, t) => String.fromCharCode(at(i), at(i + 1), at(i + 2), at(i + 3)) === t;
let shows = null; let w = 0; let h = 0;
if (at(0) === 137 && tag(1, 'PNG\r') && tag(12, 'IHDR')) { shows = 'image/png'; w = be(16) * 65536 + be(18); h = be(20) * 65536 + be(22); }
else if (at(0) === 255 && at(1) === 216) {
shows = 'image/jpeg';
for (let i = 2; i + 8 < b.length && at(i) === 255;) {
const m = at(i + 1);
if (m === 255) { i++; continue; }
if (m >= 192 && m <= 207 && m !== 196 && m !== 200 && m !== 204) { h = be(i + 5); w = be(i + 7); break; }
i += m === 1 || (m >= 208 && m <= 216) ? 2 : 2 + be(i + 2);
}
} else if (tag(0, 'RIFF') && tag(8, 'WEBP')) {
shows = 'image/webp';
if (tag(12, 'VP8X')) { w = 1 + le(24, 3); h = 1 + le(27, 3); }
else if (tag(12, 'VP8L')) { w = 1 + (le(21, 2) & 16383); h = 1 + (le(22, 4) >> 6 & 16383); }
else if (tag(12, 'VP8 ')) { w = le(26, 2) & 16383; h = le(28, 2) & 16383; }
}
if (!['image/png', 'image/jpeg', 'image/webp'].includes(type)) no(`type ${JSON.stringify(String(type)).slice(0, 40)} is not image/png, image/jpeg or image/webp (never SVG or code)`);
if (shows !== type) no(`bytes are ${shows ?? 'no PNG, JPEG or WebP'}, not ${type}`);
if (!(w > 0 && h > 0)) no('bytes give no width and height');
if (w * h > limits.imagePixelsEach) no(`is ${w} x ${h} pixels, over imagePixelsEach ${limits.imagePixelsEach}`);
let t = '';
for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
return `data:${type};base64,${btoa(t)}`;
}
const MODULE_PORTS = new WeakSet();
function modulePort({ lock, maxMs, maxSteps, clock } = {}) {
if (!lock || typeof lock !== 'object' || Array.isArray(lock)) refuse('E-TYPE', 'modulePort takes {lock: {"<name>@<version>": "sha256:..."}}');
for (const [k, v] of Object.entries(lock)) if (!/^([a-z][a-z0-9]*(-[a-z0-9]+)*\.)?[a-z][a-z0-9]*(-[a-z0-9]+)*@.+$/.test(k) || !/^sha256:[0-9a-f]{64}$/.test(String(v))) refuse('E-TYPE', `lock entry ${k} is not <name>@<version>: sha256:<hex>`);
const limits = {};
if (maxMs !== undefined) { if (!(maxMs >= 1 && maxMs <= 1000)) refuse('E-RANGE', 'maxMs is 1..1000'); limits.maxMs = maxMs; }
if (maxSteps !== undefined) { if (!(Number.isInteger(maxSteps) && maxSteps >= 1 && maxSteps <= 10000000)) refuse('E-RANGE', 'maxSteps is 1..10,000,000'); limits.maxSteps = maxSteps; }
if (clock !== undefined && typeof clock !== 'function') refuse('E-TYPE', 'clock is a function');
const port = Object.freeze({ kind: 'module-port', lock: Object.freeze({ ...lock }), limits: Object.freeze(limits), clock: clock ?? null });
MODULE_PORTS.add(port);
return port;
}
const isModulePort = (p) => MODULE_PORTS.has(p);
const BUILT_IN = ['entered', 'ended', 'openUrl', 'firstInput', 'hookHealth'];
const PREFIXED = ['changed', 'settled'];
const PARTITION = /^[A-Za-z0-9._-]{1,128}$/;
const refuse = (code, message) => { const e = new Error(message); e.code = code; throw e; };
const frozen = (x) => Object.freeze(structuredClone(x));
const own = (x, name) => { try { return structuredClone(x); } catch { return refuse('E-TYPE', `${name}: not a JSON value`); } };
function hostApi(player, { onError = null, test = false, onRestart = null, calmEvents = null } = {}) {
const doc = player.exp.doc;
const inputs = Object.assign(Object.create(null), doc.inputs);
const outputs = doc.outputs || {};
const subs = new Map();
const pauses = new Set();
let delivering = false;
let destroyed = false;
const pending = [];
const alive = () => {
if (destroyed) refuse('E-HOST-CLOSED', 'the player is destroyed');
if (player.stopped) refuse('E-HOST-CLOSED', `the player stopped: ${player.stopped.code || 'fault'} ${player.stopped.message}`);
};
const error = (e, source) => { const d = { code: e.code || null, message: e.message, source }; if (onError) onError(d); else console.error(d); };
const change = (fn, fail = null) => { alive(); if (delivering) { pending.push([fn, fail]); return undefined; } return fn(); };
const check = (r) => { if (r && r.ok === false) refuse(r.fault.code, r.fault.message); return r; };
player.onDeliveryError = (d) => { if (onError) onError(d); else console.error(d); };
const shellOuts = Object.entries(player.exp.shell?.doc?.outputs || {}).filter(([n, o]) => o?.kind === 'event' && !outputs[n]).map(([n]) => n);
const heard = [];
if (shellOuts.length && typeof player.onOutcome === 'function') {
const onOutcome = player.onOutcome.bind(player);
player.onOutcome = (address, name, payload) => { if (address === player.shellId && shellOuts.includes(name)) heard.push([player.state.outputs, name, { ...(payload ?? {}) }]); return onOutcome(address, name, payload); };
}
const deliver = (list) => {
delivering = true;
try {
for (const [name, detail] of list) {
for (const fn of [...(subs.get(name) || [])]) {
try { fn({ name, detail: frozen(detail) }); } catch (e) { error(e, 'listener'); }
}
}
} finally { delivering = false; }
if (pending.length) queueMicrotask(() => { while (pending.length) { const [fn] = pending.shift(); try { fn(); } catch (e) { error(e, 'host'); } } });
};
const calm = calmEvents?.(deliver, (name) => outputs[name]?.kind === 'event' || shellOuts.includes(name), player);
let waits = [];
const clipsLeft = () => {
const end = destroyed || player.stopped;
waits = waits.filter(w => (end ? w.n(Object.assign(new Error(end.message || 'the player is destroyed'), { code: end.code || 'E-HOST-CLOSED' })) : player.state.timers.some(t => t.clip !== undefined && t.marker === undefined && t.seq >= w.from && t.seq < w.to) || w.y()));
};
const restarted = () => { onRestart?.(); clipsLeft(); };
const stop = player.stop;
player.stop = function (...a) { stop.apply(this, a); clipsLeft(); };
player.on(({ outputs: outs, deliveries = [] }) => {
const health = deliveries.filter(d => d.kind === 'page' && d.op === 'health').map(d => ['hookHealth', d.status]);
const changed = deliveries.filter(d => d.kind === 'input' && inputs[d.name]?.contentType !== 'freeText').map(d => ['hsvg.changed', { name: d.name, value: d.value, by: d.source }]);
deliver((calm?.calmed ?? ((l) => l))([...outs.map(({ name: n, ...rest }) => [n, rest]), ...heard.splice(0).filter(([tx]) => tx === outs).map(([, n, d]) => [n, d]), ...health, ...changed]));
clipsLeft();
});
const api = {
on(name, fn) {
alive();
if (typeof name === 'string' && name.startsWith('hsvg.')) {
const bare = name.slice(5);
if (PREFIXED.includes(bare)) { if (!subs.has(name)) subs.set(name, new Set()); subs.get(name).add(fn); return () => subs.get(name)?.delete(fn); }
if (!BUILT_IN.includes(bare)) refuse('E-REF-UNKNOWN', `${name} is not a built-in output (${[...BUILT_IN, ...PREFIXED].join(', ')})`);
name = bare;
}
const out = outputs[name];
if (!BUILT_IN.includes(name) && !shellOuts.includes(name) && !(out && (out.kind === 'event' || out.kind === 'record'))) refuse('E-REF-UNKNOWN', `${name} is not an output event or record of the experience or its shell`);
if (!subs.has(name)) subs.set(name, new Set());
subs.get(name).add(fn);
return () => subs.get(name)?.delete(fn);
},
read(name) {
alive();
const out = outputs[name];
if (out?.kind === 'result') return structuredClone(player.eval('experience', out.value));
const inp = inputs[name];
if (inp && inp.kind !== 'trigger') {
if (inp.contentType === 'freeText') refuse('E-HOST-PRIVATE', `${name} is free text a person typed`);
return structuredClone(player.state.blocks.experience.inputs[name]);
}
if (doc.values?.[name] || doc.computed?.[name]) refuse('E-HOST-PRIVATE', `${name} is inside the experience`);
refuse('E-REF-UNKNOWN', `${name} is not an output or input of the experience`);
return undefined;
},
set(name, given) {
alive();
const inp = inputs[name];
if (!inp || inp.kind === 'trigger') refuse(inp ? 'E-TYPE' : 'E-REF-UNKNOWN', `${name} is not a content field or knob of the experience`);
const value = own(given, name);
if (inp.contentType === 'picture' && /^host:/.test(value)) refuse('E-TYPE', `${name}: only player.picture names a host picture`);
const bad = inp.kind === 'content' ? checkContent(inp, value) : checkValue(inp, value);
if (bad) { if (player.caps?.inputHook('refused', name, inp, player.dataView()) !== undefined) change(() => player.setInput(name, value, 'host')); refuse(bad[0], `${name}: ${bad[1]}`); }
return change(() => check(player.setInput(name, value, 'host')));
},
emit(name, given = {}) {
alive();
const inp = inputs[name];
if (inp?.kind !== 'trigger') refuse('E-REF-UNKNOWN', `${name} is not a trigger of the experience`);
const payload = own(given ?? {}, name);
if (!inp.payload && (payload === null || typeof payload !== 'object' || Array.isArray(payload) || Object.keys(payload).length)) refuse('E-TYPE', `the trigger ${name} takes no payload`);
if (inp.payload) { const bad = checkValue(inp.payload, payload); if (bad) refuse(bad[0], `${name}: ${bad[1]}`); }
let done, fail;
const p = new Promise((y, n) => { done = y; fail = n; });
p.catch(() => {});
change(() => {
try {
const seq = player.state.seq;
const r = check(player.trigger(name, payload, 'host'));
const result = frozen({ name, payload, outputs: r.outputs.filter(o => BUILT_IN.includes(o.name) || outputs[o.name]).map(({ name: n, ...d }) => ({ name: n, detail: d })) });
waits.push({ from: seq, to: player.state.seq, y: () => done(result), n: fail });
clipsLeft();
} catch (e) { fail(e); throw e; }
}, fail);
return p;
},
picture(name, bytes, type) {
alive();
const inp = inputs[name];
if (!inp || inp.kind !== 'content') refuse('E-REF-UNKNOWN', `${name} is not a content field of the experience`);
if (inp.contentType !== 'picture') refuse('E-TYPE', `${name} holds ${inp.contentType ?? inp.type}, not a picture`);
const uri = hostPicture(ArrayBuffer.isView(bytes) ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength).slice() : bytes, type, player.limits || FORMAT);
return change(() => check(player.hostPicture(name, uri)));
},
timeLimits(factor) { return change(() => check(player.applySettings([['timeLimits', factor]], 'host'))); },
mute(on = true) {
if (on !== true && on !== false) refuse('E-TYPE', 'mute takes true or false');
if (!destroyed) player.hostMute?.(on);
},
pause(reason) { alive(); pauses.add(String(reason)); change(() => player.setPause('host', true)); },
resume(reason) { alive(); pauses.delete(String(reason)); if (!pauses.size) change(() => player.setPause('host', false)); },
get paused() { return pauses.size > 0; },
scene(slot = 'stage') { alive(); if (slot !== 'stage') refuse('E-REF-UNKNOWN', `no stage slot ${slot}`); return player.scene; },
seat(seatId, filler) {
alive();
if (!player.seats) refuse('E-NEEDS-MISSING', 'seats need the seats capability, which is not installed');
return change(() => { const r = player.seats.host(String(seatId), String(filler)); if (!r.ok) refuse(r.error.code, r.error.message); return r; });
},
restart(given = undefined) {
if (given !== undefined) {
alive();
if (![Object.prototype, null].includes(Object.getPrototypeOf(Object(given ?? 0)))) refuse('E-TYPE', 'restart takes the start inputs as a plain object {name: value}');
given = own(given, 'restart');
for (const name of Object.keys(given)) {
const inp = inputs[name];
if (!inp || inp.kind === 'trigger') refuse('E-REF-UNKNOWN', `${name} is not a knob or content field of the experience`);
const bad = inp.kind === 'content' ? checkContent(inp, given[name]) : checkValue(inp, given[name]);
if (bad) refuse(bad[0], `${name}: ${bad[1]}`);
if (inp.contentType === 'picture' && /^host:/.test(given[name])) refuse('E-TYPE', `${name}: only player.picture names a host picture`);
}
}
return change(() => { const r = check(player.restart(given)); restarted(); return r; });
},
clearStorage() { return change(() => { player.clearStorage(); const r = check(player.restart()); restarted(); return r; }); },
setPartition(id) {
alive();
if (typeof id !== 'string' || !PARTITION.test(id)) refuse('E-RANGE', 'a partition is 1 to 128 of A-Z a-z 0-9 . _ -');
return change(() => { player.opts.storage = { ...(player.opts.storage || {}), partition: id }; const r = check(player.restart()); restarted(); return r; });
},
destroy() {
destroyed = true; subs.clear(); calm?.stop();
for (const [, fail] of pending.splice(0)) fail?.(Object.assign(new Error('the player is destroyed'), { code: 'E-HOST-CLOSED' }));
clipsLeft();
},
};
if (test) api.internal = player;
return api;
}

exp.isModulePort = isModulePort;
};
defs[20] = function (exp) { 'use strict'; // engine/v2/src/error-detail.mjs

const errorDetail = (d) => {
const x = d !== null && typeof d === 'object' ? d : { message: d };
return { ...x, code: typeof x.code === 'string' && x.code ? x.code : 'E-HOST-ERROR', message: String(x.message ?? '') };
};

exp.errorDetail = errorDetail;
};
defs[21] = function (exp) { 'use strict'; // engine/v2/src/restart-inputs.mjs
exp.isPlain = isPlain; exp.startInputsProblem = startInputsProblem;
const { checkValue, checkContent } = req(6);
function isPlain(x) {
if (!x || typeof x !== 'object') return false;
const p = Object.getPrototypeOf(x);
return p === Object.prototype || p === null;
}
function startInputsProblem(decls, starts) {
if (!isPlain(starts)) return ['E-TYPE', 'restart takes the start inputs as a plain object {name: value}'];
for (const [name, v] of Object.entries(starts)) {
const d = Object.hasOwn(decls || {}, name) ? decls[name] : null;
if (!d || d.kind === 'trigger') return ['E-REF-UNKNOWN', `${name} is not a knob or content field of the experience`];
const bad = d.kind === 'content' ? checkContent(d, v) : checkValue(d, v);
if (bad) return [bad[0], `${name}: ${bad[1]}`];
if (d.contentType === 'picture' && typeof v === 'string' && v.startsWith('host:')) return ['E-TYPE', `${name}: only player.picture names a host picture`];
}
return null;
}


};
defs[22] = function (exp) { 'use strict'; // engine/v2/src/members.mjs
exp.sha256 = sha256; exp.memberFindings = memberFindings;
const K = new Uint32Array([
0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);
function sha256(bytes) {
const n = bytes.length;
const total = Math.ceil((n + 9) / 64) * 64;
const m = new Uint8Array(total);
m.set(bytes);
m[n] = 0x80;
const bits = n * 8;
const view = new DataView(m.buffer);
view.setUint32(total - 8, Math.floor(bits / 0x100000000));
view.setUint32(total - 4, bits >>> 0);
const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
const w = new Uint32Array(64);
const rot = (x, r) => (x >>> r) | (x << (32 - r));
for (let off = 0; off < total; off += 64) {
for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
for (let i = 16; i < 64; i++) {
const a = w[i - 15]; const b = w[i - 2];
w[i] = (w[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + w[i - 7] + (rot(b, 17) ^ rot(b, 19) ^ (b >>> 10))) >>> 0;
}
let [a, b, c, d, e, f, g, k] = h;
for (let i = 0; i < 64; i++) {
const t1 = (k + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
k = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
}
h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += k;
}
return `sha256:${[...h].map(x => x.toString(16).padStart(8, '0')).join('')}`;
}
function memberFindings(members, paths, digestOf) {
const out = [];
const listed = members && typeof members === 'object' && !Array.isArray(members) ? members : {};
const have = new Set(paths.filter(p => p !== 'package.json'));
for (const rel of Object.keys(listed)) if (!have.has(rel)) out.push({ code: 'E-PACKAGE-MEMBER', path: `/members/${rel}`, message: `${rel} is listed but missing from the package` });
for (const rel of have) if (!Object.hasOwn(listed, rel)) out.push({ code: 'E-PACKAGE-MEMBER', path: `/members/${rel}`, message: `${rel} is in the package but not in members` });
for (const [rel, digest] of Object.entries(listed)) if (have.has(rel) && digestOf(rel) !== digest) out.push({ code: 'E-PACKAGE-DIGEST', path: `/members/${rel}`, message: `${rel} does not match its digest` });
return out;
}


};
defs[23] = function (exp) { 'use strict'; // engine/v2/src/asset.mjs
exp.makeAsset = makeAsset; exp.readAsset = readAsset; exp.readTrustedAsset = readTrustedAsset; exp.assetPackage = assetPackage;
const { sha256, memberFindings } = req(22);
const { PLAYER, compareVersions, isVersion, minPlayerOf } = req(24);
const ASSET_FORMAT = 'hsvg/2.0';
const enc = new TextEncoder();
const NO_MARKUP = (json) => json.replace(/[<>&]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
const fault = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
function rootTagEnd(text) {
const m = /^(?:﻿)?(?:<\?xml[^?]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg\b(?:[^>"']|"[^"]*"|'[^']*')*>/.exec(text);
return m ? m[0].length : -1;
}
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
const texts = [];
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
function makeAsset({ id, drawing, files, minPlayer = minPlayerOf(files) }) {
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
function readAsset(svg, { maxBytes = Infinity, player = PLAYER } = {}) { return read(svg, maxBytes, true, player); }
function readTrustedAsset(svg, { maxBytes = Infinity, player = PLAYER } = {}) { return read(svg, maxBytes, false, player); }
const DIGEST = /^sha256:[0-9a-f]{64}$/;
const MIN_NOT_VERSION = 'the asset record\'s minPlayer is not a version: it is major.minor.patch, such as "2.0.0"';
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
try { record = JSON.parse(m.json); } catch {   }
const a = record?.asset;
if (!a || typeof a !== 'object' || Array.isArray(a) || Object.keys(record).length !== 1) throw fault('E-ASSET', 'the asset record is not one JSON object {"asset": {...}}');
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
files[a.drawing] = svg.slice(0, at) + svg.slice(at + m.length);
if (!hash && Object.values(a.members).some(d => typeof d !== 'string' || !DIGEST.test(d))) throw fault('E-ASSET', 'a member digest of the asset record is not "sha256:" and 64 hex digits');
const bad = memberFindings(a.members, Object.keys(files), hash ? (p) => sha256(enc.encode(files[p])) : (p) => a.members[p]);
if (bad.length) throw fault(bad[0].code, `the asset was changed after it was packed: ${bad.map(d => d.message).join('; ')}`, { diagnostics: bad });
if (/<metadata\b/.test(files[a.drawing])) throw fault('E-ASSET', `the drawing ${a.drawing} has a tool record (<metadata>) of its own; an asset's drawing carries none`);
const min = minPlayer !== undefined ? { minPlayer } : {};
return hash ? { id: a.id, drawing: a.drawing, files, ...min } : { id: a.id, drawing: a.drawing, files, ...min, digests: { ...a.members } };
}
function assetPackage({ id, files, digests = null }) {
const pkg = {};
for (const [p, t] of Object.entries(files)) pkg[p] = enc.encode(t);
const members = sorted(Object.fromEntries(Object.entries(pkg).map(([p, b]) => [p, digests && Object.hasOwn(digests, p) ? digests[p] : sha256(b)])));
pkg['package.json'] = enc.encode(JSON.stringify({ format: ASSET_FORMAT, kind: 'package', id, experience: 'experience.json', needs: [], members }));
return pkg;
}

exp.ASSET_FORMAT = ASSET_FORMAT;
};
defs[24] = function (exp) { 'use strict'; // engine/v2/src/min-player.mjs
exp.compareVersions = compareVersions; exp.minPlayerOf = minPlayerOf;
const { parse, parseTemplate } = req(8);
const { movesByItself, ownWriters, controlChannel } = req(25);
const NEXT_PLAYER = '2.0.0';
const PLAYER = NEXT_PLAYER;
const SINCE = {
functions: { remap: NEXT_PLAYER },
features: [
{ what: 'range slider', since: NEXT_PLAYER, uses: (doc) => formItems(doc?.addons?.widgets).some(isRange) },
{ what: 'colour-font text', since: NEXT_PLAYER, uses: (doc) => styles(doc?.addons?.['rich-text']).some(st => isObj(st) && Object.hasOwn(st, 'colorFont')) },
{ what: 'interlock rule', since: NEXT_PLAYER, uses: (doc) => Array.isArray(doc?.rules) && doc.rules.some(r => isObj(r) && r.kind === 'interlock') },
{ what: 'slider or dial that moves by itself', since: NEXT_PLAYER, uses: (doc, file, files) => movesItself(doc, files) },
],
};
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isRange = (it) => isObj(it) && (Object.hasOwn(it, 'low') || Object.hasOwn(it, 'high'));
function formItems(v, out = []) {
if (Array.isArray(v)) { for (const x of v) formItems(x, out); return out; }
if (!isObj(v)) return out;
if (Array.isArray(v.items)) out.push(...v.items);
for (const x of Object.values(v)) formItems(x, out);
return out;
}
const styles = (rt) => (isObj(rt?.styles) ? Object.values(rt.styles) : []);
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
const localOf = (id) => (id.includes('__') ? id.slice(id.indexOf('__') + 2) : id);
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
const ID = '(?:0|[1-9][0-9]*|[0-9]*[A-Za-z-][0-9A-Za-z-]*)';
const VERSION_RE = new RegExp(`^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(?:-(${ID}(?:\\.${ID})*))?$`);
const isVersion = (v) => typeof v === 'string' && VERSION_RE.test(v);
const digits = (a, b) => (a.length !== b.length ? (a.length < b.length ? -1 : 1) : a < b ? -1 : a > b ? 1 : 0);
function compareVersions(a, b) {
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
function calls(node, out) {
if (Array.isArray(node)) { for (const n of node) calls(n, out); return; }
if (!node || typeof node !== 'object') return;
if (node.k === 'call') out.add(node.f);
for (const v of Object.values(node)) if (v && typeof v === 'object') calls(v, out);
}
function stringCalls(s, watch, out) {
if (!watch.test(s)) return;
for (const read of [parse, parseTemplate]) {
try { calls(read(s), out); return; } catch {   }
}
}
function walk(v, fn) {
if (typeof v === 'string') fn(v);
else if (Array.isArray(v)) for (const x of v) walk(x, fn);
else if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x, fn);
}
function minPlayerOf(files) {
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

exp.NEXT_PLAYER = NEXT_PLAYER; exp.PLAYER = PLAYER; exp.SINCE = SINCE; exp.isVersion = isVersion;
};
defs[25] = function (exp) { 'use strict'; // engine/v2/src/control-move.mjs
exp.ownWriters = ownWriters; exp.placeFor = placeFor; exp.moveControls = moveControls;
const { channelOf } = req(7);
const controlChannel = (c) => (c.kind === 'dial' ? 'rotate' : c.axis === 'y' ? 'translate-y' : 'translate-x');
const movesByItself = (c) => !!c && (c.kind === 'slider' || c.kind === 'dial') && typeof c.target === 'string' && typeof c.value === 'string'
&& Array.isArray(c.range) && c.range.length === 2 && c.range.every(Number.isFinite);
function ownWriters(doc, isPart, ch) {
const out = [];
(Array.isArray(doc?.bindings) ? doc.bindings : []).forEach((b, i) => { if (b && isPart(b.target) && channelOf(b) === ch) out.push({ binding: b, index: i }); });
for (const [cid, clip] of Object.entries(doc?.clips || {})) {
(Array.isArray(clip?.tracks) ? clip.tracks : []).forEach((t, i) => {
const targets = [t?.target, ...(Array.isArray(t?.stagger?.targets) ? t.stagger.targets : [])];
if (t && channelOf(t) === ch && targets.some(isPart)) out.push({ clip: cid, track: i });
});
}
return out;
}
function placeFor(c, d, v) {
if (typeof v !== 'number' || !Number.isFinite(v) || d?.type !== 'number' || !Number.isFinite(d.minimum) || !Number.isFinite(d.maximum)) return null;
const [a, b] = c.range;
const s = d.maximum > d.minimum ? Math.max(0, Math.min(1, (v - d.minimum) / (d.maximum - d.minimum))) : 0;
return a + s * (b - a);
}
function moveControls(d, addr, f, put) {
const e = d.engine; const doc = e.def(addr);
if (!doc?.controls || typeof e.controlValue !== 'function') return;
if (!f.autoMoves || f.autoMoves.doc !== doc) {
const list = [];
for (const [cid, c] of Object.entries(doc.controls)) {
const n = movesByItself(c) && f.byLocal.get(c.target);
if (!n) continue;
const chain = [n];
for (let x = n, i = 0; i < 32 && x.attrs['data-hsvg-follow']; i++) {
const fx = Object.values(d.frames).find(y => [...y.byLocal.values()].includes(x));
const lead = fx && [...fx.byLocal.values()].find(y => y.attrs.id === x.attrs['data-hsvg-follow']);
if (!lead || chain.includes(lead)) break;
chain.push(lead); x = lead;
}
const parts = new Set(chain);
const ch = controlChannel(c);
if (ownWriters(doc, (t) => parts.has(f.byLocal.get(t)), ch).length) continue;
list.push({ cid, c, node: c.kind === 'dial' ? n : chain.at(-1), ch });
}
f.autoMoves = Object.assign(list, { doc });
}
for (const { cid, c, node, ch } of f.autoMoves) {
const at = placeFor(c, e.controlValueDecl(addr, cid), e.controlValue(addr, cid));
if (at !== null) put(node, ch, at);
}
}

exp.controlChannel = controlChannel; exp.movesByItself = movesByItself;
};
defs[26] = function (exp) { 'use strict'; // engine/v2/src/read.mjs
exp.readExperience = readExperience; exp.parseWords = parseWords; exp.parseCsv = parseCsv;
const { parseStrict } = req(27);
const { raisedLimits, activeLimits } = req(9);
const join = (dir, rel) => {
const parts = (dir ? dir.split('/') : []).concat(rel.split('/'));
const out = [];
for (const p of parts) { if (p === '..') { if (!out.length) return null; out.pop(); } else if (p && p !== '.') out.push(p); }
return out.join('/');
};
const dirOf = (rel) => rel.split('/').slice(0, -1).join('/');
function readExperience(source, schemas, opts = {}) {
let raised = {};
try { raised = raisedLimits([parseStrict(source.read('experience.json') ?? '{}')]); } catch {   }
const ck = opts.checkers;
if (schemas && !ck) throw new TypeError('checking files needs the checkers: use loadExperience (src/load.mjs)');
const docs = schemas ? ck.makeDocumentChecker(schemas) : { check: (text) => { try { const doc = typeof text === 'string' ? parseStrict(text) : text; return { doc, needs: doc.needs || [], diags: [] }; } catch (e) { return { doc: null, diags: [{ code: 'E-JSON', path: '', message: e.message }] }; } } };
const diags = [];
const add = (file, list) => { for (const d of list) diags.push({ file, ...d }); };
const named = (dir, rel, from, at) => {
let file = join(dir, rel);
const root = /^kits\/[^/]+/.exec(dir)?.[0];
if (file !== null && root && !file.startsWith(root + '/')) file = null;
if (file === null) add(from, [{ code: 'E-PATH', path: at, message: `${rel} leaves the ${root ? 'kit' : 'experience'}'s folder` }]);
return file;
};
const coveredBy = (inherited) => (kind) => (kind === 'scene' || kind === 'shell' ? inherited : []);
const readDoc = (rel, needs, from = 'experience.json', at = rel, dir = '') => {
if (named(dir, rel, from, at) === null) return null;
rel = join(dir, rel);
const text = source.read(rel);
if (text == null) { add(rel, [{ code: 'E-FILE-MISSING', path: rel, message: 'not found' }]); return null; }
let input = text;
if (opts.presets && text.includes('"presets"')) {
let raw = null;
try { raw = parseStrict(text); } catch {   }
if (raw && typeof raw === 'object' && !Array.isArray(raw) && raw.presets !== undefined) {
const x = opts.presets.expand(raw, rel);
add(rel, x.diags);
input = x.doc;
}
}
const r = docs.check(input, { needs, file: rel });
add(rel, r.diags.map(upgradeHint));
if (r.doc == null) return null;
if (Array.isArray(r.doc.machines)) {
const map = {};
r.doc.machines.forEach((m, i) => {
if (!m || typeof m.id !== 'string') return;
if (m.id in map) { add(rel, [{ code: 'E-ID-DUPLICATE', path: `machines/${i}`, message: `machine id ${m.id} is used twice` }]); return; }
const { id, ...rest } = m;
map[id] = rest;
});
r.doc.machines = map;
}
return { doc: r.doc, needs: r.needs };
};
const readDrawings = (rel, doc) => {
const out = {};
const dir = dirOf(rel);
const own = (doc.layouts || []).filter(l => l && typeof l.drawing === 'string').map(l => [l.id, l.drawing]);
const list = typeof doc.drawing === 'string' ? [['main', doc.drawing], ...own] : own;
for (const [id, f] of list) {
const file = named(dir, f, rel, id === 'main' ? 'drawing' : `layouts.${id}.drawing`);
if (file === null) continue;
const text = source.read(file);
if (text == null) { add(file, [{ code: 'E-FILE-MISSING', path: file, message: `named by ${rel}, not found` }]); continue; }
if (schemas) add(file, ck.checkDrawing(text, schemas.drawing, { addons: opts.addons || {}, markAliases: schemas.addons?.['a13-migration']?.['x-hsvg-drawing']?.markAliases }).diags);
out[id] = { file, text };
}
return out;
};
const words = (rel, doc) => {
const out = {};
const dir = dirOf(rel);
for (const [name, r] of Object.entries(doc.resources || {})) {
if (r.kind !== 'words') continue;
const file = named(dir, r.file, rel, `resources.${name}.file`);
if (file === null) continue;
const text = source.read(file);
if (text == null) { add(rel, [{ code: 'E-FILE-MISSING', path: r.file, message: 'words file not found' }]); continue; }
out[r.language] = parseWords(text, (m) => add(file, [{ code: 'E-WORDS', path: r.file, message: m }]));
}
return out;
};
const exp = readDoc('experience.json', []);
if (!exp) return { ok: false, diags, experience: null };
const needs = exp.needs ? [...exp.needs] : [];
const experience = { file: 'experience.json', doc: exp.doc, needs, raised, limits: activeLimits(raised), words: words('experience.json', exp.doc), data: {}, scenes: {}, blocks: {} };
experience.iconSets = {};
for (const [name, r] of Object.entries(exp.doc.resources || {})) {
if (r?.kind !== 'icon-set' || named('', r.file, 'experience.json', `resources.${name}.file`) === null) continue;
const text = source.read(r.file);
if (text == null) { add('experience.json', [{ code: 'E-FILE-MISSING', path: r.file, message: 'icon set not found' }]); continue; }
if (schemas) add(r.file, ck.checkDrawing(text, schemas.drawing, { iconSet: true }).diags);
experience.iconSets[name] = text;
}
for (const [name, t] of Object.entries(exp.doc.data || {})) {
if (t && typeof t === 'object' && t.resource === undefined) { experience.data[name] = []; continue; }
const res = exp.doc.resources?.[t.resource];
if (!res) { add('experience.json', [{ code: 'E-REF-UNKNOWN', path: `data.${name}`, message: `resource ${t.resource} is not declared` }]); continue; }
if (named('', res.file, 'experience.json', `resources.${t.resource}.file`) === null) continue;
const text = source.read(res.file);
if (text == null) { add('experience.json', [{ code: 'E-FILE-MISSING', path: res.file, message: 'data file not found' }]); continue; }
try {
const json = res.file.endsWith('.json');
const rows = json ? parseStrict(`{"rows":${text}}`).rows : parseCsv(text, t.columns);
if (t.columns) ck?.checkCells(rows, t.columns, json);
experience.data[name] = rows;
} catch (e) { add(res.file, [{ code: 'E-DATA', path: res.file, message: e.message }]); }
}
for (const [id, rel] of Object.entries(exp.doc.story?.scenes || {})) {
if (typeof rel !== 'string') continue;
const s = readDoc(rel, needs, 'experience.json', `story.scenes.${id}`);
if (s) experience.scenes[id] = { file: rel, doc: s.doc, drawings: readDrawings(rel, s.doc), words: words(rel, s.doc) };
}
for (const [id, rel] of Object.entries(exp.doc.blocks || {})) {
if (typeof rel !== 'string') continue;
const b = readDoc(rel, coveredBy(needs), 'experience.json', `blocks.${id}`);
if (b) experience.blocks[id] = { file: rel, doc: b.doc, drawings: readDrawings(rel, b.doc), words: words(rel, b.doc) };
}
if (typeof exp.doc.shell === 'string') {
const s = readDoc(exp.doc.shell, needs, 'experience.json', 'shell');
if (s) experience.shell = { file: exp.doc.shell, doc: s.doc, drawings: readDrawings(exp.doc.shell, s.doc), words: words(exp.doc.shell, s.doc) };
}
const kits = opts.kits;
const pin = kits ? kits.kitPin(exp.doc) : (exp.doc.kit && typeof exp.doc.kit === 'object' ? exp.doc.kit : null);
if (pin && !kits) add('experience.json', [{ code: 'E-KIT-PIN', path: '/kit', message: 'this player reads no kits: the packer flattens a kit experience (tools/pack.mjs), and the dev player loads it with src/load.mjs' }]);
else if (pin) {
const kit = kits.readKit({ source, add, named, readDoc, readDrawings, words, join, needs, coveredBy }, pin);
if (kit) kits.applyKit(experience, kit, (code, file, path, message) => add(file, [{ code, path, message }]));
}
else kits?.readPicks?.({ source, add, named, readDoc, readDrawings, words, join, needs: [], coveredBy }, experience);
return { ok: !diags.some(d => d.code.startsWith('E-')), diags, experience };
}
const UPGRADE_TOOL = 'the upgrade tool (A13.3, spec/2.0/reference/a13-migration.md), run on a copy';
function upgradeHint(d) {
if (d.code !== 'E-HEADER' || d.path !== 'format') return d;
return { ...d, message: `${d.message}. Upgrade an older file first with ${UPGRADE_TOOL}. The player does not upgrade in memory` };
}
function parseWords(text, fail) {
const rows = parseCsvRows(text);
const head = rows.shift() || [];
if (head[0] !== 'id' || head[1] !== 'text' || head.length !== 2) fail?.('the header is not id,text');
const out = Object.create(null);
for (const r of rows) {
if (r.length === 1 && r[0] === '') continue;
if (Object.hasOwn(out, r[0])) fail?.(`word ${r[0]} is repeated`);
out[r[0]] = r[1] ?? '';
}
return out;
}
const JSON_NUMBER = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?$/;
function parseCsv(text, columns = null) {
if (text.charCodeAt(0) === 0xfeff && columns) throw new Error('a data CSV has no byte order mark');
const rows = parseCsvRows(text);
const head = rows.shift() || [];
const body = rows.filter(r => !(r.length === 1 && r[0] === ''));
if (!columns) return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
const names = Object.keys(columns);
const extra = head.filter(h => !(h in columns));
const missing = names.filter(n => !head.includes(n));
if (extra.length || missing.length || new Set(head).size !== head.length) {
throw new Error(`the header must be exactly the declared columns${missing.length ? `; missing ${missing.join(', ')}` : ''}${extra.length ? `; not declared ${extra.join(', ')}` : ''}`);
}
return body.map((r, ri) => {
if (r.length !== head.length) throw new Error(`row ${ri + 1} has ${r.length} cells, the header ${head.length}`);
return Object.fromEntries(head.map((h, i) => [h, csvCell(r[i], columns[h].type, `row ${ri + 1}, column ${h}`)]));
});
}
function csvCell(cell, type, where) {
if (type === 'string') return cell;
if (cell === '') throw new Error(`${where}: an empty cell in a ${type} column`);
if (type === 'number') {
const n = JSON_NUMBER.test(cell) ? Number(cell) : NaN;
if (!Number.isFinite(n)) throw new Error(`${where}: ${JSON.stringify(cell)} is not a JSON number`);
return n;
}
if (type === 'boolean') {
if (cell !== 'true' && cell !== 'false') throw new Error(`${where}: ${JSON.stringify(cell)} is not true or false`);
return cell === 'true';
}
throw new Error(`${where}: a ${type} column needs a JSON file, not CSV`);
}
function parseCsvRows(text) {
if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
const rows = []; let row = []; let cell = ''; let q = false;
for (let i = 0; i < text.length; i++) {
const c = text[i];
if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
if (c === '"') q = true;
else if (c === ',') { row.push(cell); cell = ''; }
else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
else cell += c;
}
if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
return rows;
}

exp.UPGRADE_TOOL = UPGRADE_TOOL;
};
defs[27] = function (exp) { 'use strict'; // engine/v2/schema/json-strict.mjs
exp.parseStrict = parseStrict;
const UNSAFE = new Set(['__proto__', 'prototype', 'constructor']);
class JsonError extends Error {
constructor(message, at) { super(message); this.code = 'E-JSON'; this.at = at; }
}
function parseStrict(text) {
if (typeof text !== 'string') throw new JsonError('not text', 0);
if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
let i = 0;
const ws = () => { while (i < text.length && ' \t\n\r'.includes(text[i])) i++; };
const fail = (m) => { throw new JsonError(`${m} at character ${i}`, i); };
const value = (path) => {
ws();
const c = text[i];
if (c === '{') return object(path);
if (c === '[') return array(path);
if (c === '"') return string();
if (c === 't' && text.startsWith('true', i)) { i += 4; return true; }
if (c === 'f' && text.startsWith('false', i)) { i += 5; return false; }
if (c === 'n' && text.startsWith('null', i)) { i += 4; return null; }
return number();
};
const object = (path) => {
i++;
const out = Object.create(null);
ws();
if (text[i] === '}') { i++; return toPlain(out); }
for (;;) {
ws();
if (text[i] !== '"') fail('expected a key');
const k = string();
if (UNSAFE.has(k)) fail(`the key "${k}" is refused`);
if (Object.prototype.hasOwnProperty.call(out, k)) fail(`the key "${k}" is repeated in ${path || 'the document'}`);
ws();
if (text[i] !== ':') fail('expected ":"');
i++;
out[k] = value(path ? `${path}.${k}` : k);
ws();
if (text[i] === ',') { i++; continue; }
if (text[i] === '}') { i++; return toPlain(out); }
fail('expected "," or "}"');
}
};
const array = (path) => {
i++;
const out = [];
ws();
if (text[i] === ']') { i++; return out; }
for (;;) {
out.push(value(`${path}[${out.length}]`));
ws();
if (text[i] === ',') { i++; continue; }
if (text[i] === ']') { i++; return out; }
fail('expected "," or "]"');
}
};
const string = () => {
const start = i;
i++;
let s = '';
for (;;) {
if (i >= text.length) fail('unterminated string');
const c = text[i];
if (c === '"') { i++; return s; }
if (c < ' ') fail('control character in a string');
if (c === '\\') {
const e = text[i + 1];
const map = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
if (e in map) { s += map[e]; i += 2; continue; }
if (e === 'u') {
const h = text.slice(i + 2, i + 6);
if (!/^[0-9a-fA-F]{4}$/.test(h)) fail('bad \\u escape');
s += String.fromCharCode(parseInt(h, 16)); i += 6; continue;
}
fail('bad escape');
}
s += c; i++;
}
return start;
};
const number = () => {
const m = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/.exec(text.slice(i, i + 400));
if (!m) fail('unexpected character');
i += m[0].length;
const n = Number(m[0]);
if (!Number.isFinite(n)) fail('number is not finite');
return n;
};
ws();
if (text[i] !== '{') fail('a document is one JSON object');
const doc = value('');
ws();
if (i !== text.length) fail('text after the object');
return doc;
}
function toPlain(o) {
const out = {};
for (const k of Object.keys(o)) out[k] = o[k];
return out;
}

exp.JsonError = JsonError;
};
defs[28] = function (exp) { 'use strict'; // engine/v2/src/grants-asked.mjs
exp.usedGrants = usedGrants; exp.withUsedGrants = withUsedGrants;
const LISTS = ['entry', 'exit', 'actions', 'then', 'else'];
const SCOPES = ['session', 'saved'];
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
function usedGrants(exp) {
const docs = [exp.doc, ...Object.values(exp.scenes || {}).map(s => s.doc), ...(exp.shell ? [exp.shell.doc] : [])].filter(isObj);
const blocks = Object.values(exp.blocks || {}).map(b => b.doc).filter(isObj);
let openUrl = false;
const storage = new Set();
const walk = (n) => {
if (Array.isArray(n)) { n.forEach(walk); return; }
if (!isObj(n)) return;
for (const k of LISTS) if (Array.isArray(n[k])) for (const a of n[k]) if (isObj(a) && a.call === 'player.openUrl') openUrl = true;
for (const v of Object.values(n)) if (v && typeof v === 'object') walk(v);
};
docs.forEach(walk);
for (const d of [...docs, ...blocks]) for (const v of Object.values(isObj(d.values) ? d.values : {})) if (SCOPES.includes(v?.lifetime)) storage.add(v.lifetime);
for (const v of Object.values(isObj(exp.doc?.inputs) ? exp.doc.inputs : {})) if (v?.kind === 'knob' && SCOPES.includes(v.lifetime)) storage.add(v.lifetime);
if (SCOPES.includes(exp.doc?.story?.lifetime)) storage.add(exp.doc.story.lifetime);
return { ...(openUrl ? { openUrl: true } : {}), ...(storage.size ? { storage: SCOPES.filter(s => storage.has(s)) } : {}) };
}
function withUsedGrants(exp) {
const written = isObj(exp.doc?.grants) ? exp.doc.grants : {};
const used = usedGrants(exp);
const derived = {};
if (used.openUrl && written.openUrl === undefined) derived.openUrl = true;
const have = Array.isArray(written.storage) ? written.storage : [];
const more = (used.storage || []).filter(s => !have.includes(s));
if (more.length) derived.storage = more;
if (!Object.keys(derived).length) return { grants: exp.doc?.grants, derived };
return { grants: { ...written, ...(derived.openUrl ? { openUrl: true } : {}), ...(more.length ? { storage: [...have, ...more] } : {}) }, derived };
}


};
defs[29] = function (exp) { 'use strict'; // engine/v2/src/version.mjs

const VERSION = '2.0.0';

exp.VERSION = VERSION;
};
defs[30] = function (exp) { 'use strict'; // engine/v2/web/player-web.mjs
exp.reducedUnder = reducedUnder; exp.chooseFrame = chooseFrame; exp.learnFits = learnFits; exp.useAudio = useAudio; exp.useIdle = useIdle; exp.boot = boot; exp.linkWithoutHostLine = linkWithoutHostLine; exp.play = play;
const { readExperience } = req(26);
const { Player } = req(5);
const { checkSetting, MOVES } = req(6);
const { Drawing, narrowLayouts } = req(31);
const { hostApi } = req(19);
const { attachInput } = req(38);
const { nextDue, framesSince, framePeriod } = req(39);
const { packageMeasures, experienceResources } = req(12);
const __reexport29_0 = req(29);
const { chooseLayout, shapeMapsOf, aspectsOf, directionOf, inputPicks, picksFor, pickedLayout, trueSizes, nearestSize, activeShape } = req(17);
function reducedUnder(d, addr) {
for (const [a, r] of Object.entries(d?.ladder || {})) {
if (r.baked || (a !== addr && !a.startsWith(`${addr}/`))) continue;
if (r.steps?.length || r.texts?.some(t => t.outcome === 'given-way')) return true;
}
return false;
}
function chooseFrame(layouts, space, { input = null, current = null, unfit = null, reduced = null, aspectOf, maps } = {}) {
const notUnfit = (id) => (unfit?.has(id) ? false : undefined);
const c = chooseLayout(layouts, space, { input, current, fits: (id) => (reduced?.has(id) ? false : notUnfit(id)), aspectOf, maps });
if (c.why !== 'incomplete' || !reduced?.size) return c;
const r = chooseLayout(layouts, space, { input, current: null, fits: notUnfit, aspectOf, maps });
return r.why === 'order' ? { id: r.id, why: 'reduced' } : r;
}
const upFrom = (a) => (a.includes('/') ? a.slice(0, a.lastIndexOf('/')) : null);
function reducedBlocks(d) {
const out = new Set();
const mark = (a) => { for (let x = a; x && !out.has(x); x = upFrom(x)) out.add(x); };
for (const [a, r] of Object.entries(d?.ladder || {})) if (!r.baked && (r.steps?.length || r.texts?.some(t => t.outcome === 'given-way'))) mark(a);
for (const [key, outcome] of Object.entries(d?.fits || {})) if (outcome === 'incomplete' || outcome === 'given-way') mark(key.slice(0, key.lastIndexOf('#')));
return out;
}
function learnFits(d, roots, memory) {
const out = { again: false, forgot: [] };
if (!d?.fits) return out;
const { layouts, unfit, reduced } = memory;
for (const [key, outcome] of Object.entries(d.fits)) {
if (outcome !== 'incomplete') continue;
const addr = key.slice(0, key.lastIndexOf('#'));
if (!roots.includes(addr)) continue;
const id = d.frames[addr]?.layout;
if (id == null || unfit[addr]?.has(id)) continue;
(unfit[addr] ??= new Set()).add(id);
out.again = true;
}
const bad = reducedBlocks(d);
const kept = bad.size ? Object.entries(d.choices || {}).filter(([a, c]) => c.why === 'current' && layouts[a] != null && bad.has(a)).map(([a]) => a) : [];
const above = new Set();
for (const a of kept) for (let x = upFrom(a); x && !above.has(x); x = upFrom(x)) above.add(x);
out.forgot = kept.filter(a => !above.has(a));
for (const a of out.forgot) delete layouts[a];
if (out.forgot.length) { out.again = true; return out; }
for (const addr of roots) {
const id = d.frames[addr]?.layout;
if (addr == null || id == null || reduced[addr]?.has(id) || unfit[addr]?.has(id)) continue;
if (!reducedUnder(d, addr)) continue;
(reduced[addr] ??= new Set()).add(id);
out.again = true;
}
return out;
}
let attachAudio = null;
function useAudio(attach) { attachAudio = attach; }
let idleLoops = null;
function useIdle(make) { idleLoops = make; }
const drag = {};
const SILENT = { log: [], lines: [], advance() {}, destroy() {}, stats: async () => ({ armed: false, requests: 0, started: 0, decoded: 0, failed: [], music: null }) };
async function boot(container, { filesUrl, files: givenFiles = null, schemasUrl, checked = false, ...rest } = {}) {
let framed = false;
try { framed = window.top !== window.self; } catch { framed = true; }
const files = givenFiles || await fetch(filesUrl).then(r => r.json());
const schemas = checked ? null : await fetch(schemasUrl).then(r => r.json());
if (!checked && !rest.modules) await Promise.reject(Object.assign(new Error("engine/v2/src/capabilities/all.mjs (loaded on demand by engine/v2/web/player-web.mjs) is not part of this one-file build"), { code: 'E-ASSET' }));
if (!checked) await Promise.resolve().then(() => req(63));
if (!checked) await Promise.resolve().then(() => req(65));
if (!checked) await Promise.resolve().then(() => req(67));
const load = checked ? null : (await Promise.reject(Object.assign(new Error("engine/v2/src/load.mjs (loaded on demand by engine/v2/web/player-web.mjs) is not part of this one-file build"), { code: 'E-ASSET' }))).loadExperience;
return play(container, { files, schemas, test: true, wholePage: !framed, ...(load ? { load } : {}), ...rest });
}
function unflatten(flat, files) {
const e = structuredClone(flat);
for (const b of [e.shell, ...Object.values(e.scenes || {}), ...Object.values(e.blocks || {})]) for (const d of Object.values(b?.drawings || {})) d.text = files[d.file];
return e;
}
function linkAddresses(player, field) {
const inputs = player?.exp?.doc?.inputs || {};
const now = player?.state?.blocks?.experience?.inputs || {};
const names = field != null ? [field] : Object.keys(inputs).filter(n => inputs[n]?.contentType === 'url');
const urls = names.map(n => now[n] ?? inputs[n]?.initial).filter(u => typeof u === 'string' && u);
return urls.length ? urls.join(' or ') : 'its link';
}
function linkWithoutHostLine(player, { field = null, preview = false } = {}) {
const where = preview ? 'the dev player opens no link' : 'this page has no host';
return `openUrl refused: ${where}; a host would open ${linkAddresses(player, field)}`;
}
function linkWithoutHost(state, container, host) {
const preview = host?.preview === true;
let listeners = 0;
const on = state.host.on;
state.host.on = (name, fn) => {
const off = on(name, fn);
if (name !== 'openUrl' && name !== 'hsvg.openUrl') return off;
listeners++;
let gone = false;
return () => { if (!gone) { gone = true; listeners--; } return off(); };
};
const tell = (line) => {
console.log(line);
state.linkNotices = [...(state.linkNotices || []), line];
if (!preview) return;
let box = container.querySelector('[data-hsvg-notice="openUrl"]');
if (!box) {
box = document.createElement('div');
box.setAttribute('role', 'status');
box.setAttribute('data-hsvg-notice', 'openUrl');
box.style.cssText = 'position:absolute;left:0;right:0;top:0;padding:8px 12px;background:#1f3a5f;color:#fff;font:14px/1.4 system-ui,sans-serif;z-index:9';
if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
container.appendChild(box);
}
box.textContent = line;
};
let seenNotes = 0;
state.player.on(({ outputs }) => {
for (const o of outputs) if (o.name === 'openUrl' && (host == null || preview) && listeners === 0) tell(linkWithoutHostLine(state.player, { field: o.field, preview }));
const notes = state.player.notes || [];
for (; seenNotes < notes.length; seenNotes++) {
const n = notes[seenNotes];
if (n?.kind === 'grant' && /openUrl/.test(String(n.message ?? '')) && (host == null || preview) && listeners === 0) tell(linkWithoutHostLine(state.player, { preview }));
}
});
return (f) => { if (f?.code === 'E-GRANT' && /openUrl/.test(String(f?.message ?? ''))) tell(linkWithoutHostLine(state.player)); };
}
function play(container, { files, schemas = null, assets = null, assetsUrl = './', capabilities = {}, manualClock = false, start = null, partition = 'device', onError: givenOnError = null, test = false, widgets = {}, host = null, options = {}, members = null, modules = null, wholePage = false, load = readExperience, kitted = null, previewHost = false, timeLimits = null, faultBox = true, nonce = null, language = null, clock = null, onMove = null, theme = null, colors = null, checkColors = null, sleep = false, muted = false, pointerOnly = false, face = null }) {
const onError = givenOnError && ((d) => givenOnError({ ...d, code: d.code || 'E-HOST-ERROR' }));
const sequence = Symbol.for('hypersvg.mountSequence');
const namespace = `hsvg${globalThis[sequence] = (globalThis[sequence] || 0) + 1}__`;
const source = { read: (rel) => (rel in files ? files[rel] : null) };
let loaded = kitted ? { experience: unflatten(kitted, files), diags: [] } : load(source, schemas);
if (!loaded.experience) { const e = new Error(loaded.diags.map(d => `${d.code} ${d.file}: ${d.message}`).join('; ')); e.code = loaded.diags[0]?.code; throw e; }
if (host == null && previewHost) host = { preview: true, grants: structuredClone(loaded.experience.doc.grants || {}) };
if (start) {
const exp = loaded.experience;
loaded = { ...loaded, experience: { ...exp, doc: { ...exp.doc, story: { ...exp.doc.story, start } } } };
}
const wrap = (get) => { try { const s = get(); s.setItem('hsvg-probe', '1'); s.removeItem('hsvg-probe'); return { get: (k) => s.getItem(k), set: (k, v) => s.setItem(k, v), remove: (k) => s.removeItem(k) }; } catch { return null; } };
const storage = { session: wrap(() => window.sessionStorage), saved: wrap(() => window.localStorage), page: window.location.pathname, partition };
const measures = members ? packageMeasures(members, experienceResources(loaded.experience)) : undefined;
let player = null;
let made = null;
try { player = new Player(loaded.experience, { capabilities, storage, host, options, measures, modules, wallClock: clock || (() => Date.now()), onMove }); } catch (e) { if (!e?.code) throw e; made = e; }
const state = { player, namespace, drawing: null, scene: null, loaded, errors: [], stopped: null, nonce, face };
let running = true;
let linkRefused = null;
const halt = (f, source) => {
const code = f?.code || null;
const address = f?.address || null;
const message = String(f?.message ?? f);
state.errors.push(message);
if (state.stopped) return;
linkRefused?.(f);
state.stopped = { code, address, message, source };
state.idle?.freeze();
running = false;
player?.stop?.(f, source);
onError?.({ code, address, message, source });
try { state.audio?.destroy(); } catch {   }
if (faultBox === false) return;
const box = document.createElement('div');
box.setAttribute('role', 'alert');
box.setAttribute('data-hsvg-fault', code || 'fault');
box.style.cssText = 'position:absolute;left:0;right:0;bottom:0;padding:12px 16px;background:#7a1010;color:#fff;font:15px/1.4 system-ui,sans-serif;z-index:10';
box.textContent = `This experience stopped: ${code || 'fault'} in ${address || 'the experience'}. ${message}`;
if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
container.appendChild(box);
};
state.fault = (r, source = 'engine') => { if (r && r.ok === false) halt(r.fault, source); return r; };
const stoppedAtStart = () => {
state.advance = () => {};
state.press = () => ({ ok: false, fault: state.stopped, ignored: 'stopped' });
state.relayout = () => {};
return state;
};
if (made) { halt(made, 'start'); return stoppedAtStart(); }
player.onStop = (f, source) => halt(f, source === 'person' ? 'control' : source);
player.onDeliveryError = (d) => { if (onError) onError(d); else console.error(d); };
let soundWarned = false;
const soundFailed = (path, err) => {
const d = { code: 'W-SOUND-UNPLAYABLE', message: `this browser cannot play the sound ${path}${err?.message ? ` (${err.message})` : ''}`, source: 'audio', path };
state.errors.push(d.message);
if (!soundWarned) { soundWarned = true; console.warn(`hsvg: ${d.message}`); }
onError?.(d);
};
state.audio = attachAudio ? attachAudio(player, window, { assetsUrl, assets, onFail: soundFailed, muted }) : SILENT;
const motionQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
if (motionQuery) { player.state.ambient.motionSystem = motionQuery.matches === true; player.state.ambient.reducedMotion = motionQuery.matches === true || player.state.ambient.motionChosen === true; }
const sizeNow = () => { const b = container.getBoundingClientRect(); const sp = { width: b.width, height: b.height }; return { ...sp, shape: activeShape({ ...sp, direction: directionOf(player.exp.doc, player.state.ambient?.language) }, shapeMapsOf(null, player.exp.doc)) }; };
if (timeLimits !== null && timeLimits !== undefined) {
const bad = checkSetting('timeLimits', timeLimits);
if (bad) { halt({ code: bad[0], address: 'experience', message: `timeLimits: ${bad[1]}` }, 'start'); return stoppedAtStart(); }
player.state.ambient.timeLimits = timeLimits;
}
if (language) player.state.ambient.language = language;
const hostSet = { theme: theme ?? undefined }; const hostDefault = {};
for (const a of player.exp.doc.axes || []) {
const id = a?.id ?? a?.axis;
if ((a?.axis !== 'language' && a?.axis !== 'theme') || player.options?.[id] === undefined) continue;
const made = Object.hasOwn(options || {}, id) || Object.hasOwn(player.host?.profile?.options || {}, id);
(made ? hostSet : hostDefault)[a.axis] ??= player.options[id];
}
if (language) { delete hostSet.language; delete hostDefault.language; }
const hostTheme = hostSet.theme;
if (hostTheme !== undefined && !Object.hasOwn(player.exp.doc.themes || {}, hostTheme)) {
halt({ code: 'E-AXIS-INPUT', address: 'experience', message: `theme ${JSON.stringify(hostTheme)} is not one of the experience's themes (${Object.keys(player.exp.doc.themes || {}).join(', ') || 'it declares none'})` }, 'start');
return stoppedAtStart();
}
if (hostSet.theme === undefined) delete hostSet.theme;
const checkedColors = (set) => {
const hc = checkColors(player.exp, set, hostSet.theme);
if (!hc.refused) { state.colors = hc.roles; state.colorCheck = hc; }
for (const w of hc.warnings) { state.errors.push(w.message); if (onError) onError(w); else console.warn(`hsvg: ${w.code} ${w.message}`); }
return hc;
};
if (colors !== null && colors !== undefined && checkColors) checkedColors(colors);
const hostLanguage = hostSet.language ?? hostDefault.language;
if (hostLanguage !== undefined) player.state.ambient.language = hostLanguage;
player.setSize(sizeNow());
state.fault(player.start(), 'start');
if (state.stopped && !player.scene) { state.host = hostApi(player, { onError, test }); return stoppedAtStart(); }
state.layouts = {};
state.unfit = {};
state.reduced = {};
state.choices = {};
const allSizes = wholePage ? trueSizes(player.exp.doc) : null;
const sizes = player.shellId ? null : allSizes;
const stageSizes = player.shellId ? allSizes : null;
const stageChoice = (st) => { if (!stageSizes || !st) return st; const t = nearestSize(stageSizes, st); return { width: t.width, height: t.height }; };
const winSpace = () => { const b = container.getBoundingClientRect(); return { width: b.width, height: b.height }; };
const outSpace = () => {
const win = winSpace();
if (!sizes) return win;
state.trueSize = nearestSize(sizes, win);
return { width: state.trueSize.width, height: state.trueSize.height };
};
const placeTrue = (svg) => {
const t = state.trueSize;
if (!t || !svg) return;
svg.setAttribute('width', String(t.width * t.scale));
svg.setAttribute('height', String(t.height * t.scale));
svg.setAttribute('data-player-true-size', `${t.width}x${t.height}`);
Object.assign(svg.style, { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' });
};
if (sizes && getComputedStyle(container).position === 'static') container.style.position = 'relative';
const spaceKey = (sp) => `${Math.round(sp.width)}x${Math.round(sp.height)}`;
const readPicks = () => {
const blocks = Object.keys(player.state.blocks).map(a => [a, player.def(a)]).filter(([, d]) => d?.axes);
const p = inputPicks(blocks, (a, n) => player.read(a, n));
p.experience = { ...hostDefault, ...p.experience, ...hostSet };
for (const axis of Object.keys(hostSet)) for (const b of Object.values(p.blocks)) delete b[axis];
return p;
};
state.picks = readPicks();
const bootLanguage = state.picks.experience.language;
if (bootLanguage && bootLanguage !== player.state.ambient.language && !state.picks.bad.length) {
state.fault(player.setLanguage(bootLanguage), 'start');
if (state.stopped) { state.host = hostApi(player, { onError, test }); return stoppedAtStart(); }
state.picks = readPicks();
}
const choose = (memory, address, block, space) => {
const sp = space && { ...space, direction: directionOf(player.exp.doc, player.state.ambient?.language) };
const maps = shapeMapsOf(block?.doc, player.exp.doc);
const layouts = narrowLayouts(block?.doc?.layouts, player.exp.doc, block?.doc);
const input = pickedLayout(layouts, picksFor(state.picks, address), maps);
const c = chooseFrame(layouts, sp, { input, current: memory[address] ?? null, unfit: state.unfit[address], reduced: state.reduced[address], aspectOf: aspectsOf(block), maps });
if (c.id != null) memory[address] = c.id;
state.choices[address] = c;
return c.id;
};
const shellId = player.shellId;
const blockOf = (address) => (address === shellId ? player.exp.shell : player.exp.scenes[address]);
const build = (memory, space) => {
const d = new Drawing(player, { namespace, layouts: memory, picks: state.picks, theme: state.picks.experience.theme, colors: state.colors || null, stageSizes, nonce, face: state.face });
if (shellId) {
d.mountShell(shellId, choose(memory, shellId, blockOf(shellId), space), space);
const st = d.stageSpace();
d.mountStage(player.scene, choose(memory, player.scene, blockOf(player.scene), stageChoice(st) || space), null, st);
} else d.mountScene(player.scene, choose(memory, player.scene, blockOf(player.scene), space), space);
return d;
};
const attach = (d) => {
const svg = d.toDom(document);
svg.setAttribute('width', '100%');
svg.setAttribute('height', '100%');
svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
placeTrue(svg);
const old = state.drawing?.root?.dom;
if (old && old.parentNode === container) old.replaceWith(svg); else container.replaceChildren(svg, ...container.querySelectorAll('[data-hsvg-fault],[data-hsvg-announce]'));
state.drawing = d;
};
const forgetScene = () => {
for (const k of Object.keys(state.layouts)) if (!shellId || (k !== shellId && !k.startsWith(shellId + '/'))) delete state.layouts[k];
for (const k of Object.keys(state.unfit)) if (k !== shellId) delete state.unfit[k];
for (const k of Object.keys(state.reduced)) if (k !== shellId) delete state.reduced[k];
};
let lastSpace = null;
const show = () => {
const space = outSpace();
lastSpace = state.space = spaceKey(winSpace());
const changed = player.scene !== state.scene;
if (changed) forgetScene();
const slide = changed && state.scene !== null ? slideFor() : null;
endSlide();
const leaving = slide ? (shellId ? state.drawing?.stage?.holder?.dom?.firstElementChild : state.drawing?.root?.dom) : null;
if (shellId && state.drawing) {
const d = state.drawing;
const st = d.stageSpace();
d.mountStage(player.scene, choose(state.layouts, player.scene, blockOf(player.scene), stageChoice(st) || space), document, st);
} else attach(build(state.layouts, space));
if (slide && leaving) startSlide(slide, leaving);
const entered = changed && state.scene !== null;
state.scene = player.scene;
if (entered) announce(titleOf(state.drawing?.frames[player.scene]?.root));
paint();
};
const titleOf = (root) => {
const t = root?.children?.find(c => c.name === 'title');
const text = (n) => (n.name ? n.children.map(text).join('') : n.text || '');
return t ? text(t).replace(/\s+/g, ' ').trim() : '';
};
const announcer = document.createElement('div');
announcer.setAttribute('data-hsvg-announce', '');
announcer.setAttribute('role', 'status');
announcer.setAttribute('aria-live', 'polite');
announcer.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0';
const announce = (text) => {
if (!text) return;
if (!announcer.isConnected) container.appendChild(announcer);
announcer.textContent = announcer.textContent === text ? `${text}\u00a0` : text;
state.announced = text;
};
state.announce = announce;
player.on(({ outputs }) => { for (const o of outputs) if (o.name === 'entered' && o.slot === 'stage') state.enteredBy = { link: o.link, atMs: player.state.now }; });
const slideFor = () => {
const by = state.enteredBy;
const l = by && player.links.find(x => x.id === by.link);
if ((l?.transition !== 'slide' && l?.transition !== 'fade') || !(l.transitionMs > 0) || player.state.ambient.reducedMotion === true) return null;
if (l.transition === 'fade') return { kind: 'fade', link: l.id, atMs: by.atMs, ms: l.transitionMs };
const rtl = directionOf(player.exp.doc, player.state.ambient?.language) === 'rtl';
const sign = (rtl ? -1 : 1) * (l.slideFrom === 'start' ? -1 : 1);
return { kind: 'slide', link: l.id, from: l.slideFrom === 'start' ? 'start' : 'end', sign, atMs: by.atMs, ms: l.transitionMs };
};
const SVGNS = 'http://www.w3.org/2000/svg';
const startSlide = (slide, leaving) => {
leaving.setAttribute('aria-hidden', 'true');
leaving.setAttribute('inert', '');
leaving.setAttribute('data-player-leaving', slide.link);
leaving.style.pointerEvents = 'none';
for (const el of leaving.querySelectorAll('[tabindex]')) el.setAttribute('tabindex', '-1');
if (shellId) {
const d = state.drawing; const holder = d.stage.holder.dom; const b = d.stage.box;
const entering = holder.firstElementChild;
const clipId = `${namespace}hsvg-slide-${shellId}`;
const clip = document.createElementNS(SVGNS, 'clipPath'); clip.setAttribute('id', clipId);
const r = document.createElementNS(SVGNS, 'rect');
for (const [k, v] of Object.entries({ x: b.x, y: b.y, width: b.width, height: b.height })) r.setAttribute(k, String(v));
clip.appendChild(r);
const out = document.createElementNS(SVGNS, 'g'); out.appendChild(leaving);
const inn = document.createElementNS(SVGNS, 'g'); if (entering) inn.appendChild(entering);
holder.replaceChildren(clip, out, inn);
holder.setAttribute('clip-path', `url(#${clipId})`);
slide.place = slide.kind === 'fade'
? (p) => { out.setAttribute('opacity', String(1 - p)); inn.setAttribute('opacity', String(p)); }
: (p) => { out.setAttribute('transform', `translate(${-slide.sign * p * b.width} 0)`); inn.setAttribute('transform', `translate(${slide.sign * (1 - p) * b.width} 0)`); };
if (slide.kind === 'fade') holder.replaceChildren(clip, inn, out);
slide.done = () => { holder.removeAttribute('clip-path'); if (entering && entering.parentNode === inn) holder.replaceChildren(entering); else { clip.remove(); out.remove(); } };
} else {
const entering = state.drawing.root.dom;
if (getComputedStyle(container).position === 'static') { slide.position = container.style.position; container.style.position = 'relative'; }
slide.overflow = container.style.overflow;
container.style.overflow = 'hidden';
Object.assign(leaving.style, { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%' });
container.insertBefore(leaving, entering);
if (slide.kind === 'fade') container.insertBefore(entering, leaving);
slide.place = slide.kind === 'fade'
? (p) => { leaving.style.opacity = String(1 - p); entering.style.opacity = p >= 1 ? '' : String(p); }
: (p) => { leaving.style.transform = `translateX(${-slide.sign * p * 100}%)`; entering.style.transform = p >= 1 ? '' : `translateX(${slide.sign * (1 - p) * 100}%)`; };
slide.done = () => { leaving.remove(); entering.style.transform = ''; entering.style.opacity = ''; container.style.overflow = slide.overflow; if (slide.position !== undefined) container.style.position = slide.position; };
}
state.slide = slide;
stepSlide();
};
const stepSlide = () => {
const sl = state.slide;
if (!sl) return;
sl.progress = Math.max(0, Math.min(1, (player.state.now - sl.atMs) / sl.ms));
sl.place(sl.progress);
if (sl.progress >= 1) endSlide();
};
const endSlide = () => { const sl = state.slide; if (!sl) return; state.slide = null; sl.place(1); sl.done(); state.slid = { link: sl.link, from: sl.from, kind: sl.kind }; };
const shown = (d) => JSON.stringify(Object.entries(d.frames).map(([a, f]) => [a, f.layout ?? null, f.plan?.key ?? null]).sort());
const relayout = (force = false, rebuild = false) => {
if (state.destroyed || state.stopped || !state.drawing) return;
const win = winSpace();
if (!(win.width > 0 && win.height > 0)) return;
const space = outSpace();
placeTrue(state.drawing.root?.dom);
const key = spaceKey(win);
if (key !== lastSpace) { state.unfit = {}; state.reduced = {}; lastSpace = state.space = key; } else if (!force) return;
const memory = { ...state.layouts };
const next = build(memory, space);
if (!rebuild && shown(next) === shown(state.drawing)) return;
const focused = container.contains(document.activeElement) ? document.activeElement.id : null;
endSlide();
state.layouts = memory;
attach(next);
paint();
state.input?.sync(true);
state.widgets?.sync();
if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
};
state.relayout = relayout;
const checkFits = () => {
const d = state.drawing;
const { again, forgot } = learnFits(d, [player.scene, shellId], state);
if (!again) return;
relayout(true);
if (state.drawing !== d || forgot.length) checkFits();
};
let painted = { revision: -1, now: -1 };
const paint = (changed = false) => {
const d = state.drawing;
const had = d.faults.length;
const dirty = player.takeDirty();
painted = { revision: player.state.revision, now: player.state.now };
player.bindingPhase(() => d.paint(changed ? dirty : null));
stepSlide();
const over = d.faults.slice(had).find(f => f.code === 'E-EVENT-LOOP');
if (over) halt(over, 'binding');
if (!state.stopped) writeLayout(d);
if (!checking) { checking = true; try { checkPicks() || checkResized() || checkFits(); } finally { checking = false; } }
};
const checkResized = () => {
const d = state.drawing;
if (!d?.resized?.length) return false;
state.resizedAt = d.resized.map(r => ({ ...r }));
state.unfit = {}; state.reduced = {};
relayout(true);
state.widgets?.sync();
return true;
};
const checkPicks = () => {
const next = readPicks();
if (next.bad.length) { const b = next.bad[0]; halt({ code: 'E-AXIS-INPUT', address: b.address, message: `axis ${b.id}: ${JSON.stringify(b.value)} is not one of its options (${b.options.join(', ')})` }, 'binding'); return true; }
if (JSON.stringify(next) === JSON.stringify(state.picks)) return false;
const was = state.picks;
state.picks = next;
if (state.recolour?.(was, next)) return true;
const lang = next.experience.language;
if (lang && lang !== player.state.ambient.language) {
state.fault(player.setLanguage(lang), 'host');
if (state.stopped) return true;
}
relayout(true, true);
return true;
};
let checking = false;
let layoutKey = null; let relaying = false;
const writeLayout = (d) => {
const v = d.layoutValue();
const key = JSON.stringify(v);
if (key === layoutKey) return;
layoutKey = key;
player.state.ambient.layout = Object.freeze(v);
if (relaying) return;
relaying = true;
try { player.bindingPhase(() => d.paint()); } finally { relaying = false; }
};
show();
const input = attachInput(player, state, container, window, drag.part, pointerOnly);
const redrawLists = () => {
const focused = container.contains(document.activeElement) ? document.activeElement.id : null;
attach(build(state.layouts, outSpace()));
paint();
input.sync(true);
if (focused) document.getElementById(focused)?.focus({ preventScroll: true });
};
state.redraw = redrawLists;
state.lists = player.state.lists || 0;
let offscreen = false; let asleep = false; let queued = true; let wakeTimer = null; let period = 1000 / 60; let fresh = false; let measured = false;
const after = () => {
if (state.destroyed || state.stopped) return;
if (offscreen) return;
const lists = player.state.lists || 0;
if (player.scene !== state.scene) { show(); input.sync(true); } else if (lists !== state.lists) redrawLists();
else if (player.state.revision !== painted.revision || state.slide || (state.drawing?.live?.size && player.state.now !== painted.now) || player.mouthLooks?.length) { paint(true); input.sync(); }
state.lists = lists;
for (const part of Object.values(state.caps || {})) part.sync?.();
};
state.after = after;
state.repaint = () => { if (!state.destroyed && !state.stopped && state.drawing) paint(true); };
state.input = input;
input.sync(true);
state.caps = player.caps.attach({ player, state, container, win: window, options: { widgets, onError, assets, assetsUrl, test } });
if (idleLoops) state.caps[' idle'] = state.idle = idleLoops(player, state, manualClock);
state.widgets = state.caps.shell || null;
for (const part of Object.values(state.caps)) part.sync?.();
state.captions = state.caps.lines || null;
state.host = hostApi(player, { onError, test, onRestart: () => { state.scene = null; after(); }, calmEvents: drag.part?.calm });
linkRefused = linkWithoutHost(state, container, host);
state.ladder = () => structuredClone(state.drawing?.ladder ?? {});
state.host.ladder = state.ladder;
checkColors?.attach?.({ state, exp: player.exp, theme: hostSet.theme, checked: checkedColors, paint, relayout, box: winSpace, experience: loaded.experience, options, language, modules, capabilities });
let last = null;
const tick = (t) => {
if (!running) return;
if (last !== null) state.audio.advance(Math.min(100, t - last));
if (last !== null && !manualClock && !state.host.paused) {
const results = player.advance(Math.max(0, Math.min(100, Math.round(t - last))));
for (const r of results) state.fault(r, 'timer');
}
if (last !== null && running && !state.stopped) after();
if (sleep) { frameDone(t); return; }
last = t;
requestAnimationFrame(tick);
};
const frameDone = (t) => {
queued = false;
const seen = fresh ? framePeriod(last, t) : null;
if (seen !== null) { period = seen; measured = true; }
last = t; fresh = true;
if (!running || state.destroyed) return;
const due = measured ? drowsy() : null;
if (due === null) { queued = true; requestAnimationFrame(tick); return; }
asleep = true;
if (Number.isFinite(due) && !manualClock) wakeTimer = setTimeout(wake, Math.max(0, due - player.state.now - (performance.now() - last)));
};
const drowsy = () => {
if (!offscreen && (state.slide || state.drawing?.live?.size || player.mouthLooks?.length || state.drawing?.holds?.size)) return null;
if (state.audio !== SILENT && !state.audio.gone && state.audio.mixer?.busy?.()) return null;
if (state.host.paused) return Infinity;
const due = nextDue(player);
if (due === null || (Number.isFinite(due) && !manualClock && due - player.state.now <= 2 * period)) return null;
return due;
};
const wake = () => {
if (!asleep || !running) return;
asleep = false; fresh = false; clearTimeout(wakeTimer); wakeTimer = null;
const f = framesSince(last, performance.now(), period);
if (f.frames) {
last = f.last;
state.audio.advance(f.frames * Math.min(100, period));
if (!manualClock && !state.host.paused) for (const r of player.advance(f.ms)) state.fault(r, 'timer');
}
if (!queued && running) { queued = true; requestAnimationFrame(tick); }
};
const wakeOn = (o, name) => { const fn = o[name]; o[name] = function (...a) { if (asleep) wake(); return fn.apply(this, a); }; };
if (sleep) {
for (const name of [...MOVES, 'transaction']) wakeOn(player, name);
for (const name of ['read', 'scene']) wakeOn(state.host, name);
state.wake = wake;
if (typeof IntersectionObserver === 'function') {
state.seen = new IntersectionObserver((es) => {
const off = !es[es.length - 1].isIntersecting;
if (off === offscreen || state.destroyed) return;
offscreen = off;
wake();
if (!off && !state.stopped) { after(); if (!queued && !asleep) { queued = true; requestAnimationFrame(tick); } }
});
state.seen.observe(container);
}
}
state.sleeping = () => ({ asleep, offscreen, period });
requestAnimationFrame(tick);
const writeSize = () => {
if (state.destroyed || state.stopped) return;
const r = player.setSize(sizeNow());
if (!r) return;
state.fault(r, 'host');
if (!state.stopped) after();
};
state.writeSize = writeSize;
if (typeof ResizeObserver === 'function') { state.resizer = new ResizeObserver(() => { if (asleep) wake(); relayout(); writeSize(); }); state.resizer.observe(container); }
const motionChanged = (ev) => {
if (state.destroyed || state.stopped) return;
const on = ev.matches === true;
if (player.state.ambient.motionSystem === on) return;
state.fault(player.motion(on), 'host');
if (!state.stopped) after();
};
motionQuery?.addEventListener?.('change', motionChanged);
const visibility = () => { if (state.destroyed) return; player.setPause('hidden', document.hidden); after(); };
document.addEventListener('visibilitychange', visibility);
const cleanups = [
() => state.resizer?.disconnect(),
() => { state.seen?.disconnect(); clearTimeout(wakeTimer); },
() => motionQuery?.removeEventListener?.('change', motionChanged),
() => document.removeEventListener('visibilitychange', visibility),
() => state.audio.destroy(),
() => input.destroy(),
...Object.values(state.caps || {}).map(part => () => part.destroy?.()),
];
const destroy = state.host.destroy;
state.host.destroy = () => {
if (state.destroyed) return;
running = false; state.destroyed = true;
for (const c of cleanups.splice(0).reverse()) { try { c(); } catch (e) { onError?.({ code: e?.code || null, message: String(e?.message ?? e), source: 'destroy' }); } }
destroy();
container.replaceChildren();
};
state.advance = (ms) => { if (state.stopped) return; const rs = player.advance(ms); for (const r of rs) state.fault(r, 'timer'); if (!state.stopped) after(); };
state.press = (addr, cid, arg) => { if (state.stopped) return { ok: false, fault: state.stopped, ignored: 'stopped' }; const r = player.activate(addr, cid, arg); state.fault(r, 'control'); if (!state.stopped) after(); return r; };
const clipHook = (word) => (addr, clip) => {
if (state.stopped) return { ok: false, fault: state.stopped, ignored: 'stopped' };
const r = player.transaction('test', () => player.runActions(addr || player.scene, [{ [word]: clip }], `test ${word}`));
state.fault(r, 'test');
if (!state.stopped) after();
return r;
};
state.play = clipHook('play');
state.stop = clipHook('stop');
state.boxes = () => {
const o = container.getBoundingClientRect(); const out = {};
for (const el of container.querySelectorAll('[data-hsvg-kind="part"][id]')) {
const b = el.getBoundingClientRect(); const css = window.getComputedStyle(el);
out[el.id.slice(namespace.length)] = { x: b.left - o.left, y: b.top - o.top, width: b.width, height: b.height, shown: b.width > 0 && b.height > 0 && css.display !== 'none' && css.visibility !== 'hidden' };
}
return out;
};
return state;
}

exp.VERSION = __reexport29_0.VERSION; exp.drag = drag;
};
defs[31] = function (exp) { 'use strict'; // engine/v2/src/drawing.mjs
exp.ease = ease; exp.sampleKeys = sampleKeys; exp.narrowLayouts = narrowLayouts;
const { parseXml } = req(32);
const { parseMotion } = req(33);
const { entryKey } = req(15);
const { OWNED_BINDING_KEYS, TEXT_BINDING_KEYS } = req(14);
const drawsBox = (bd) => Object.keys(bd).some(k => Object.hasOwn(OWNED_BINDING_KEYS, k) && !Object.hasOwn(TEXT_BINDING_KEYS, k) && bd[k] && typeof bd[k] === 'object' && !Array.isArray(bd[k]));
const richOf = (bd) => { for (const k of Object.keys(TEXT_BINDING_KEYS)) if (bd[k] && typeof bd[k] === 'object' && !Array.isArray(bd[k])) return bd[k]; return null; };
const { isHex, mixColour, dashOf } = req(34);
const { channelOf, valueOf, wordOf, isMirror } = req(7);
const { routePoint } = req(35);
const fail = (code, msg) => { const e = new Error(msg); e.code = code; throw e; };
const faultCode = (err) => err?.code || (err instanceof RangeError || err?.name === 'InternalError' ? 'E-EVENT-LOOP' : 'E-FORMULA');
const { fitText, drawnState } = req(36);
const { isTierObject, wordingAt, wordingsDown, fieldShown, tierEntry, chooseTier, giveWayRules, badSteps } = req(16);
const { watchArt, bboxOf } = req(11);
const { chooseLayout, shapeMapsOf, aspectsOf, directionOf, pickedLayout, picksFor, resizedBox, sizeValue, nearestSize, viewBoxAspect } = req(17);
const { roleOf, boxOf, recordOf } = req(37);
const { IDENTITY, mul, parseTransform } = req(13);
const clone = (n) => (n.name ? { name: n.name, attrs: { ...n.attrs }, attrOrder: [...n.attrOrder], children: n.children.map(clone) } : { text: n.text });
const PAINT_ATTR = { fill: 'fill', stroke: 'stroke' };
const caseOf = (text, kase, language) => (kase === 'upper' ? text.toLocaleUpperCase(language) : kase === 'lower' ? text.toLocaleLowerCase(language) : text);
let mover = null;
const useMover = (m) => { mover = m; };
const SETTLE_MS = 140;
const NAMED = { linear: null, ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
function ease(e, x, theme) {
if (e === undefined || e === 'linear') return x;
if (e === 'hold') return 0;
if (e === 'theme') return ease(theme?.motion?.easing || 'linear', x);
let c = Array.isArray(e) ? e : NAMED[e];
if (typeof e === 'string' && e.startsWith('cubic-bezier(')) c = e.slice(13, -1).split(',').map(Number);
if (!c) return x;
const [x1, y1, x2, y2] = c;
const bez = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
let lo = 0; let hi = 1;
for (let i = 0; i < 48; i++) { const mid = (lo + hi) / 2; if (bez(mid, x1, x2) < x) lo = mid; else hi = mid; }
return bez((lo + hi) / 2, y1, y2);
}
function sampleKeys(keys, t, valueOf, theme, mix = null) {
if (t <= keys[0][0]) return valueOf(keys[0][1]);
for (let i = 1; i < keys.length; i++) {
const [t1, v1, e] = keys[i];
const [t0, v0] = keys[i - 1];
if (t <= t1) {
const a = valueOf(v0); const b = valueOf(v1);
const x = t1 === t0 ? 1 : (t - t0) / (t1 - t0);
if (mix && (typeof a !== 'number' || typeof b !== 'number')) return mix(a, b, ease(e, x, theme));
if (typeof a !== 'number' || typeof b !== 'number') return e === 'hold' || t < t1 ? a : b;
return a + (b - a) * ease(e, x, theme);
}
}
return valueOf(keys[keys.length - 1][1]);
}
function designScale(svgText, space) {
if (!space) return 1;
const m = /<svg\b[^>]*?\sviewBox\s*=\s*["']([^"']+)["']/.exec(String(svgText || ''));
const v = m ? m[1].trim().split(/[\s,]+/).map(Number) : [];
if (v.length !== 4 || !(v[2] > 0 && v[3] > 0)) return 1;
return Math.min(space.width / v[2], space.height / v[3]);
}
function rootScale(root, space) {
const v = String(root?.attrs?.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
if (!space || v.length !== 4 || !(v[2] > 0 && v[3] > 0)) return 1;
return Math.min(space.width / v[2], space.height / v[3]);
}
function scaleOf(t) {
let k = 1;
for (const [, op, args] of String(t || '').matchAll(/(matrix|scale|translate|rotate|skewX|skewY)\s*\(([^)]*)\)/g)) {
const a = args.trim().split(/[\s,]+/).map(Number);
if (op === 'scale') k *= Math.sqrt(Math.abs(a[0] * (a.length > 1 ? a[1] : a[0])));
else if (op === 'matrix' && a.length === 6) k *= Math.sqrt(Math.abs(a[0] * a[3] - a[1] * a[2]));
}
return Number.isFinite(k) && k > 0 ? k : 1;
}
function transformScale(n) {
let k = 1;
for (let x = n; x && x.name !== 'svg'; x = x.parent) k *= scaleOf(x.attrs?.transform);
return k;
}
function paintPastViewBox(put) { put('overflow', 'visible'); }
function narrowLayouts(layouts, ...docs) {
const list = Array.isArray(layouts) ? layouts : [];
const entries = docs.flatMap(d => (d?.axes || []).filter(a => a?.axis === 'shape' && (a.id ?? 'shape') === 'shape' && a.sizes && typeof a.sizes === 'object'));
const inner = entries[entries.length - 1];
if (!inner) return list;
const keep = list.filter(l => l?.size == null || Object.hasOwn(inner.sizes, l.size));
return keep.length ? keep : list;
}
function fieldOf(bd) { const m = /^\s*\{\{\s*([A-Za-z_][\w.]*)\s*\}\}\s*$/.exec(String(bd?.text ?? '')); return m ? m[1] : null; }
class Drawing {
constructor(engine, opts = {}) {
this.engine = engine;
this.opts = opts;
this.frames = {};
this.choices = {};
this.theme = this.themeOf();
this.faults = [];
watchArt(this);
engine.tierAt = (addr) => (engine.state.blocks[addr] ? this.tierOf(addr).tier : undefined);
}
themeOf() {
const d = this.engine.exp.doc;
const name = this.opts.theme ?? d.theme;
const t = d.themes?.[name] || Object.values(d.themes || {})[0] || {};
const out = t.extends && d.themes?.[t.extends] ? { ...d.themes[t.extends], ...t, colorRoles: { ...d.themes[t.extends].colorRoles, ...t.colorRoles } } : t;
return this.opts.colors && out.colorRoles ? { ...out, colorRoles: { ...out.colorRoles, ...this.opts.colors } } : out;
}
mountScene(sceneId, layoutId, space = null) {
const sc = this.engine.exp.scenes[sceneId];
const drawings = sc.drawings;
const frame = this.planDrawing(sc, layoutId, space) || drawings[layoutId] || drawings.main || Object.values(drawings)[0];
if (!frame) return null;
const root = parseXml(frame.text);
const plan = this.planFrame(sceneId, sc, layoutId, root, space);
this.prefixIds(root, (id) => `${sceneId}__${id}`);
const byLocal = new Map();
this.index(root, byLocal, (id) => id.slice(sceneId.length + 2));
this.frames[sceneId] = { root, byLocal, layout: layoutId, scale: plan ? rootScale(root, space) : designScale(frame.text, space), ...(plan ? { plan } : {}), space };
this.applyTheme(root);
this.applySizes(sceneId, byLocal);
this.mountUses(sceneId, byLocal, layoutId);
this.scene = sceneId;
this.root = root;
this.opts.face?.(this, root);
return root;
}
mountShell(shellId, layoutId, space = null) {
const sh = this.engine.exp.shell;
const frame = this.planDrawing(sh, layoutId, space) || sh.drawings[layoutId] || sh.drawings.main || Object.values(sh.drawings)[0];
if (!frame) return null;
const root = parseXml(frame.text);
const plan = this.planFrame(shellId, sh, layoutId, root, space);
this.prefixIds(root, (id) => `${shellId}__${id}`);
const byLocal = new Map();
this.index(root, byLocal, (id) => id.slice(shellId.length + 2));
this.frames[shellId] = { root, byLocal, layout: layoutId, scale: plan ? rootScale(root, space) : designScale(frame.text, space), ...(plan ? { plan } : {}), space };
this.applyTheme(root);
this.applySizes(shellId, byLocal);
this.mountUses(shellId, byLocal, layoutId);
this.shellId = shellId;
this.root = root;
this.opts.face?.(this, root);
this.slots = {};
const walk = (n) => { if (!n.name) return; if (n.attrs['data-hsvg-slot'] && n.parent !== undefined) this.slots[n.attrs['data-hsvg-slot']] ??= n; n.children.forEach(walk); };
walk(root);
const stageName = Object.entries(sh.doc.slots || {}).find(([, s]) => s.kind === 'stage')?.[0];
const slot = stageName && this.slots[stageName];
if (!slot) { this.faults.push({ code: 'E-SHELL-SLOT', address: shellId, message: `no stage slot ${stageName} drawn in the shell's ${layoutId} frame` }); return root; }
const holder = { name: 'g', attrs: { 'data-player-stage': stageName }, attrOrder: ['data-player-stage'], children: [], parent: slot.parent };
holder.base = { ...holder.attrs };
const siblings = slot.parent.children;
siblings.splice(siblings.indexOf(slot) + 1, 0, holder);
const num = (k) => Number(slot.attrs[k] ?? 0);
this.stage = { name: stageName, node: slot, holder, box: { x: num('x'), y: num('y'), width: num('width'), height: num('height') } };
return root;
}
mountStage(sceneId, layoutId, doc = null, space = null) {
for (const a of Object.keys(this.frames)) if (a !== this.shellId && !a.startsWith(this.shellId + '/')) delete this.frames[a];
const box = space && this.stage?.box;
const t = box && this.opts.stageSizes ? nearestSize(this.opts.stageSizes, space) : null;
const k = t ? space.width / box.width : 1;
this.stageTrue = t;
if (t) space = { width: t.width, height: t.height };
const sc = this.engine.exp.scenes[sceneId];
const frame = this.planDrawing(sc, layoutId, space) || sc.drawings[layoutId] || sc.drawings.main || Object.values(sc.drawings)[0];
if (!frame || !this.stage) return null;
const svg = parseXml(frame.text);
const plan = this.planFrame(sceneId, sc, layoutId, svg, space);
this.prefixIds(svg, (id) => `${sceneId}__${id}`);
const byLocal = new Map();
this.index(svg, byLocal, (id) => id.slice(sceneId.length + 2));
this.frames[sceneId] = { root: svg, byLocal, layout: layoutId, scale: plan ? rootScale(svg, space) : designScale(frame.text, space), ...(plan ? { plan } : {}), space };
this.ladderKey = null;
if (this.fits) for (const k of Object.keys(this.fits)) if (k.startsWith(`${sceneId}#`) || k.startsWith(`${sceneId}/`)) delete this.fits[k];
this.applyTheme(svg);
this.applySizes(sceneId, byLocal);
this.mountUses(sceneId, byLocal, layoutId);
let { x, y, width, height } = this.stage.box;
if (t) {
const w = (t.width * t.scale) / k; const h = (t.height * t.scale) / k;
x += (width - w) / 2; y += (height - h) / 2; width = w; height = h;
}
for (const n of ['xmlns', 'data-hsvg-version', 'width', 'height']) delete svg.attrs[n];
Object.assign(svg.attrs, { x: fmt(x), y: fmt(y), width: fmt(width), height: fmt(height), preserveAspectRatio: 'xMidYMid meet', 'data-player-scene': sceneId });
if (t) svg.attrs['data-player-true-size'] = `${t.width}x${t.height}`;
svg.attrOrder = [...svg.attrOrder.filter(n => n in svg.attrs && !['x', 'y', 'width', 'height', 'preserveAspectRatio', 'data-player-scene', 'data-player-true-size'].includes(n)), 'x', 'y', 'width', 'height', 'preserveAspectRatio', 'data-player-scene', ...(t ? ['data-player-true-size'] : [])];
svg.parent = this.stage.holder;
this.stage.holder.children = [svg];
if (doc && this.stage.holder.dom) this.stage.holder.dom.replaceChildren(this.toDom(doc, svg));
this.scene = sceneId;
return svg;
}
stageSpace() {
const b = this.stage?.box;
if (!b || !(b.width > 0 && b.height > 0) || !this.shellId) return null;
const k = (this.frames[this.shellId]?.scale ?? 1) * transformScale(this.stage.node);
return { width: b.width * k, height: b.height * k };
}
useLayout(address, u, def, slot, addr) {
const e = this.engine;
const parentLayout = this.frames[address]?.layout;
const forced = parentLayout != null && u.layout ? u.layout[parentLayout] ?? null : null;
let space = null;
if (slot.name === 'rect') {
const k = (this.frames[address]?.scale ?? 1) * transformScale(slot);
const w = Number(slot.attrs.width); const h = Number(slot.attrs.height);
if (w > 0 && h > 0) space = { width: w * k, height: h * k, direction: directionOf(e.exp.doc, e.state.ambient?.language) };
}
const maps = shapeMapsOf(def.doc, e.exp.doc);
const input = this.opts.picks ? pickedLayout(def.doc.layouts, picksFor(this.opts.picks, addr), maps) : null;
const c = chooseLayout(def.doc.layouts, space, { forced, input, current: this.opts.layouts?.[addr] ?? null, aspectOf: aspectsOf(def), maps });
return { ...c, space };
}
mountUses(address, byLocal, layoutId) {
const e = this.engine;
const b = e.state.blocks[address];
if (!b) return;
const doc = e.def(address);
for (const u of doc.uses || []) {
const def = e.defs[u.use];
if (!def) continue;
for (const { addr, slot } of this.usePlaces(address, u, byLocal, b)) {
const pick = this.useLayout(address, u, def, slot, addr);
const frame = this.planDrawing(def, pick.id, pick.space) || (pick.id != null && def.drawings[pick.id]) || def.drawings.main || Object.values(def.drawings)[0];
if (!frame) continue;
if (pick.id != null) { this.choices[addr] = { id: pick.id, why: pick.why }; if (this.opts.layouts) this.opts.layouts[addr] = pick.id; }
const svg = parseXml(frame.text);
const ns = (def.doc.id);
const plan = this.planFrame(addr, def, pick.id, svg, pick.space, { ns, use: u });
const mounted = addr.replace(/\[([^\]]*)\]/g, '-$1').split('/').join('__');
this.prefixIds(svg, (id) => (id === ns ? mounted : id.startsWith(ns + '__') ? `${mounted}__${id.slice(ns.length + 2)}` : `${mounted}__${id}`));
svg.attrs['data-player-use'] = mounted; svg.attrOrder.push('data-player-use');
delete svg.attrs.xmlns; delete svg.attrs['data-hsvg-version'];
svg.attrOrder = svg.attrOrder.filter(a => a in svg.attrs);
this.placeUse(svg, slot, (this.opts.namespace || '') + mounted);
const map = new Map();
this.index(svg, map, (id) => (id === mounted ? def.doc.id : id.slice(mounted.length + 2)));
const scale = pick.space ? (plan ? rootScale(svg, pick.space) : designScale(frame.text, pick.space)) : (this.frames[address]?.scale ?? 1) * transformScale(slot);
this.frames[addr] = { root: svg, byLocal: map, layout: pick.id ?? undefined, scale, ...(plan ? { plan } : {}), space: pick.space };
this.applyTheme(svg);
this.applySizes(addr, map);
this.mountUses(addr, map, pick.id);
}
}
}
usePlaces(address, u, byLocal, b) {
const addrs = u.items ? (b.uses.find(x => x.id === u.id)?.keys || []).map(k => `${address}/${u.id}[${k}]`) : [`${address}/${u.id}`];
const cells = this.planCells?.[address]?.[u.id];
if (cells && u.items) return addrs.map((addr, i) => (cells[i] ? { addr, slot: cells[i] } : null)).filter(Boolean);
const nodes = [...byLocal.values()];
const slot = nodes.find(n => n.attrs['data-hsvg-slot'] === u.into);
if (slot) return addrs.map(addr => ({ addr, slot }));
const region = byLocal.get(u.into);
if (boxOf(region?.attrs) === 'repeat' && u.items) {
const slots = region.children.filter(n => n.name && n.attrs['data-hsvg-slot'] !== undefined);
if (addrs.length > slots.length) this.faults.push({ code: 'E-REPEAT-CAPACITY', address, message: `use ${u.id} has ${addrs.length} rows; repeat group ${u.into} has ${slots.length} slots` });
return addrs.slice(0, slots.length).map((addr, i) => ({ addr, slot: slots[i] }));
}
this.faults.push({ code: 'E-PLACE', address, message: `no slot ${u.into} for use ${u.id}` });
return [];
}
placeUse(svg, slot, mounted) {
const vb = String(svg.attrs.viewBox || '').trim().split(/[\s,]+/).map(Number);
const hasBox = vb.length === 4 && vb.every(Number.isFinite) && vb[2] > 0 && vb[3] > 0;
const put = (k, v) => { if (!(k in svg.attrs)) svg.attrOrder.push(k); svg.attrs[k] = String(v); };
paintPastViewBox(put);
if (slot.name === 'rect') {
for (const k of ['x', 'y', 'width', 'height']) put(k, slot.attrs[k] ?? 0);
put('preserveAspectRatio', 'xMidYMid meet');
svg.parent = slot.parent;
const siblings = slot.parent?.children;
if (siblings) siblings.splice(siblings.indexOf(slot) + 1 + siblings.filter(n => n.slotOf === slot).length, 0, svg);
svg.slotOf = slot;
return;
}
if (hasBox) {
const root = svg.children.find(n => n.name && n.attrs.id === mounted && n.attrs['data-hsvg-kind'] === 'component');
const pv = String(root?.attrs['data-hsvg-pivot'] ?? '').trim().split(/[\s,]+/).map(Number);
const [px, py] = pv.length === 2 && pv.every(Number.isFinite) ? pv : [vb[0] + vb[2] / 2, vb[1] + vb[3] / 2];
put('x', fmt(vb[0] - px)); put('y', fmt(vb[1] - py)); put('width', fmt(vb[2])); put('height', fmt(vb[3]));
}
slot.children.push(svg);
svg.mountedIn = slot;
}
solverFor(block) {
if (this.opts.planSolver) return this.opts.planSolver;
const named = (d) => Array.isArray(d?.needs) && d.needs.includes('fit');
return this.engine.planSolver && (named(block?.doc) || named(this.engine.exp.doc)) ? this.engine.planSolver : null;
}
planDrawing(block, layoutId, space) {
const layouts = block?.doc?.layouts || [];
const layout = layouts.find(l => l.id === layoutId);
if (!layout?.layoutPlan || layout.drawing || this.solverFor(block)) return null;
const plan = JSON.stringify(layout.layoutPlan);
const target = space && space.width > 0 && space.height > 0 ? Math.log(space.width / space.height) : 0;
let best = null; let bestD = Infinity;
for (const l of layouts) {
const d = block.drawings?.[l.id];
if (!l.drawing || !d || JSON.stringify(l.layoutPlan) !== plan || !/<metadata>[^<]*"derived"\s*:/.test(d.text)) continue;
const a = viewBoxAspect(d.text);
if (!(a > 0)) continue;
const dist = Math.abs(Math.log(a) - target);
if (dist < bestD - 1e-12) { best = d; bestD = dist; }
}
return best;
}
planFrame(addr, block, layoutId, root, space, { ns = null, use = null } = {}) {
const layout = (block?.doc?.layouts || []).find(l => l.id === layoutId);
const plan = layout?.layoutPlan;
const P = plan ? this.solverFor(block) : null;
if (!P || recordOf(root).derived !== undefined) return null;
if (this.opts.bake && space) space = { ...space, width: Math.round(space.width), height: Math.round(space.height) };
if (this.planCells?.[addr]) delete this.planCells[addr];
const local = (id) => (ns && id.startsWith(`${ns}__`) ? id.slice(ns.length + 2) : id);
const byLocal = new Map();
const walk = (n, parent) => { if (!n.name) return; n.parent = parent; if (n.attrs.id) byLocal.set(local(n.attrs.id), n); n.children.forEach(c => walk(c, n)); };
walk(root, null);
const record = { layout: layoutId, place: plan.place, status: 'incomplete', boxes: [], shares: [], unmet: [] };
(this.plans ??= {})[addr] = record;
const place = byLocal.get(plan.place);
if (!place || place.name !== 'rect') { record.unmet.push({ subject: `place:${plan.place}`, reason: `no rectangle ${plan.place} is drawn in this frame` }); return record; }
let rootBox = P.measure(place);
const vb = P.viewBoxOf(root);
if (!layout.drawing && space && vb) {
const grown = P.grownViewBox(vb, space);
putAttr(root, 'viewBox', [grown.x, grown.y, grown.width, grown.height].map(fmt).join(' '));
const pb = P.grownPlace(rootBox, vb, grown);
if (JSON.stringify(pb) !== JSON.stringify(rootBox)) {
const lb = P.mapBox(P.invert(P.parentWorld(place)) || P.IDENTITY, pb);
for (const k of ['x', 'y', 'width', 'height']) putAttr(place, k, fmt(lb[k]));
rootBox = pb;
}
record.viewBox = grown;
}
const doc = block.doc;
const design = rootScale(root, space);
const measured = new Map();
const item = (address, cell) => {
if (measured.has(address)) return measured.get(address);
const r = P.resolveItem(address, { byLocal, doc });
let out = null;
if (r?.kind === 'part') { const fb = P.isText(r.node) ? this.planFitBoxes(doc, byLocal, local, r.node, measured, false)[0] : null; out = { kind: 'part', node: r.node, box: (fb && P.measure(fb)) || P.measure(r.node), text: P.isText(r.node) }; }
else if (r) {
const u = r.kind === 'use' ? r.use : (doc.uses || []).find(x => x.into === r.node.attrs['data-hsvg-slot']);
const def = u && this.engine.defs[u.use];
const slot = r.kind === 'slot' ? r.node : (u && !u.items ? [...byLocal.values()].find(n => n.attrs['data-hsvg-slot'] === u.into) : null);
const own = def && this.planUseBox(def, cell, design);
if (own) out = { kind: 'slot', slot, use: u, key: r.key ?? null, box: own, picture: true };
}
measured.set(address, out);
return out;
};
const state = this.engine.state.blocks[addr];
const repeat = (name) => (state?.uses?.find(x => x.id === name)?.keys || []).map(k => `use:${name}[${k}]`);
const shares = {};
for (const id of Array.isArray(use?.locks) ? use.locks : []) shares[id] = { locked: true };
for (const [id, value] of Object.entries(this.opts.shares?.[addr] || {})) shares[id] = { ...shares[id], value };
const r = P.solve(plan, { root: rootBox, item, repeat, shares, spacing: this.theme.spacing, direction: directionOf(this.engine.exp.doc, this.engine.state.ambient?.language), budget: this.opts.planBudget });
Object.assign(record, { status: r.status, boxes: r.boxes, shares: r.shares, unmet: r.unmet, scale: r.scale, steps: r.steps, measurer: r.measurer });
let clips = 0;
const clipId = () => { clips++; return ns ? `${ns}__plan-clip-${clips}` : `plan-clip-${clips}`; };
for (const b of r.boxes) {
const m = measured.get(b.item);
if (m?.kind === 'part') this.placePlanPart(P, m.node, m.box, b, clipId, this.planFitBoxes(doc, byLocal, local, m.node, measured));
else if (m?.kind === 'slot') {
const slot = m.use?.items ? this.planCell(addr, place, m.use.id) : m.slot;
if (slot) this.placePlanSlot(P, slot, b, clipId);
else record.unmet.push({ subject: b.item, reason: 'a use item needs a <rect> slot' });
}
}
if (record.unmet.length) record.status = 'incomplete';
record.key = JSON.stringify([record.viewBox ?? null, r.boxes.map(b => [b.item, b.box, b.clip])]);
if (this.opts.bake) this.opts.bake.push({ address: addr, block, layoutId, space, record, text: this.derivedText(root, space) });
return record;
}
planUseBox(def, cell, design) {
const space = { width: cell.width * design, height: cell.height * design };
const c = chooseLayout(def.doc.layouts, space.width > 0 && space.height > 0 ? space : null, { aspectOf: aspectsOf(def), maps: shapeMapsOf(def.doc, this.engine.exp.doc) });
const l = (def.doc.layouts || []).find(x => x.id === c.id);
if (l && l.layoutPlan && !l.drawing) return { x: 0, y: 0, width: cell.width || 1, height: cell.height || 1 };
const text = (c.id != null && def.drawings[c.id]?.text) || def.drawings.main?.text || Object.values(def.drawings)[0]?.text;
const v = /<svg\b[^>]*?\sviewBox\s*=\s*["']([^"']+)["']/.exec(String(text || ''));
const n = v ? v[1].trim().split(/[\s,]+/).map(Number) : [];
return n.length === 4 && n[2] > 0 && n[3] > 0 ? { x: n[0], y: n[1], width: n[2], height: n[3] } : null;
}
placePlanPart(P, node, mbox, b, clipId, fitBoxes = []) {
const [sx, sy] = b.scale;
const M = [sx, 0, 0, sy, b.box.x - sx * mbox.x, b.box.y - sy * mbox.y];
for (const n of [node, ...fitBoxes]) {
const pw = P.parentWorld(n);
const own = P.parseTransform(n.attrs.transform);
const t = P.mul(P.mul(P.mul(P.invert(pw) || P.IDENTITY, M), pw), own);
putAttr(n, 'transform', `matrix(${t.map(fmt).join(' ')})`);
}
if (b.clip) this.planClip(P, node, b.clip, clipId);
}
planFitBoxes(doc, byLocal, local, node, measured, mark = true) {
const id = node.attrs.id ? local(node.attrs.id) : null;
if (!id) return [];
const items = new Set([...measured.values()].filter(Boolean).map(m => m.node || m.slot));
const done = (measured.fitMoved ??= new Set());
const out = [];
for (const bd of doc?.bindings || []) {
if (bd?.target !== id || typeof bd.fit?.box !== 'string') continue;
const r = byLocal.get(bd.fit.box);
if (!r || r === node || items.has(r) || done.has(r) || out.includes(r)) continue;
if (mark) done.add(r);
out.push(r);
}
return out;
}
placePlanSlot(P, slot, b, clipId) {
const lb = P.mapBox(P.invert(P.parentWorld(slot)) || P.IDENTITY, b.box);
for (const k of ['x', 'y', 'width', 'height']) putAttr(slot, k, fmt(lb[k]));
if (b.clip) this.planClip(P, slot, b.clip, clipId);
}
planClip(P, node, clip, clipId) {
const parent = node.parent;
if (!parent) return;
const lb = P.mapBox(P.invert(P.worldOf(parent)) || P.IDENTITY, clip);
const id = clipId();
const rect = { name: 'rect', attrs: { x: fmt(lb.x), y: fmt(lb.y), width: fmt(lb.width), height: fmt(lb.height) }, attrOrder: ['x', 'y', 'width', 'height'], children: [] };
const cp = { name: 'clipPath', attrs: { id }, attrOrder: ['id'], children: [rect] };
const defs = { name: 'defs', attrs: {}, attrOrder: [], children: [cp] };
const g = { name: 'g', attrs: { 'clip-path': `url(#${id})` }, attrOrder: ['clip-path'], children: [defs, node] };
parent.children.splice(parent.children.indexOf(node), 1, g);
g.parent = parent; defs.parent = g; cp.parent = defs; rect.parent = cp; node.parent = g;
}
planCell(addr, place, useId) {
const list = (((this.planCells ??= {})[addr] ??= {})[useId] ??= []);
const cell = { name: 'rect', attrs: { fill: 'none' }, attrOrder: ['fill'], children: [], parent: place.parent };
const all = Object.values(this.planCells[addr]).flat();
const sib = place.parent.children;
sib.splice(sib.indexOf(place) + 1 + all.length, 0, cell);
list.push(cell);
return cell;
}
derivedText(root, space) {
const out = clone(root);
const v = String(out.attrs.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
if (!space || v.length !== 4) return this.serialize(out);
const W = Math.round(space.width); const H = Math.round(space.height);
const k = Math.min(W / v[2], H / v[3]);
const m = [k, 0, 0, k, (W - v[2] * k) / 2 - v[0] * k, (H - v[3] * k) / 2 - v[1] * k];
putAttr(out, 'viewBox', `0 0 ${W} ${H}`); putAttr(out, 'width', String(W)); putAttr(out, 'height', String(H));
out.children = [{ name: 'metadata', attrs: {}, attrOrder: [], children: [{ text: JSON.stringify({ ...recordOf(out), derived: 'derived' }) }] }, ...out.children.filter(c => c.name !== 'metadata')];
const kids = out.children.filter(c => c.name);
const blockRoot = kids.length === kids.filter(c => ['title', 'desc', 'metadata'].includes(c.name)).length + 1 && kids.find(c => c.name === 'g' && c.attrs['data-hsvg-kind'] === 'component');
const isIdentity = m.every((x, i) => Math.abs(x - [1, 0, 0, 1, 0, 0][i]) < 1e-9);
if (isIdentity) return this.serialize(out);
const host = blockRoot || out;
const keep = host.children.filter(c => c.name && ['title', 'desc', 'metadata'].includes(c.name));
const wrap = { name: 'g', attrs: { transform: `matrix(${m.map(fmt).join(' ')})` }, attrOrder: ['transform'], children: host.children.filter(c => !keep.includes(c)) };
host.children = [...keep, wrap];
return this.serialize(out);
}
prefixIds(root, f) {
const map = {};
const walk = (n) => { if (!n.name) return; if (n.attrs.id) { map[n.attrs.id] = (this.opts.namespace || '') + f(n.attrs.id); n.attrs.id = map[n.attrs.id]; } n.children.forEach(walk); };
walk(root);
const fix = (n) => {
if (!n.name) return;
for (const k of ['href', 'xlink:href', 'fill', 'stroke', 'clip-path', 'mask', 'filter', 'style', 'marker-start', 'marker-mid', 'marker-end']) {
if (n.attrs[k]) n.attrs[k] = n.attrs[k].replace(/#([A-Za-z_][\w.-]*)/g, (m, id) => (map[id] ? `#${map[id]}` : m));
}
for (const k of ['aria-labelledby', 'aria-describedby']) if (n.attrs[k]) n.attrs[k] = n.attrs[k].split(/\s+/).map(id => map[id] || id).join(' ');
if (n.attrs['data-hsvg-follow'] && map[n.attrs['data-hsvg-follow']]) n.attrs['data-hsvg-follow'] = map[n.attrs['data-hsvg-follow']];
n.children.forEach(fix);
};
fix(root);
}
index(root, map, local) {
const walk = (n, parent) => {
if (!n.name) return;
n.parent = parent;
n.base = { ...n.attrs };
if (n.attrs.id) map.set(local(n.attrs.id.slice((this.opts.namespace || '').length)), n);
n.children.forEach(c => walk(c, n));
};
walk(root, null);
}
applyTheme(root) {
const roles = this.theme.colorRoles || {};
const walk = (n) => {
if (!n.name) return;
const r = n.attrs['data-hsvg-color'];
if (r) for (const part of r.trim().split(/\s+/)) {
const [paint, role] = part.includes(':') ? part.split(':') : ['fill', part];
if (typeof role === 'string' && Object.hasOwn(roles, role) && roles[role]) this.set(n, PAINT_ATTR[paint], roles[role]);
}
n.children.forEach(walk);
};
walk(root);
}
roleColour(role) {
const roles = this.theme.colorRoles;
if (typeof role !== 'string' || !roles || !Object.hasOwn(roles, role)) return null;
return typeof roles[role] === 'string' ? roles[role] : null;
}
sizeBox(addr, byLocal, bd) {
const n = byLocal.get(bd.target);
if (!n) return null;
if (n.name !== 'rect' || (n.attrs['data-hsvg-slot'] === undefined && boxOf(n.attrs) === null)) {
fail('E-PLACE', `a scale as a box sizes a <rect> slot or fit box; ${bd.target} is ${n.name === 'rect' ? 'a <rect> with no data-hsvg-slot or data-hsvg-fit mark' : `a <${n.name}>`}`);
}
const num = (k) => Number(n.base?.[k] ?? n.attrs[k] ?? 0);
n.drawnBox ??= { x: num('x'), y: num('y'), width: num('width'), height: num('height') };
return { n, box: resizedBox(n.drawnBox, sizeValue(this.val(addr, bd.scale)), bd.anchor) };
}
sizeBindings(addr) { return (this.engine.def(addr)?.bindings || []).filter(b => b && typeof b === 'object' && 'scale' in b && b.as === 'box'); }
applySizes(addr, byLocal) {
for (const bd of this.sizeBindings(addr)) {
try {
const r = this.sizeBox(addr, byLocal, bd);
if (!r) continue;
this.writeBox(r.n, r.box);
this.opts.onSpace?.(addr, bd.target, r.box);
} catch (err) { this.faults.push({ code: faultCode(err), address: addr, message: `binding ${this.bkey(addr, bd)}: ${err.message}` }); }
}
}
writeBox(n, box) { for (const k of ['x', 'y', 'width', 'height']) this.set(n, k, fmt(box[k])); }
paintSizes(addr, f) {
for (const bd of this.sizeBindings(addr)) {
try {
const r = this.sizeBox(addr, f.byLocal, bd);
if (!r) continue;
const { n, box } = r;
if (['x', 'y', 'width', 'height'].every(k => n.attrs[k] === fmt(box[k]))) continue;
this.writeBox(n, box);
for (const x of n.parent?.children || []) if (x.slotOf === n) this.writeBox(x, box);
if (this.stage?.node === n) {
this.stage.box = { ...box };
const sc = this.stage.holder.children[0];
if (sc) this.writeBox(sc, box);
}
for (const t of this.engine.def(addr)?.bindings || []) if (t?.fit?.box === bd.target) { const tn = f.byLocal.get(t.target); if (tn) tn.fitText = null; }
this.resized.push({ address: addr, target: bd.target, box });
this.opts.onSpace?.(addr, bd.target, box);
} catch (err) { this.faults.push({ code: faultCode(err), address: addr, message: `binding ${this.bkey(addr, bd)}: ${err.message}` }); }
}
}
set(n, k, v) {
const batch = this.batch;
if (v === undefined || v === null) {
if (!(k in n.attrs)) return;
if (batch && n.dom) this.noteBatch(n, k);
delete n.attrs[k]; n.attrOrder = n.attrOrder.filter(x => x !== k);
if (!batch) n.dom?.removeAttribute(k);
return;
}
const s = String(v);
if (n.attrs[k] === s) return;
if (batch && n.dom) this.noteBatch(n, k);
if (!(k in n.attrs)) n.attrOrder.push(k);
n.attrs[k] = s;
if (!batch) n.dom?.setAttribute(k, s);
}
noteBatch(n, k) {
let m = this.batch.get(n);
if (!m) this.batch.set(n, (m = new Map()));
if (!m.has(k)) m.set(k, n.attrs[k]);
}
flush() {
const batch = this.batch;
this.batch = null;
if (!batch) return;
for (const [n, m] of batch) for (const [k, was] of m) {
const v = n.attrs[k];
if (v === was) continue;
if (v === undefined) n.dom.removeAttribute(k); else n.dom.setAttribute(k, v);
}
}
fitBinding(addr, f, n, bd, text) {
if (n.fitText === text) return;
const region = f.byLocal.get(bd.fit.box);
if (!region?.dom) { if (n.fitText !== text) this.faults.push({ code: 'E-REF-UNKNOWN', address: addr, message: `fit ${this.bkey(addr, bd)}: no box ${bd.fit.box} in this frame` }); this.setText(n, text); n.fitText = text; return; }
n.drawnFit ??= drawnState(n.dom);
const out = fitText(n.dom, region.dom, text, bd.fit, n.drawnFit);
if (!out) return;
n.fitText = text;
n.children = [{ text }];
(this.fits ??= {})[`${addr}#${this.bkey(addr, bd)}`] = out;
(this.fitRaw ??= {})[`${addr}#${this.bkey(addr, bd)}`] = out;
}
bakedText(addr, f, n, bd, wordings, optional) {
if (recordOf(f.root).derived !== 'derived' || this.needsFit(addr)) return false;
if (!this.giveWayAll().some(({ rule, at }) => ['fits', 'limit'].includes(rule.kind) && [].concat(rule.subject ?? []).some(x => typeof x === 'string' && this.namesText(x, at, addr, bd, n)))) return false;
n.baked ??= { text: n.children.map(c => c.text ?? '').join(''), hidden: n.attrs.display === 'none', px: Number(n.attrs['font-size']) || undefined };
const plain = (x) => String(x ?? '').replace(/\s+/g, ' ').trim();
const key = `${addr}#${this.bkey(addr, bd)}`;
const field = fieldOf(bd);
const read = (text, outcome) => { ((this.bakedTexts ??= {})[addr] ??= {})[this.bkey(addr, bd)] = { field, binding: this.bkey(addr, bd), text, px: n.baked.px ?? null, lines: text ? 1 : 0, outcome }; };
if (n.baked.hidden && optional) { this.setText(n, ''); (this.fits ??= {})[key] = 'fitted'; read('', 'removed'); return true; }
if (!wordings.some(w => plain(w) === plain(n.baked.text))) return false;
read(n.baked.text, plain(n.baked.text) === plain(wordings[0]) && !n.baked.px ? 'fitted' : 'given-way');
if (n.dom) this.fitBinding(addr, f, n, { ...bd, fit: { ...bd.fit, ...(n.baked.px ? { fontPx: n.baked.px } : {}) } }, n.baked.text);
else this.setText(n, n.baked.text);
return true;
}
docsUp(addr) {
const e = this.engine; const out = [];
for (let a = addr; a; a = a.includes('/') ? a.slice(0, a.lastIndexOf('/')) : null) { const d = e.def(a); if (d && !out.includes(d)) out.push(d); }
if (!out.includes(e.exp.doc)) out.push(e.exp.doc);
return out;
}
tierOf(addr) {
if (this.tiers?.[addr]) return this.tiers[addr];
const e = this.engine;
const doc = e.def(addr);
const parent = addr.includes('/') ? addr.slice(0, addr.lastIndexOf('/')) : null;
const own = tierEntry([doc]);
let r;
if (!own && parent) r = this.tierOf(parent);
else {
const entry = own || tierEntry([e.exp.doc]);
const space = this.frames[addr]?.space ?? null;
r = chooseTier(entry, { space, maps: shapeMapsOf(doc, e.exp.doc), valueOf: (name) => this.inputValue(addr, name) });
}
(this.tiers ??= {})[addr] = r;
return r;
}
inputValue(addr, name) {
const st = this.engine.state.blocks;
for (const b of [st[addr], st.experience]) for (const k of ['inputs', 'values']) if (b?.[k] && Object.hasOwn(b[k], name)) return b[k][name];
return undefined;
}
tierText(addr, bd) {
const field = fieldOf(bd);
if (!field) return null;
const e = this.engine;
const doc = e.def(addr);
const decl = doc?.inputs?.[field] ?? (doc?.kind === 'scene' || doc?.kind === 'shell' ? e.exp.doc.inputs?.[field] : undefined);
const raw = this.rawField(addr, field);
if (!raw && !(decl?.tier && decl.required === false)) return null;
const { tier } = this.tierOf(addr);
const optional = decl?.required === false;
if (decl && !fieldShown(decl, tier)) return { text: '', wordings: [''], field, optional };
if (!raw) return null;
const lang = (w) => (w !== null && typeof w === 'object' ? e.literalWith(w) : w);
return { text: String(lang(wordingAt(raw, tier)) ?? ''), wordings: wordingsDown(raw, tier).map(w => String(lang(w) ?? '')), field, optional };
}
rawField(addr, name) {
const e = this.engine;
const b = e.state.blocks[addr];
const v = b?.inputs?.[name];
if (isTierObject(v)) return v;
const cut = addr.lastIndexOf('/');
if (cut > 0) {
const u = e.def(addr.slice(0, cut))?.uses?.find(x => x.id === addr.slice(cut + 1).replace(/\[[^\]]*\]$/, ''));
const lit = u?.with?.[name];
if (isTierObject(lit) && v === e.literalWith(lit)) return lit;
}
if (!(b?.inputs && Object.hasOwn(b.inputs, name))) { const x = e.state.blocks.experience?.inputs?.[name]; if (isTierObject(x)) return x; }
return null;
}
needsFit(addr) { return this.docsUp(addr).some(d => Array.isArray(d.needs) && d.needs.includes('fit')); }
giveWayAll() {
if (this.giveWayRulesNow) return this.giveWayRulesNow;
const e = this.engine; const out = [];
const top = this.scene;
if (top) for (const rule of giveWayRules([e.exp.doc])) out.push({ rule, at: top });
for (const addr of Object.keys(this.frames)) for (const rule of giveWayRules([e.def(addr)])) out.push({ rule, at: addr });
return (this.giveWayRulesNow = out.filter(x => !badSteps(x.rule).length));
}
namesText(subject, at, addr, bd, n) {
const field = fieldOf(bd);
const rel = addr === at ? '' : addr.startsWith(at + '/') ? addr.slice(at.length + 1) : null;
if (rel === null) return false;
const useId = rel.split('/')[0].replace(/\[[^\]]*\]$/, '');
const [form, name] = [subject.slice(0, subject.indexOf(':')), subject.slice(subject.indexOf(':') + 1)];
if (form === 'field') return rel === '' ? name === field || name === `${this.engine.def(at)?.id}.${field}` : !rel.includes('/') && name === `${useId}.${field}`;
if (form === 'part') return rel === '' && name === bd.target;
if (form === 'use') return rel !== '' && name === useId;
if (form === 'role') { for (let x = n; x; x = x.parent) if (roleOf(x.attrs) === name) return true; }
return false;
}
ladderRulesOf(addr, bd, n) { const lad = this.engine.caps?.drawing('ladder'); return lad ? lad.rulesOf(this, addr, bd, n) : null; }
giveWay(pending) { this.engine.caps?.drawing('ladder')?.giveWay(this, pending); }
unitPx(addr, n) { return (this.frames[addr]?.scale ?? 1) * transformScale(n); }
layoutValue() {
const out = {};
for (const addr of Object.keys(this.frames).sort()) {
const f = this.frames[addr];
const lr = this.ladder?.[addr];
out[addr] = { frame: f.layout ?? null, tier: lr?.tier ?? this.tierOf(addr).tier, steps: (lr?.steps || []).map(u => u.step).filter(x => typeof x === 'string') };
}
return out;
}
bakedLadder() {
for (const [addr, f] of Object.entries(this.frames)) {
const rec = recordOf(f.root); const marks = rec.derived === 'derived' ? rec.steps : undefined;
const texts = Object.values(this.bakedTexts?.[addr] || {});
if (marks === undefined && !texts.length) continue;
const steps = [];
for (const m of String(marks ?? '').split(/\s+/).filter(Boolean)) {
const at = m.indexOf(':'); const rule = m.slice(0, at); const step = m.slice(at + 1);
const last = steps[steps.length - 1];
if (last && last.rule === rule && last.step === step) last.times++; else steps.push({ rule, step, times: 1 });
}
(this.ladder ??= {})[addr] = { tier: this.tierOf(addr).tier, tierWhy: this.tierOf(addr).why, steps, texts, baked: true };
}
}
ladderRuns() {
for (const { addr, result } of Object.values(this.runsLadder || {})) {
if (!this.frames[addr]) continue;
const r = (this.ladder ??= {})[addr] ??= { tier: this.tierOf(addr).tier, tierWhy: this.tierOf(addr).why, steps: [], texts: [] };
r.texts = [...r.texts.filter(t => t.binding !== result.binding), result];
}
}
bkey(addr, entry) { return entryKey(this.engine.def(addr), entry); }
fitDom(key) {
const at = key.lastIndexOf('#'); const addr = key.slice(0, at); const id = key.slice(at + 1);
const bd = (this.engine.def(addr)?.bindings || []).find(b => this.bkey(addr, b) === id);
return bd ? this.frames[addr]?.byLocal.get(bd.target)?.dom ?? null : null;
}
iconOf(id) {
if (!this.iconSyms) {
this.iconSyms = {};
for (const [name, text] of Object.entries(this.engine.exp.iconSets || {})) {
const syms = {}; let root; try { root = parseXml(text); } catch { continue; }
(function walk(x) { if (!x.name) return; if (x.name === 'symbol' && roleOf(x.attrs) === 'icon' && x.attrs.id) syms[x.attrs.id] = x; x.children.forEach(walk); })(root);
this.iconSyms[name] = syms;
}
}
const sets = Object.keys(this.iconSyms); const t = this.theme?.icons;
for (const name of t && this.iconSyms[t] ? [t, ...sets.filter(s => s !== t)] : sets) if (this.iconSyms[name][id]) return this.iconSyms[name][id];
return null;
}
paintIcon(n, id) {
if (n.iconShown === id) return;
n.iconShown = id;
n.iconDrawn ??= { kids: n.children, viewBox: n.attrs.viewBox };
const sym = typeof id === 'string' ? this.iconOf(id) : null;
const copy = (x) => (x.name ? { name: x.name, attrs: Object.fromEntries(Object.entries(x.attrs).filter(([k]) => k !== 'id')), attrOrder: x.attrOrder.filter(k => k !== 'id'), children: x.children.map(copy) } : { text: x.text });
this.set(n, 'viewBox', sym ? sym.attrs.viewBox ?? n.iconDrawn.viewBox : n.iconDrawn.viewBox);
this.setChildren(n, sym ? sym.children.map(copy) : n.iconDrawn.kids);
}
setChildren(n, kids) {
if (!kids.length && !n.children.length) return;
n.children = kids;
if (n.dom) n.dom.replaceChildren(...kids.map(k => this.toDom(n.dom.ownerDocument, k)));
}
setText(n, text) {
if (n.children.length === 1 && n.children[0].text === text) return;
n.children = [{ text }];
if (n.dom) n.dom.textContent = text;
}
richText(addr) {
const part = this.engine.caps?.drawing('rich-text');
if (!part) fail('E-NEEDS-MISSING', 'runs and flow need the rich-text capability (needs: ["rich-text"])');
return part;
}
names(addr, f, doc) {
if (!f.root?.dom) return;
const controls = f.controlTargets ??= new Set(Object.values(doc.controls || {}).flatMap(c => [c?.target, ...Object.values(c?.options || {}).map(o => o?.target)]));
const dom = (n, k, v) => { if (!n.dom) return; if (v === null) n.dom.removeAttribute(k); else if (n.dom.getAttribute(k) !== v) n.dom.setAttribute(k, v); };
if (!f.named) {
f.named = [];
for (const [id, n] of f.byLocal) {
if (controls.has(id)) continue;
if (roleOf(n.attrs) === 'feedback') dom(n, 'aria-live', 'polite');
if (n.attrs['data-hsvg-label'] !== undefined) f.named.push([n, null]);
}
for (const bd of doc.bindings || []) if (typeof bd.label === 'string' && !drawsBox(bd) && !controls.has(bd.target) && f.byLocal.get(bd.target)) f.named.push([f.byLocal.get(bd.target), bd]);
}
const targets = this.targetDoms();
const holds = (el) => targets.some(t => t !== el && el.contains?.(t));
const grouped = (el) => el?.getAttribute('data-hsvg-group') != null || el?.getAttribute('aria-modal') != null;
const root = f.root.dom;
if (!grouped(root) && !targets.includes(root) && (holds(root) || root.getAttribute('role') != null)) dom(f.root, 'role', holds(root) ? 'group' : null);
for (const [n, bd] of f.named) {
if (grouped(n.dom)) continue;
let name = n.attrs['data-hsvg-label'];
if (bd) { try { name = this.engine.template(addr, bd.label); } catch (err) { this.faults.push({ code: faultCode(err), address: addr, message: `binding ${this.bkey(addr, bd)}: ${err.message}` }); continue; } }
dom(n, 'role', n.dom && holds(n.dom) ? 'group' : 'img'); dom(n, 'aria-label', String(name));
}
}
targetDoms() {
if (this.targetsNow) return this.targetsNow;
const list = [];
for (const [a, g] of Object.entries(this.frames)) {
for (const c of Object.values(this.engine.def(a)?.controls || {})) {
for (const t of [c?.target, ...Object.values(c?.options || {}).map(o => o?.target)]) { const d = g.byLocal.get(t)?.dom; if (d) list.push(d); }
}
}
return (this.targetsNow = list);
}
paint(dirty = null) {
const e = this.engine;
const now = e.state.now;
const channels = new Map();
let rec = null;
const put = (n, ch, v) => { rec?.push([n, ch, v]); if (!channels.has(n)) channels.set(n, {}); channels.get(n)[ch] = v; };
const particles = new Map();
const full = !dirty || dirty === 'all' || !this.memo;
this.targetsNow = null;
if (full) this.memo = {};
const mouths = new Set((e.mouthLooks || []).map(ml => ml.address));
const kept = (addr) => !full && !dirty.has(addr) && !this.live?.has(addr) && !mouths.has(addr) && this.memo[addr] !== undefined;
const live = new Set();
this.resized = [];
for (const [addr, f] of Object.entries(this.frames)) if (!kept(addr)) this.paintSizes(addr, f);
const pending = [];
if (full) this.tiers = {}; else for (const addr of Object.keys(this.tiers || {})) if (!kept(addr)) delete this.tiers[addr];
this.giveWayRulesNow = null;
for (const [addr, f] of Object.entries(this.frames)) {
const b = e.state.blocks[addr];
if (!b) continue;
if (kept(addr)) {
const m = this.memo[addr];
for (const [n, ch, v] of m.puts) put(n, ch, v);
for (const [g, kids] of m.particles) particles.set(g, [...(particles.get(g) || []), ...kids]);
continue;
}
const memo = { puts: [], particles: [] };
this.memo[addr] = memo;
rec = memo.puts;
e.timeRead = false;
const hadPending = pending.length;
const doc = e.def(addr);
const runs = Object.entries(b.clips || {}).sort(([, x], [, y]) => (y.keptAt !== undefined) - (x.keptAt !== undefined));
for (const [cid, run] of runs) {
const clip = doc.clips?.[cid];
if (!clip) continue;
if (this.handoff?.takes(addr, cid, f, memo)) continue;
if (this.clipRunning(clip, run, now)) live.add(addr);
const t = this.clipTime(clip, run, run.keptAt ?? now);
for (const tr of clip.tracks) {
const targets = [[tr.target, 0], ...((tr.stagger?.targets || []).map((x, i) => [x, (i + 1) * tr.stagger.eachMs]))];
const ch = channelOf(tr);
const pw = ch ? null : e.caps?.paint(tr.channel);
for (const [target, delay] of targets) {
const n = f.byLocal.get(target);
if (!n) continue;
if (run.dropped?.includes(`${target}|${ch}`)) continue;
try {
const mix = MOTION.has(ch) ? this.motionMix(ch) : null;
const v = sampleKeys(tr.keys, t - delay, (x) => (typeof x === 'string' ? this.val(addr, x) : x), this.theme, mix);
if (pw) this.addonPut(pw, addr, n, v, put); else if (MOTION.has(ch)) this.motionPut(f, n, ch, v, tr, put, addr); else put(n, ch, v);
} catch (err) { this.faults.push({ code: faultCode(err), address: addr, message: `clip ${cid}, track ${this.bkey(addr, tr)}: ${err.message}` }); }
}
}
}
this.names(addr, f, doc);
for (const bd of doc.bindings || []) {
const n = f.byLocal.get(bd.target);
if (!n) continue;
try {
const rich = richOf(bd);
if (rich && rich.runs === undefined) this.richText(addr).paintRuns(this, addr, f, n, { ...bd, ...rich, runs: [{ text: rich.text ?? '' }] });
else if (rich) this.richText(addr).paintRuns(this, addr, f, n, { ...bd, ...rich });
else if ('text' in bd) {
const tt = this.tierText(addr, bd);
const written = tt ? tt.text : e.bound(addr, bd.text, 1);
const t = caseOf(written, bd.case, e.state.ambient?.language || e.exp.doc.language || 'en');
if (bd.case) this.set(n, 'aria-label', t === written ? undefined : written);
const rules = bd.fit && n.dom ? this.ladderRulesOf(addr, bd, n) : null;
if (rules) pending.push({ addr, f, n, bd, field: tt?.field ?? fieldOf(bd), wordings: tt ? tt.wordings : [t], optional: tt ? tt.optional : false, rules });
else if (bd.fit && this.bakedText(addr, f, n, bd, tt ? tt.wordings : [t], tt?.optional ?? false)) {   }
else if (bd.fit && n.dom) this.fitBinding(addr, f, n, bd, t); else this.setText(n, t);
}
else if ('visible' in bd) put(n, 'visible', this.val(addr, bd.visible));
else if ('variant' in bd) {
const as = bd.as ?? 'drawn';
if (as === 'drawn') put(n, 'look', this.val(addr, bd.variant));
else if (as === 'icon') this.paintIcon(n, this.val(addr, bd.variant));
const v = as === 'picture' && this.val(addr, bd.variant); const u = typeof v === 'string' && v.startsWith('host:') && e.hostPictures?.[v.slice(5)];
if (u) { if (n.name !== 'image') fail('E-PLACE', `a picture place is an <image>; ${bd.target} is a <${n.name}>`); put(n, 'picture', u); }
}
else if ('draw' in bd && bd.as === 'points') this.paintPoints(f, n, bd, this.still(addr, () => this.val(addr, bd.draw)));
else if ('color' in bd && (bd.as ?? 'marked') === 'marked') { const c = this.roleColour(this.val(addr, bd.color)); if (c) this.paintRole(n, bd.role, c); }
else if (e.caps?.paint(wordOf(bd))) this.addonPut(e.caps.paint(wordOf(bd)), addr, n, this.glided(addr, bd, this.still(addr, () => this.val(addr, valueOf(bd))), now, live), put);
else if (channelOf(bd)) {
const ch = channelOf(bd); const v = this.glided(addr, bd, isMirror(bd) ? this.val(addr, bd.scale) : this.still(addr, () => this.val(addr, valueOf(bd))), now, live);
if (ch !== 'look' && !MOTION.has(ch) && (typeof v !== 'number' || !Number.isFinite(v))) fail('E-TYPE', `${ch} ${JSON.stringify(v)} is not a number`);
if (MOTION.has(ch)) this.motionPut(f, n, ch, v, bd, put, addr); else put(n, ch, v);
}
} catch (err) { this.faults.push({ code: faultCode(err), address: addr, message: `binding ${this.bkey(addr, bd)}: ${err.message}` }); }
}
(this.opts.mover || mover)?.(this, addr, f, put);
for (const ml of e.mouthLooks || []) {
if (ml.address !== addr) continue;
const n = f.byLocal.get(ml.target);
if (!n) continue;
put(n, ml.channel || 'look', ml.channel ? ml.value : ml.look);
if (!ml.channel && ml.from && ml.from !== ml.look && ml.mix < 1) put(n, 'lookBlend', { from: ml.from, mix: Math.max(0, ml.mix) });
}
const fx = e.caps?.drawing('effects');
for (const { effect, run } of fx ? e.particlesNow(addr) : []) {
const g = f.byLocal.get(run.target); const src = f.byLocal.get(run.source);
if (!g || !src) { this.faults.push({ code: 'E-REF-UNKNOWN', address: addr, message: `effect ${effect}: no part ${g ? run.source : run.target}` }); continue; }
const pivot = src.attrs['data-hsvg-pivot'] || '0 0';
const kids = fx.liveCopies(run, now, parseMotion(src.attrs['data-hsvg-motion'])).map(c => ({ name: 'use', attrs: { href: `#${src.attrs.id}`, transform: `translate(${fmt(c.x)} ${fmt(c.y)}) rotate(${fmt(c.rotate)} ${pivot})`, opacity: fmt(c.opacity) }, attrOrder: ['href', 'transform', 'opacity'], children: [] }));
particles.set(g, [...(particles.get(g) || []), ...kids]);
memo.particles.push([g, kids]);
live.add(addr);
}
for (const body of Object.values(b.physics?.bodies || {})) {
const n = f.byLocal.get(body.target);
if (!n) continue;
const reduced = e.state.ambient.reducedMotion;
put(n, 'translate-x', reduced ? body.rest[0] : body.x);
put(n, 'translate-y', reduced ? body.rest[1] : body.y);
live.add(addr);
}
if (e.timeRead || pending.length > hadPending || mouths.has(addr)) live.add(addr);
rec = null;
}
this.live = live;
this.giveWay(pending);
this.bakedLadder();
this.ladderRuns();
const snapped = this.snapNodes();
this.batch = new Map();
for (const f of Object.values(this.frames)) for (const n of f.byLocal.values()) if (n.touched && !channels.has(n)) { this.restore(n, snapped.has(n)); n.touched = false; }
for (const [n, ch] of channels) {
if (!(n.touched && sameChannels(n.painted, ch) && !snapped.has(n) && !n.attrs['data-hsvg-follow'])) { this.restore(n); this.write(n, ch); }
n.painted = ch; n.touched = true;
}
this.applyFaces(channels);
this.flush();
if (snapped.size) this.applySnaps(snapped, channels);
else for (const f of Object.values(this.frames)) for (const n of f.byLocal.values()) if (n.snapAt) n.snapAt = null;
for (const n of this.particleGroups || []) if (!particles.has(n)) this.setChildren(n, []);
for (const [n, kids] of particles) this.setChildren(n, kids);
this.particleGroups = new Set(particles.keys());
this.batch = new Map();
this.applyHolds();
this.applyAttach();
this.applyFollows(channels);
if (this.shellId) {
const sh = e.exp.shell.doc;
const values = e.state.blocks[this.shellId]?.values || {};
const hide = new Set(e.def(this.scene)?.hideSlots || []);
for (const [name, s] of Object.entries(sh.slots || {})) {
const n = this.slots?.[name];
if (!n) continue;
const shown = s.kind === 'dialog' ? values[s.openValue] === true : !(s.hideable && hide.has(name));
this.set(n, 'display', shown ? n.base.display : 'none');
}
}
this.flush();
}
still(addr, fn) {
const e = this.engine;
const b = e.state.blocks[addr];
if (e.state.ambient?.reducedMotion !== true || !b) { if (this.heldAt) delete this.heldAt[addr]; return fn(); }
this.heldAt ??= {};
let h = this.heldAt[addr];
if (!h || h.born !== b.born) h = this.heldAt[addr] = { born: b.born, elapsed: e.state.now - b.born };
e.heldElapsed = h.elapsed;
try { return fn(); } finally { e.heldElapsed = undefined; }
}
clipRunning(clip, run, now) {
if (run.keptAt !== undefined || run.ended) return false;
if (this.engine.state.ambient?.reducedMotion === true && clip.reducedMotion !== 'keep') return false;
const loops = clip.loop === true ? Infinity : typeof clip.loop === 'number' ? clip.loop : 1;
return (now - run.startedAt) * (run.speed || 1) < clip.durationMs * loops;
}
clipTime(clip, run, now) {
const dur = clip.durationMs;
const loops = clip.loop === true ? Infinity : typeof clip.loop === 'number' ? clip.loop : 1;
const pingPong = clip.loopMode === 'ping-pong';
if (this.engine.state.ambient?.reducedMotion === true && clip.reducedMotion !== 'keep') {
if (clip.reducedMotion === 'rest' || !Number.isFinite(loops)) return 0;
return pingPong && (loops - 1) % 2 === 1 ? 0 : dur;
}
let t = (now - run.startedAt) * (run.speed || 1);
if (t >= dur * loops) t = dur; else if (loops > 1) { const i = Math.floor(t / dur); t -= i * dur; if (pingPong && i % 2 === 1) t = dur - t; }
return t;
}
snapNodes() {
const out = new Map();
for (const [addr, f] of Object.entries(this.frames)) {
const snaps = this.engine.state.blocks[addr]?.snaps;
if (!snaps) continue;
const controls = this.engine.def(addr)?.controls || {};
for (const [cid, drop] of Object.entries(snaps)) {
const c = controls[cid];
const n = c?.kind === 'drag' && c.snap === true ? f.byLocal.get(c.target) : null;
const d = n && f.byLocal.get(drop);
if (n && d) out.set(n, { dropNode: d, drop });
}
}
return out;
}
applySnaps(snapped, channels) {
for (const [n, { dropNode, drop }] of snapped) {
const bare = channels.has(n) ? n.attrs.transform : n.base.transform;
const key = this.snapKey(n, dropNode, bare);
if (n.snapAt?.drop !== drop || n.snapAt.dropNode !== dropNode || n.snapAt.key !== key) {
n.snapAt = null;
if (!n.dom?.getScreenCTM || !dropNode.dom) { this.set(n, 'transform', bare); continue; }
this.set(n, 'transform', bare);
const a = n.dom.getBoundingClientRect(); const b = dropNode.dom.getBoundingClientRect(); const m = n.dom.getScreenCTM();
if (!m || !(a.width > 0 || a.height > 0) || !(b.width > 0 || b.height > 0)) continue;
const inv = m.inverse();
const local = (x, y) => [inv.a * x + inv.c * y + inv.e, inv.b * x + inv.d * y + inv.f];
const [ax, ay] = local(a.x + a.width / 2, a.y + a.height / 2); const [bx, by] = local(b.x + b.width / 2, b.y + b.height / 2);
n.snapAt = { drop, dropNode, key, dx: bx - ax, dy: by - ay };
}
this.set(n, 'transform', `${bare ? `${bare} ` : ''}translate(${fmt(n.snapAt.dx)} ${fmt(n.snapAt.dy)})`);
n.touched = true;
}
for (const f of Object.values(this.frames)) for (const n of f.byLocal.values()) if (n.snapAt && !snapped.has(n)) n.snapAt = null;
}
snapKey(n, dropNode, bare) {
const chain = (x) => { const out = []; for (; x; x = x.parent) out.push(`${x.attrs.transform ?? ''},${x.attrs.x ?? ''},${x.attrs.y ?? ''}`); return out.join(';'); };
return `${bare ?? ''}|${chain(n.parent)}|${chain(dropNode)}`;
}
paintRole(n, role, colour) {
let marked = 0;
const walk = (x) => {
if (!x.name) return;
const r = x.attrs['data-hsvg-color'];
if (r) for (const part of r.trim().split(/\s+/)) {
const [paint, name] = part.includes(':') ? part.split(':') : ['fill', part];
if (role && name !== role) continue;
marked++;
this.set(x, PAINT_ATTR[paint] || 'fill', colour);
}
x.children.forEach(walk);
};
walk(n);
if (!marked && !role) this.set(n, 'fill', colour);
}
hold(n, h) {
this.holds ??= new Map();
const was = this.holds.get(n);
if (h) { this.holds.set(n, { ...h, mover: was?.mover ?? (h.axis === 'angle' ? n : this.moverOf(n)), d: was?.d ?? [0, 0], release: null }); this.live?.add(h.addr); return; }
if (was && !was.release) was.release = { at: this.engine.state.now };
}
moverOf(n) {
let m = n;
for (let i = 0; i < 32 && m.attrs['data-hsvg-follow']; i++) {
const f = Object.values(this.frames).find(x => [...x.byLocal.values()].includes(m));
const lead = f && [...f.byLocal.values()].find(x => x.attrs.id === m.attrs['data-hsvg-follow']);
if (!lead) break;
m = lead;
}
return m;
}
applyHolds() {
if (!this.holds?.size) return;
const now = this.engine.state.now;
for (const [n, h] of [...this.holds]) {
const m = h.mover;
const under = m.held && m.attrs.transform === m.held.to ? m.held.from : m.attrs.transform;
let d = h.d;
const turn = h.axis === 'angle';
const M = turn ? parseTransform(under) : null;
if (turn && !h.release) {
const rel = mul(invert(parseTransform(m.base.transform)) || IDENTITY, M);
d = h.d = [((h.at - Math.atan2(rel[1], rel[0]) * 180 / Math.PI) % 360 + 540) % 360 - 180, 0];
} else if (!h.release) {
const M = parseTransform(under); const B = parseTransform(m.base.transform);
const k = m === n ? IDENTITY : mul(invert(n.parent ? world(n.parent) : IDENTITY) || IDENTITY, m.parent ? world(m.parent) : IDENTITY);
const lin = (q, [x, y]) => [q[0] * x + q[2] * y, q[1] * x + q[3] * y];
const shift = lin(k, [M[4] - B[4], M[5] - B[5]]);
const want = h.axis === 'y' ? [0, h.at - shift[1]] : [h.at - shift[0], 0];
d = h.d = lin(invert([k[0], k[1], k[2], k[3], 0, 0]) || IDENTITY, want);
} else {
const x = this.engine.state.ambient?.reducedMotion ? 1 : Math.min(1, Math.max(0, (now - h.release.at) / SETTLE_MS));
const left = 1 - ease('ease-out', x, this.theme);
d = x >= 1 ? null : [h.d[0] * left, h.d[1] * left];
}
if (!d) { this.set(m, 'transform', under); m.held = null; this.holds.delete(n); continue; }
const [px, py] = (n.attrs['data-hsvg-pivot'] || '0 0').split(/[\s,]+/).map(Number);
const to = `${turn ? `rotate(${fmt(d[0])} ${fmt(M[0] * px + M[2] * py + M[4])} ${fmt(M[1] * px + M[3] * py + M[5])})` : `translate(${fmt(d[0])} ${fmt(d[1])})`}${under ? ` ${under}` : ''}`;
this.set(m, 'transform', to);
m.held = { from: under, to };
this.live?.add(h.addr);
}
}
applyAttach() {
const e = this.engine;
for (const addr of Object.keys(this.frames)) {
const at = e.state.blocks[addr]?.attach || {};
for (const u of e.def(addr)?.uses || []) {
const f = this.frames[`${addr}/${u.id}`]; const svg = f?.root;
if (!svg?.mountedIn) continue;
svg.home ??= svg.mountedIn;
let to = at[u.id] ?? null; let slot = null;
if (to !== null && to !== u.into) {
const dot = to.indexOf('.');
const frame = dot < 0 ? this.frames[addr] : this.frames[`${addr}/${to.slice(0, dot)}`];
const name = dot < 0 ? to : to.slice(dot + 1);
slot = frame && [...frame.byLocal.values()].find(n => n.name === 'g' && n.attrs['data-hsvg-slot'] === name) || null;
if (!slot) { this.faults.push({ code: 'E-REF-UNKNOWN', address: addr, message: `player.attach: no <g> slot ${to} is drawn` }); continue; }
let loop = false; for (let x = slot; x; x = x.parent) if (x === svg) loop = true;
if (loop) { this.faults.push({ code: 'E-CYCLE', address: addr, message: `player.attach: ${u.id} cannot ride on a slot inside itself` }); continue; }
}
const into = slot || svg.home;
if (svg.mountedIn === into) continue;
svg.mountedIn.children.splice(svg.mountedIn.children.indexOf(svg), 1);
into.children.push(svg); svg.mountedIn = into;
if (into.dom && svg.dom) into.dom.appendChild(svg.dom);
}
}
}
applyFollows(channels) {
const pairs = [];
for (const f of Object.values(this.frames)) {
if (!f.follows) {
f.follows = [];
const marked = [...f.byLocal.values()].filter(n => n.attrs['data-hsvg-follow']);
const byId = marked.length ? new Map([...f.byLocal.values()].map(n => [n.attrs.id, n])) : null;
for (const n of marked) { const lid = n.attrs['data-hsvg-follow']; f.follows.push([n, byId.get(lid) ?? null, lid]); }
}
for (const [n, leader, lid] of f.follows) {
if (leader) pairs.push([n, leader]); else this.faults.push({ code: 'E-FOLLOWS', message: `${n.attrs.id} follows ${lid}, which is not in its drawing` });
}
}
if (!pairs.length) return;
const followers = new Set(pairs.map(([n]) => n));
const done = new Set();
const waitsOn = (n) => { const out = []; for (let x = n; x; x = x.parent) if (followers.has(x)) out.push(x); return out; };
let pending = pairs;
while (pending.length) {
const next = [];
for (const [n, leader] of pending) {
const deps = [...waitsOn(leader), ...(n.parent ? waitsOn(n.parent) : [])];
if (deps.some(d => !done.has(d))) { next.push([n, leader]); continue; }
if (!channels.has(n)) this.set(n, 'transform', n.base.transform);
const adjust = mul(invert(n.parent ? world(n.parent) : IDENTITY), world(leader));
if (!adjust) { this.faults.push({ code: 'E-FOLLOWS', message: `${n.attrs.id}: its parent cannot be inverted` }); done.add(n); continue; }
const own = n.attrs.transform;
this.set(n, 'transform', `matrix(${adjust.map(fmt).join(' ')})${own ? ` ${own}` : ''}`);
n.touched = true;
done.add(n);
}
if (next.length === pending.length) { for (const [n] of next) this.faults.push({ code: 'E-FOLLOWS', message: `${n.attrs.id}: follows loop` }); break; }
pending = next;
}
}
showDrawnHidden(n) {
if (n.base?.display === 'none' || n.attrs.display === 'none') this.set(n, 'display', undefined);
}
val(addr, f) { return this.engine.bound(addr, f); }
restore(n, keepTransform = false) {
for (const k of ['transform', 'opacity', 'display', 'stroke-dasharray', 'stroke-dashoffset']) if (!(keepTransform && k === 'transform')) this.set(n, k, n.base[k]);
if (n.motionBase) for (const [k, v] of Object.entries(n.motionBase)) this.set(n, k, v);
for (const c of n.children) if (c.name && c.base && 'data-hsvg-variant' in c.base) { this.set(c, 'display', c.base.display); if (c.blended) { this.set(c, 'opacity', c.base.opacity); c.blended = false; } }
}
write(n, ch) {
if (ch.visible === false) this.set(n, 'display', 'none');
if (ch.visible === true) this.showDrawnHidden(n);
if (ch.look !== undefined) {
const looks = n.children.filter(c => c.name && 'data-hsvg-variant' in c.attrs);
if (looks.length && !looks.some(c => c.attrs['data-hsvg-variant'] === ch.look)) this.faults.push({ code: 'E-LOOK-NOT-DRAWN', message: `variant ${ch.look} is not drawn on ${n.attrs.id}` });
else for (const c of looks) {
const id = c.attrs['data-hsvg-variant'];
const blend = ch.lookBlend && looks.some(x => x.attrs['data-hsvg-variant'] === ch.lookBlend.from) ? ch.lookBlend : null;
const shown = id === ch.look || (blend && id === blend.from);
this.set(c, 'display', shown ? undefined : 'none');
if (blend && shown) { this.set(c, 'opacity', fmt(id === ch.look ? blend.mix : 1 - blend.mix)); c.blended = true; }
else if (c.blended) { this.set(c, 'opacity', c.base?.opacity); c.blended = false; }
}
}
if (ch.opacity !== undefined) this.set(n, 'opacity', fmt(ch.opacity));
this.writeMotion(n, ch);
const tx = (ch['translate-x'] || 0) + (ch.route?.dx || 0); const ty = (ch['translate-y'] || 0) + (ch.route?.dy || 0);
const r = ch.rotate || 0; const k = ch.skew || 0;
const sx = ch.scale ?? ch['scale-x'] ?? 1; const sy = ch.scale ?? ch['scale-y'] ?? 1;
if (tx || ty || r || k || sx !== 1 || sy !== 1) {
const [px, py] = (n.attrs['data-hsvg-pivot'] || '0 0').split(/\s+/).map(Number);
const parts = [];
if (n.base.transform) parts.push(n.base.transform);
if (tx || ty) parts.push(`translate(${fmt(tx)} ${fmt(ty)})`);
if (r || k || sx !== 1 || sy !== 1) {
parts.push(`translate(${fmt(px)} ${fmt(py)})`);
if (r) parts.push(`rotate(${fmt(r)})`);
if (k) parts.push(`skewX(${fmt(k)})`);
if (sx !== 1 || sy !== 1) parts.push(`scale(${fmt(sx)} ${fmt(sy)})`);
parts.push(`translate(${fmt(-px)} ${fmt(-py)})`);
}
this.set(n, 'transform', parts.join(' '));
}
}
applyFaces(channels) {
const face = this.faceNode;
const now = new Set(face ? this.opts.face(this) : []);
for (const [n, ch] of channels) {
if (!mirrored(ch)) continue;
const walk = (x) => { if (!x.name) return; if (x.name === 'text') now.add(x); else x.children.forEach(walk); };
n.children.forEach(walk);
}
for (const t of now) {
let odd = false;
for (let x = t.parent; x; x = x.parent) if (x === face || mirrored(channels.get(x))) odd = !odd;
if (!odd) now.delete(t);
}
for (const t of this.faceTexts || []) if (!now.has(t)) this.turnText(t, false);
for (const t of now) this.turnText(t, true);
this.faceTexts = now;
}
turnText(t, on) {
const x = Number(String(t.attrs.x ?? '0').trim().split(/[\s,]+/)[0]) || 0;
const back = ` translate(${fmt(2 * x)} 0) scale(-1 1)`;
const tr = t.attrs.transform || '';
const has = tr.endsWith(back.trim());
if (on && !has) this.set(t, 'transform', (tr + back).trim());
if (!on && has) this.set(t, 'transform', tr.slice(0, tr.length - back.trim().length).trim() || undefined);
let a = t.base?.['text-anchor'];
for (let p = t.parent; !a && p; p = p.parent) a = p.attrs['text-anchor'];
if (a !== 'middle') this.set(t, 'text-anchor', on ? (a === 'end' ? 'start' : 'end') : t.base?.['text-anchor']);
}
glided(addr, bd, v, now, live) {
const g = bd.glide;
const key = `${addr}|${this.bkey(addr, bd)}`;
this.glides ??= new Map();
const was = this.glides.get(key);
const ch = channelOf(bd);
const mix = ch === 'fill' || ch === 'stroke' ? (a, b, x) => mixColour(ch, a, b, x) : typeof v === 'number' ? (a, b, x) => a + (b - a) * x : null;
if (!g || !mix || this.engine.state.ambient?.reducedMotion || !was || typeof was.from !== typeof v) { this.glides.set(key, { from: v, to: v, at: now }); return v; }
const shown = (w) => (w.from === w.to ? w.to : mix(w.from, w.to, ease(g.easing || 'linear', Math.min(1, Math.max(0, (now - w.at) / g.durationMs)), this.theme)));
if (v !== was.to) { const from = shown(was); this.glides.set(key, { from, to: v, at: now }); }
const w = this.glides.get(key);
if (now - w.at < g.durationMs && w.from !== w.to) live.add(addr);
return now - w.at >= g.durationMs ? w.to : shown(w);
}
motionApi() {
const m = this.engine.motionChannels;
if (!m) fail('E-NEEDS-MISSING', 'motion.morph needs the motion add-on (needs: ["motion"])');
return m;
}
motionMix(channel) {
return channel === 'fill' || channel === 'stroke' ? (a, b, x) => mixColour(channel, a, b, x) : null;
}
addonPut(pw, addr, n, v, put) { for (const [k, x] of Object.entries(pw(addr, v, parseMotion(n.attrs['data-hsvg-motion'])))) put(n, k, x); }
motionPut(f, n, channel, v, src, put, addr) {
if (channel === 'dash') {
const num = (x, what) => { if (typeof x !== 'number' || !Number.isFinite(x)) fail('E-TYPE', `draw ${what} ${JSON.stringify(x)} is not a number`); return x; };
const start = src.start === undefined ? 0 : num(typeof src.start === 'string' ? this.val(addr, src.start) : src.start, 'start');
put(n, 'dash', dashOf(num(v, 'share'), start));
return;
}
const m = channel === 'morph' ? this.motionApi() : null;
if (channel === 'route') {
const route = f.byLocal.get(src.route);
if (!route || route.attrs['data-hsvg-route'] === undefined) fail('E-REF-UNKNOWN', `no drawn route ${src.route} (data-hsvg-route)`);
if (typeof v !== 'number' || !Number.isFinite(v)) fail('E-TYPE', `route progress ${JSON.stringify(v)} is not a number`);
const pt = routePoint(route, v);
if (!pt) fail('E-REF-UNKNOWN', `the route ${src.route} has no length`);
const map = mul(invert(n.parent ? baseWorld(n.parent) : IDENTITY) || IDENTITY, baseWorld(route));
const x = map[0] * pt[0] + map[2] * pt[1] + map[4]; const y = map[1] * pt[0] + map[3] * pt[1] + map[5];
const [px, py] = (n.attrs['data-hsvg-pivot'] || '0 0').split(/[\s,]+/).map(Number);
put(n, 'route', { dx: x - (px || 0), dy: y - (py || 0) });
return;
}
if (channel === 'morph') {
const to = f.byLocal.get(src.to);
if (n.name !== 'path' || to?.name !== 'path') fail('E-TYPE', `morph needs two <path> parts: ${n.attrs.id} and ${src.to}`);
put(n, 'morph', m.morphPath(n.base.d, to.base.d, Math.max(0, Math.min(1, v))));
return;
}
if ((channel === 'fill' || channel === 'stroke') && !isHex(v)) fail('E-TYPE', `${channel} ${JSON.stringify(v)} is not a #rrggbb colour`);
if (channel === 'stroke-width' && (typeof v !== 'number' || !(v >= 0))) fail('E-TYPE', `scale as line ${JSON.stringify(v)} is not a number of at least 0`);
put(n, channel, v);
}
writeMotion(n, ch) {
const w = (k, v) => { n.motionBase ??= {}; if (!(k in n.motionBase)) n.motionBase[k] = n.attrs[k]; this.set(n, k, v); };
if (ch.morph !== undefined) w('d', ch.morph);
if (ch.picture !== undefined) w('href', ch.picture);
if (ch.fill !== undefined) w('fill', ch.fill);
if (ch.stroke !== undefined) w('stroke', ch.stroke);
if (ch['stroke-width'] !== undefined) w('stroke-width', fmt(ch['stroke-width']));
if (ch.wipe !== undefined) this.writeWipe(n, ch.wipe, w);
if (ch.dash !== undefined) { this.set(n, 'stroke-dasharray', ch.dash.array); this.set(n, 'stroke-dashoffset', ch.dash.offset); w('visibility', ch.dash.hidden ? 'hidden' : n.motionBase?.visibility ?? n.attrs.visibility); }
}
writeWipe(n, v, w) {
if (typeof v !== 'number' || !Number.isFinite(v)) { this.faults.push({ code: 'E-TYPE', message: `wipe ${JSON.stringify(v)} on ${n.attrs.id} is not a number` }); return; }
let wp = n.wipe;
if (!wp) {
const box = bboxOf(n, new Map());
let pad = 0.5;
const strokes = (x) => { if (!x.name) return; const s = Number(x.attrs['stroke-width']); if (x.attrs.stroke && x.attrs.stroke !== 'none' && s > 0) pad = Math.max(pad, s); else if (x.attrs.stroke && x.attrs.stroke !== 'none') pad = Math.max(pad, 1); x.children.forEach(strokes); };
strokes(n);
const [x0, y0, x1, y1] = box || [-0.5, -0.5, 1.5, 1.5];
const p = box ? pad : 0;
const rect = { name: 'rect', attrs: { x: fmt(x0 - p), y: fmt(y0 - p), width: '0', height: fmt(y1 - y0 + 2 * p) }, attrOrder: ['x', 'y', 'width', 'height'], children: [] };
const cp = { name: 'clipPath', attrs: { id: `${n.attrs.id}_wipe`, ...(box ? {} : { clipPathUnits: 'objectBoundingBox' }) }, attrOrder: ['id', ...(box ? [] : ['clipPathUnits'])], children: [rect] };
rect.parent = cp;
const host = n.parent || n;
cp.parent = host; rect.base = { ...rect.attrs }; cp.base = { ...cp.attrs };
const sib = host.children; sib.splice(host === n ? 0 : sib.indexOf(n), 0, cp);
const el = n.dom && this.toDom(n.dom.ownerDocument, cp);
if (el) { if (host === n) n.dom.prepend(el); else n.dom.before(el); }
wp = n.wipe = { rect, id: cp.attrs.id, span: x1 - x0 + 2 * p };
}
this.set(wp.rect, 'width', fmt(Math.min(1, Math.max(0, v)) * wp.span));
w('clip-path', `url(#${wp.id})`);
}
paintPoints(f, n, bd, list) {
if (n.name !== 'polyline') fail('E-PLACE', `a points binding draws a <polyline>; ${bd.target} is a <${n.name}>`);
const area = f.byLocal.get(bd.area);
if (area?.name !== 'rect') fail('E-PLACE', `the area ${bd.area} of a points binding is not a drawn <rect>`);
const max = this.engine.limits?.linePoints ?? 512;
if (!Array.isArray(list) || list.length < 2 || list.length > max) fail('E-RANGE', `a points binding needs 2 to ${max} values (linePoints); it has ${Array.isArray(list) ? list.length : typeof list}`);
const pairs = list.map((v, i) => (Array.isArray(v) ? v : [i, v]));
if (!pairs.every(p => p.length === 2 && p.every(x => typeof x === 'number' && Number.isFinite(x)))) fail('E-TYPE', 'a points binding takes numbers or [x, y] pairs of numbers');
const [x0, x1] = bd.range?.x || [0, list.length - 1];
const [y0, y1] = bd.range?.y || [0, 1];
const num = (k) => Number(area.base[k] ?? 0);
const ax = num('x'); const ay = num('y'); const aw = num('width'); const ah = num('height');
const share = (v, lo, hi) => (hi === lo ? 0 : Math.max(0, Math.min(1, (v - lo) / (hi - lo))));
const map = mul(invert(baseWorld(n)) || IDENTITY, baseWorld(area));
const pts = pairs.map(([x, y]) => {
const px = ax + share(x, x0, x1) * aw; const py = ay + ah - share(y, y0, y1) * ah;
return `${fmt(map[0] * px + map[2] * py + map[4])},${fmt(map[1] * px + map[3] * py + map[5])}`;
});
this.set(n, 'points', pts.join(' '));
}
serialize(n = this.root) {
if (!n.name) return n.text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attrs = n.attrOrder.filter(k => k in n.attrs).map(k => ` ${k}="${n.attrs[k].replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}"`).join('');
if (!n.children.length) return `<${n.name}${attrs}/>`;
return `<${n.name}${attrs}>${n.children.map(c => this.serialize(c)).join('')}</${n.name}>`;
}
toDom(doc, n = this.root) {
if (!n.name) return doc.createTextNode(n.text);
const el = doc.createElementNS('http://www.w3.org/2000/svg', n.name);
for (const k of n.attrOrder) if (k in n.attrs) { if (k === 'xlink:href') el.setAttributeNS('http://www.w3.org/1999/xlink', k, n.attrs[k]); else if (k === 'style' && this.opts.nonce) el.style.cssText = n.attrs[k]; else if (k !== 'xmlns') el.setAttribute(k, n.attrs[k]); }
if (n.name === 'style' && this.opts.nonce) el.nonce = this.opts.nonce;
for (const c of n.children) el.appendChild(this.toDom(doc, c));
n.dom = el;
return el;
}
}
const MOTION = new Set(['route', 'morph', 'fill', 'stroke', 'stroke-width', 'dash']);
function world(n) { let m = IDENTITY; const chain = []; for (let x = n; x; x = x.parent) chain.push(x); for (const x of chain.reverse()) m = mul(m, parseTransform(x.attrs.transform)); return m; }
function baseWorld(n) {
const chain = [];
for (let x = n; x && x.name !== 'svg'; x = x.parent) chain.push(x);
let m = IDENTITY;
for (const x of chain.reverse()) m = mul(m, parseTransform(x.base?.transform ?? x.attrs.transform));
return m;
}
function sameChannels(a, b) {
if (!a) return false;
const ka = Object.keys(a);
if (ka.length !== Object.keys(b).length) return false;
for (const k of ka) if (a[k] !== b[k]) return false;
return true;
}
function putAttr(n, k, v) { if (!(k in n.attrs)) n.attrOrder.push(k); n.attrs[k] = String(v); }
function mirrored(ch) { return !!ch && (ch.scale ?? ch['scale-x'] ?? 1) < 0; }
const fmt = (x) => String(Math.round(x * 1e6) / 1e6);
function invert(m) {
const det = m[0] * m[3] - m[1] * m[2];
if (Math.abs(det) < 1e-12) return null;
return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det, (m[2] * m[5] - m[3] * m[4]) / det, (m[1] * m[4] - m[0] * m[5]) / det];
}



exp.clone = clone; exp.parseTransform = parseTransform; exp.useMover = useMover; exp.SETTLE_MS = SETTLE_MS; exp.Drawing = Drawing;
};
defs[32] = function (exp) { 'use strict'; // engine/v2/schema/xml.mjs
exp.decodeEntities = decodeEntities; exp.parseXml = parseXml;
class XmlError extends Error {
constructor(message, at) { super(message); this.code = 'E-SVG-PARSE'; this.at = at; }
}
const NAME = /[A-Za-z_][A-Za-z0-9_.:-]*/y;
const nameAt = (src, i) => { NAME.lastIndex = i; const m = NAME.exec(src); return m ? m[0].slice(0, 200) : null; };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
function decodeEntities(s, at = 0) {
if (!s.includes('&')) return s;
return s.replace(/&([^;&\s]*);?/g, (m, name) => {
if (!m.endsWith(';')) throw new XmlError(`bare "&" at ${at}`, at);
if (name in ENT) return ENT[name];
let cp;
if (/^#x[0-9a-fA-F]+$/.test(name)) cp = parseInt(name.slice(2), 16);
else if (/^#[0-9]+$/.test(name)) cp = parseInt(name.slice(1), 10);
else throw new XmlError(`unknown entity &${name}; at ${at}`, at);
if (cp === 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) throw new XmlError(`bad character reference at ${at}`, at);
return String.fromCodePoint(cp);
});
}
function parseXml(src) {
if (src.charCodeAt(0) === 0xfeff) src = src.slice(1);
let i = 0;
let line = 1;
let nl = src.indexOf('\n');
const adv = (n) => { const end = i + n; while (nl >= 0 && nl < end) { line++; nl = src.indexOf('\n', nl + 1); } i = end; };
const fail = (m) => { throw new XmlError(`${m} (line ${line})`, i); };
const ws = () => { for (;;) { const c = src.charCodeAt(i); if (c === 32 || c === 9 || c === 13) i++; else if (c === 10) { line++; i++; nl = src.indexOf('\n', i); } else return; } };
const misc = () => {
for (;;) {
ws();
if (src.startsWith('<!--', i)) { const e = src.indexOf('-->', i + 4); if (e < 0) fail('unterminated comment'); adv(e + 3 - i); continue; }
if (src.startsWith('<!DOCTYPE', i) || src.startsWith('<!ENTITY', i)) fail('a DOCTYPE or entity declaration is refused');
if (src.startsWith('<?', i)) fail('a processing instruction is refused');
return;
}
};
if (src.startsWith('<?xml', i) && /\s/.test(src[i + 5] || '')) {
const e = src.indexOf('?>', i);
if (e < 0) fail('unterminated XML declaration');
adv(e + 2 - i);
}
misc();
if (src[i] !== '<') fail('no root element');
const root = element();
misc();
if (i < src.length) fail('content after the root element');
return root;
function element() {
const startLine = line;
adv(1);
const name = nameAt(src, i);
if (!name) fail('bad element name');
adv(name.length);
const attrs = {};
const attrOrder = [];
for (;;) {
const before = i;
ws();
if (src.startsWith('/>', i)) { adv(2); return { name, attrs, attrOrder, children: [], line: startLine }; }
if (src[i] === '>') { adv(1); break; }
if (i === before) fail(`expected whitespace in <${name}>`);
const an = nameAt(src, i);
if (!an) fail(`bad attribute in <${name}>`);
adv(an.length);
ws();
if (src[i] !== '=') fail(`attribute ${an} has no value`);
adv(1);
ws();
const q = src[i];
if (q !== '"' && q !== "'") fail(`attribute ${an} is not quoted`);
const e = src.indexOf(q, i + 1);
if (e < 0) fail('unterminated attribute value');
const raw = src.slice(i + 1, e);
if (raw.includes('<')) fail(`"<" in attribute ${an}`);
if (Object.prototype.hasOwnProperty.call(attrs, an)) fail(`attribute ${an} repeated on <${name}>`);
attrs[an] = decodeEntities(raw.replace(/[\t\n\r]/g, ' '), i);
attrOrder.push(an);
adv(e + 1 - i);
}
const children = [];
for (;;) {
if (i >= src.length) fail(`<${name}> is not closed`);
if (src.startsWith('</', i)) {
adv(2);
if (!src.startsWith(name, i)) fail(`</${name}> expected`);
adv(name.length);
ws();
if (src[i] !== '>') fail('bad end tag');
adv(1);
return { name, attrs, attrOrder, children, line: startLine };
}
if (src.startsWith('<!--', i)) { const e = src.indexOf('-->', i + 4); if (e < 0) fail('unterminated comment'); adv(e + 3 - i); continue; }
if (src.startsWith('<![CDATA[', i)) { const e = src.indexOf(']]>', i); if (e < 0) fail('unterminated CDATA'); children.push({ text: src.slice(i + 9, e) }); adv(e + 3 - i); continue; }
if (src.startsWith('<!', i)) fail('a declaration inside the drawing is refused');
if (src.startsWith('<?', i)) fail('a processing instruction is refused');
if (src[i] === '<') { children.push(element()); continue; }
const e = src.indexOf('<', i);
const raw = src.slice(i, e < 0 ? src.length : e);
children.push({ text: decodeEntities(raw, i) });
adv(raw.length);
}
}
}

exp.XmlError = XmlError;
};
defs[33] = function (exp) { 'use strict'; // engine/v2/src/physics.mjs
exp.motionRanges = motionRanges; exp.motionEntries = motionEntries; exp.parseMotion = parseMotion; exp.motionDots = motionDots;
function motionRanges(text, id) {
const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tag = new RegExp(`<[A-Za-z][^>]*\\bid="${esc}"[^>]*>`).exec(text);
const m = tag && /\bdata-hsvg-motion="([^"]*)"/.exec(tag[0]);
if (!m) return null;
const out = parseMotion(m[1]);
return out['translate-x'] && out['translate-y'] ? out : null;
}
const NUM = '-?\\d+(?:\\.\\d+)?';
const ENTRY = new RegExp(`^([a-z][a-z-]*)\\s+(?:(\\*)|(${NUM})\\.\\.(${NUM}))$`);
function motionEntries(value) {
const parts = String(value ?? '').split(';').map(t => t.trim());
if (parts.length && parts[parts.length - 1] === '') parts.pop();
const out = [];
for (const t of parts) {
const m = ENTRY.exec(t);
if (!m) return null;
out.push(m[2] ? { channel: m[1], free: true } : { channel: m[1], lo: Number(m[3]), hi: Number(m[4]) });
}
return out;
}
const MOTION_INNER = { 'move-x': 'translate-x', 'move-y': 'translate-y', lean: 'skew', draw: 'dash', line: 'stroke-width' };
const markChannel = (ch) => Object.keys(MOTION_INNER).find(k => MOTION_INNER[k] === ch) ?? ch;
function parseMotion(value) {
const out = {};
for (const e of motionEntries(value) || []) if (!e.free) out[MOTION_INNER[e.channel] ?? e.channel] = [e.lo, e.hi];
return out;
}
function motionDots(value) {
const s = String(value ?? '').trim();
const toks = s.match(/[a-z-]+\([^)]*\)/g);
if (!toks || toks.join(' ') !== s.replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')) return null;
const out = [];
for (const t of toks) {
const [, ch, raw] = /^([a-z-]+)\(([^)]*)\)$/.exec(t);
const a = raw.trim().split(/[\s,]+/).filter(Boolean);
if (a.length === 1 && a[0] === '*') out.push(`${ch} *`);
else if (a.length === 1 && ch === 'translate' && Number.isFinite(Number(a[0]))) out.push(`${ch} ${-Number(a[0])}..${Number(a[0])}`);
else if (a.length === 2 && a.every(x => Number.isFinite(Number(x)))) out.push(`${ch} ${Number(a[0])}..${Number(a[1])}`);
else return null;
}
return out.join('; ');
}

exp.MOTION_INNER = MOTION_INNER; exp.markChannel = markChannel;
};
defs[34] = function (exp) { 'use strict'; // engine/v2/src/paint-channels.mjs
exp.blendHex = blendHex; exp.mixColour = mixColour; exp.dashOf = dashOf;
const fmt = (v) => String(Math.round(v * 1e6) / 1e6);
const HEX = /^#[0-9a-fA-F]{6}$/;
const isHex = (s) => typeof s === 'string' && HEX.test(s);
function blendHex(a, b, x) {
const c = (s, i) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
const h = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
return `#${[0, 1, 2].map(i => h(c(a, i) + (c(b, i) - c(a, i)) * x)).join('')}`;
}
function mixColour(channel, a, b, x) {
if (!isHex(a) || !isHex(b)) { const e = new Error(`a ${channel} key is not a #rrggbb colour: ${JSON.stringify(isHex(a) ? b : a)}`); e.code = 'E-TYPE'; throw e; }
return blendHex(a, b, x);
}
function dashOf(v, s = 0) {
const share = Math.max(0, Math.min(1, v)); const from = Math.max(0, Math.min(1, s));
return { array: `${fmt(share)} ${fmt(1 - share)}`, offset: fmt(from ? -from : 0), ...(share === 0 ? { hidden: true } : {}) };
}

exp.isHex = isHex;
};
defs[35] = function (exp) { 'use strict'; // engine/v2/src/route.mjs
exp.tokens = tokens; exp.flatten = flatten; exp.routeSegments = routeSegments; exp.pointAt = pointAt; exp.routePoint = routePoint;
const TOKEN = /[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g;
const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
function tokens(d) {
const out = [];
for (const t of String(d || '').match(TOKEN) || []) {
if (/[a-z]/i.test(t)) out.push({ cmd: t, args: [] });
else if (out.length) out[out.length - 1].args.push(Number(t));
}
return out;
}
const STEPS = 32;
function flatten(d) {
const segs = [];
let x = 0; let y = 0; let sx = 0; let sy = 0; let pc = null; let pq = null;
const line = (nx, ny) => { segs.push([x, y, nx, ny]); x = nx; y = ny; };
const curve = (f) => { let px = x; let py = y; for (let i = 1; i <= STEPS; i++) { const [nx, ny] = f(i / STEPS); segs.push([px, py, nx, ny]); px = nx; py = ny; } x = px; y = py; };
for (const { cmd, args } of tokens(d)) {
const rel = cmd === cmd.toLowerCase(); const c = cmd.toLowerCase(); const n = ARGS[c];
if (c === 'z') { line(sx, sy); pc = pq = null; continue; }
for (let i = 0; i + n <= args.length; i += n) {
const a = args.slice(i, i + n);
const ox = rel ? x : 0; const oy = rel ? y : 0;
if (c === 'm') { if (i === 0) { x = a[0] + ox; y = a[1] + oy; sx = x; sy = y; } else line(a[0] + ox, a[1] + oy); pc = pq = null; continue; }
if (c === 'l') { line(a[0] + ox, a[1] + oy); pc = pq = null; } else if (c === 'h') { line(a[0] + ox, y); pc = pq = null; } else if (c === 'v') { line(x, a[0] + oy); pc = pq = null; } else if (c === 'c' || c === 's') {
const x0 = x; const y0 = y;
const [x1, y1] = c === 'c' ? [a[0] + ox, a[1] + oy] : pc ? [2 * x0 - pc[0], 2 * y0 - pc[1]] : [x0, y0];
const k = c === 'c' ? 2 : 0;
const x2 = a[k] + ox; const y2 = a[k + 1] + oy; const x3 = a[k + 2] + ox; const y3 = a[k + 3] + oy;
curve((t) => { const u = 1 - t; return [u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]; });
pc = [x2, y2]; pq = null;
} else if (c === 'q' || c === 't') {
const x0 = x; const y0 = y;
const [x1, y1] = c === 'q' ? [a[0] + ox, a[1] + oy] : pq ? [2 * x0 - pq[0], 2 * y0 - pq[1]] : [x0, y0];
const k = c === 'q' ? 2 : 0;
const x2 = a[k] + ox; const y2 = a[k + 1] + oy;
curve((t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]; });
pq = [x1, y1]; pc = null;
} else if (c === 'a') {
arc(x, y, a[0], a[1], a[2], a[3], a[4], a[5] + ox, a[6] + oy, curve, line);
pc = pq = null;
}
}
}
return segs;
}
function arc(x1, y1, rx, ry, phi, large, sweep, x2, y2, curve, line) {
rx = Math.abs(rx); ry = Math.abs(ry);
if (!rx || !ry || (x1 === x2 && y1 === y2)) { line(x2, y2); return; }
const r = (phi * Math.PI) / 180; const cs = Math.cos(r); const sn = Math.sin(r);
const dx = (x1 - x2) / 2; const dy = (y1 - y2) / 2;
const xp = cs * dx + sn * dy; const yp = -sn * dx + cs * dy;
const lam = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * yp * yp + ry * ry * xp * xp)));
const cxp = (k * rx * yp) / ry; const cyp = (-k * ry * xp) / rx;
const cx = cs * cxp - sn * cyp + (x1 + x2) / 2; const cy = sn * cxp + cs * cyp + (y1 + y2) / 2;
const ang = (ux, uy, vx, vy) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
curve((t) => { const a = t1 + dt * t; const ex = rx * Math.cos(a); const ey = ry * Math.sin(a); return t === 1 ? [x2, y2] : [cs * ex - sn * ey + cx, sn * ex + cs * ey + cy]; });
}
function routeSegments(node) {
const a = node.attrs;
if (node.name === 'line') return [[+a.x1 || 0, +a.y1 || 0, +a.x2 || 0, +a.y2 || 0]];
if (node.name === 'polyline' || node.name === 'polygon') {
const n = String(a.points || '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
const segs = [];
for (let i = 2; i + 1 < n.length; i += 2) segs.push([n[i - 2], n[i - 1], n[i], n[i + 1]]);
if (node.name === 'polygon' && n.length >= 4) segs.push([n[n.length - 2], n[n.length - 1], n[0], n[1]]);
return segs;
}
if (node.name === 'path') return flatten(a.d);
return null;
}
function pointAt(segs, p) {
if (!segs?.length) return null;
const lens = segs.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
const total = lens.reduce((s, l) => s + l, 0);
if (!(total > 0)) return [segs[0][0], segs[0][1]];
let want = Math.max(0, Math.min(1, p)) * total;
for (let i = 0; i < segs.length; i++) {
if (want <= lens[i] || i === segs.length - 1) {
const k = lens[i] ? Math.min(1, want / lens[i]) : 0;
const [a, b, c, d] = segs[i];
return [a + (c - a) * k, b + (d - b) * k];
}
want -= lens[i];
}
return null;
}
const cache = new Map();
function routePoint(node, p) {
const key = `${node.name}|${node.attrs.d ?? ''}|${node.attrs.points ?? ''}|${node.attrs.x1},${node.attrs.y1},${node.attrs.x2},${node.attrs.y2}`;
if (!cache.has(key)) { if (cache.size > 256) cache.clear(); cache.set(key, routeSegments(node)); }
return pointAt(cache.get(key), p);
}


};
defs[36] = function (exp) { 'use strict'; // engine/v2/src/fit.mjs
exp.fontSizes = fontSizes; exp.breakLines = breakLines; exp.searchFit = searchFit; exp.fitText = fitText; exp.gap = gap; exp.drawnState = drawnState; exp.fitGeometry = fitGeometry; exp.textMeasurer = textMeasurer; exp.drawFit = drawFit; exp.restoreDrawn = restoreDrawn; exp.replays = replays;
const NS = 'http://www.w3.org/2000/svg';
const plain = (s) => String(s).replace(/\s+/g, ' ').trim();
function fontSizes(max, min) {
max = Math.floor(max); min = Math.ceil(min);
if (max <= min) return [min];
if (max - min + 1 <= 32) return Array.from({ length: max - min + 1 }, (_, i) => max - i);
return Array.from({ length: 32 }, (_, i) => Math.max(min, Math.floor(max - (i * (max - min)) / 31)));
}
function breakLines(text, wrap, measure, width) {
const paras = String(text).split('\n');
if (wrap === 'none') return paras;
const lines = [];
for (const p of paras) {
const words = p.split(/\s+/).filter(Boolean);
if (!words.length) { lines.push(''); continue; }
let line = '';
for (const w of words) {
const next = line ? `${line} ${w}` : w;
if (line && measure(next) > width) { lines.push(line); line = w; } else line = next;
}
lines.push(line);
}
return lines;
}
function searchFit(value, fit, drawnPx, measure, room, height) {
const lh = fit.lineHeight ?? 1.2; const maxLines = fit.maxLines ?? 1;
const fits = (px, lines, mm) => lines.length <= maxLines && px * (1 + (lines.length - 1) * lh) <= height + 0.01 && lines.every(l => mm(l) <= room);
const sizes = fontSizes(fit.fontPx ?? drawnPx, fit.minFontPx);
const steps = Array.isArray(fit.steps) ? fit.steps : ['short', 'wrap', 'shrink'];
const shrinkFirst = steps.includes('shrink') && steps.includes('wrap') && steps.indexOf('shrink') < steps.indexOf('wrap');
if (shrinkFirst) {
for (const px of sizes) { const mm = measure(px); const lines = breakLines(value, 'none', mm, room); if (fits(px, lines, mm)) return { px, lines, outcome: 'fitted' }; }
const px = sizes[sizes.length - 1]; const mm = measure(px);
const lines = breakLines(value, fit.wrap, mm, room);
return { px, lines, outcome: fits(px, lines, mm) ? 'fitted' : 'incomplete' };
}
for (const px of sizes) { const mm = measure(px); const lines = breakLines(value, fit.wrap, mm, room); if (fits(px, lines, mm)) return { px, lines, outcome: 'fitted' }; }
const px = fit.minFontPx;
return { px, lines: breakLines(value, fit.wrap, measure(px), room), outcome: 'incomplete' };
}
function fitText(textEl, regionEl, value, fit, drawn) {
const sample = plain(value) === plain(drawn.text);
if (sample) restore(textEl, drawn);
const g = fitGeometry(textEl, regionEl);
if (!g) return null;
if (sample && sampleFits(textEl, g.rx, g.rw)) return 'drawn';
const chosen = searchFit(value, fit, drawn.fontPx, textMeasurer(textEl), g.rw * 0.98, g.rh);
drawFit(textEl, chosen, g, drawn, fit.lineHeight ?? 1.2);
textEl.setAttribute('data-hsvg-fitted', chosen.outcome);
return chosen.outcome;
}
function draw(textEl, { px, lines }, { rx, ry, rw, rh, align, lh, baseline }) {
textEl.style.fontSize = `${px}px`;
const doc = textEl.ownerDocument;
const spans = lines.map((line, i) => {
const s = doc.createElementNS(NS, 'tspan');
s.setAttribute('x', String(rx + rw * align));
s.setAttribute('y', String((baseline ?? ry + px * 0.8) + i * px * lh));
s.textContent = line;
return s;
});
textEl.replaceChildren(...spans.flatMap((s, i) => (i && lines[i] && lines.slice(0, i).some(Boolean) ? [gap(doc), s] : [s])));
if (!lines.some(Boolean)) return;
const ink = textEl.getBBox();
let dy = 0;
if (ink.y + ink.height > ry + rh) dy = ry + rh - (ink.y + ink.height);
if (ink.y + dy < ry) dy = ry - ink.y;
if (dy) for (const s of spans) s.setAttribute('y', String(Number(s.getAttribute('y')) + dy));
}
function gap(doc) {
const g = doc.createElementNS(NS, 'tspan');
g.setAttribute('font-size', '0');
g.textContent = ' ';
return g;
}
function sampleFits(textEl, rx, rw) {
const ink = textEl.getBBox();
if (!(ink.width > 0)) return true;
return ink.x >= rx - 0.5 && ink.x + ink.width <= rx + rw + 0.5;
}
function restore(textEl, drawn) {
textEl.style.fontSize = drawn.style ?? '';
if (!drawn.style) textEl.style.removeProperty('font-size');
textEl.replaceChildren(...drawn.nodes.map(n => n.cloneNode(true)));
textEl.removeAttribute('data-hsvg-fitted');
}
function drawnState(textEl) {
const win = textEl.ownerDocument.defaultView;
const first = textEl.querySelector('tspan[y]') || textEl;
const y = first.getAttribute('y');
return { nodes: [...textEl.childNodes].map(n => n.cloneNode(true)), text: textEl.textContent, fontPx: parseFloat(win.getComputedStyle(textEl).fontSize) || 16, baseline: y !== null && y !== '' ? Number(y.split(/[\s,]+/)[0]) : null, style: textEl.style.fontSize };
}
function fitGeometry(textEl, regionEl) {
const win = textEl.ownerDocument.defaultView;
const b = regionEl.getBBox();
const m = textEl.getCTM().inverse().multiply(regionEl.getCTM());
const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => new win.DOMPoint(x, y).matrixTransform(m));
const rx = Math.min(...pts.map(p => p.x)); const ry = Math.min(...pts.map(p => p.y));
const rw = Math.max(...pts.map(p => p.x)) - rx; const rh = Math.max(...pts.map(p => p.y)) - ry;
return rw > 0 && rh > 0 ? { rx, ry, rw, rh } : null;
}
function textMeasurer(textEl) {
const probe = textEl.ownerDocument.createElementNS(NS, 'tspan');
textEl.replaceChildren(probe);
return (px) => (s) => { textEl.style.fontSize = `${px}px`; probe.textContent = s; return probe.getComputedTextLength(); };
}
function drawFit(textEl, { px, lines }, geom, drawn, lh) {
const win = textEl.ownerDocument.defaultView;
const anchor = win.getComputedStyle(textEl).textAnchor;
const align = anchor === 'middle' ? 0.5 : anchor === 'end' ? 1 : 0;
draw(textEl, { px, lines }, { ...geom, align, lh, baseline: drawn.baseline });
}
function restoreDrawn(textEl, drawn) { restore(textEl, drawn); }
function replays(textEl, regionEl, value, drawn) {
if (plain(value) !== plain(drawn.text)) return false;
restore(textEl, drawn);
const g = fitGeometry(textEl, regionEl);
return !!g && sampleFits(textEl, g.rx, g.rw);
}


};
defs[37] = function (exp) { 'use strict'; // engine/v2/src/marks.mjs
exp.recordOf = recordOf;
const SIDES = ['left', 'right', 'near', 'far'];
const KEEPS = ['keep-inside', 'keep-clear', 'keep-empty'];
const words = (a) => String(a?.['data-hsvg-role'] ?? '').split(/\s+/).filter(Boolean);
const roleOf = (a) => words(a).find(w => !SIDES.includes(w) && !KEEPS.includes(w)) ?? null;
const boxOf = (a) => (a?.['data-hsvg-fit'] !== undefined ? (a['data-hsvg-fit'] || 'text') : a?.['data-hsvg-repeat'] !== undefined ? 'repeat' : null);
function recordOf(root) {
const m = root?.children?.find(c => c.name === 'metadata');
try { const j = JSON.parse((m?.children || []).map(c => c.text ?? '').join('')); return j && typeof j === 'object' && !Array.isArray(j) ? j : {}; } catch { return {}; }
}

exp.SIDES = SIDES; exp.KEEPS = KEEPS; exp.roleOf = roleOf; exp.boxOf = boxOf;
};
defs[38] = function (exp) { 'use strict'; // engine/v2/web/input-web.mjs
exp.controlName = controlName; exp.attachInput = attachInput; exp.stageFocus = stageFocus; exp.contrastOf = contrastOf; exp.focusColour = focusColour; exp.focusRing = focusRing; exp.ringFilter = ringFilter; exp.canRing = canRing;
const keyOwner = new WeakMap();
const TAP_PX = 10;
const mountedIn = new WeakMap();
const SVGNS = 'http://www.w3.org/2000/svg';
let ringCount = 0;
const isPress = (k) => k === 'button' || k === 'toggle';
const gestures = (it) => (it?.c.kind.includes('.') ? it.player.controlAccess(it.addr, it.cid)?.gestures ?? [] : null);
function groupStop(it, order) {
if (it?.c?.kind !== 'choice') return it;
const peers = order.filter(x => x.addr === it.addr && x.cid === it.cid);
return peers.find(x => x.el.getAttribute('tabindex') === '0') || peers[0] || it;
}
function controlName(c, option, on, tpl, drawnLabel) {
if (!on && c.disabledLabel) return tpl(c.disabledLabel);
return (option !== undefined ? tpl(c.options[option].label) : tpl(c.label)) || drawnLabel || undefined;
}
function attachInput(player, state, container, win, part = null, pointerOnly = false) {
const doc = win.document;
const cleanups = [];
const listen = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); cleanups.push(() => target.removeEventListener(type, fn, opts)); };
if (!mountedIn.has(doc)) mountedIn.set(doc, []);
mountedIn.get(doc).push(container);
if (!keyOwner.has(doc)) keyOwner.set(doc, container);
listen(container, 'pointerdown', () => keyOwner.set(doc, container), true);
const owner = () => { const live = mountedIn.get(doc) || []; const o = keyOwner.get(doc); return live.includes(o) ? o : live[0]; };
const forMe = (ev) => {
if (state.destroyed || !container.isConnected) return false;
if (container.contains(ev.target)) return true;
const a = doc.activeElement;
return (!a || a === doc.body || a === doc.documentElement) && owner() === container;
};
const first = (ev) => { if (ev.isTrusted && !state.stopped && !player.state.firstInput) report(player.firstInput()); };
listen(container, 'pointerdown', first, true);
listen(doc, 'keydown', (ev) => forMe(ev) && first(ev), true);
const KEY = /^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$/;
const LOOKS = ['disabled', 'pressed', 'selected', 'focus', 'hover', 'idle'];
let items = [];
const byEl = new Map();
let drag = null;
let slide = null;
const personHold = part?.holds(player, win) || (() => {});
const bands = new Map();
const pressed = new Set();
const heldKeys = new Map();
let hover = null;
const ringId = `${state.namespace || ''}hsvg-focus-${++ringCount}`;
const style = doc.createElement('style');
if (state.nonce) style.nonce = state.nonce;
cleanups.push(() => style.remove());
doc.head.appendChild(style);
let ringDefs = null;
let ringOn = null;
let ringKey = '';
let ringCopy = null;
let copyKey = '';
cleanups.push(() => ringCopy?.remove());
const ringColour = () => focusColour(state.drawing?.theme);
const fv = (sel) => `[data-player-keys] ${sel}:focus`;
const styleFor = (c) => `[data-player-control]:focus{outline:none}${fv('[data-player-control]')}{outline:3px solid ${c};outline-offset:2px}[data-player-control]{cursor:pointer}[data-player-control][aria-disabled=true]{cursor:default}[data-player-control][role=slider],[data-player-control][aria-roledescription=draggable]{touch-action:none}`
+ `${fv(`[data-player-ring="${ringId}"]`)}{outline:none;filter:url(#${ringId})}`
+ `@media (forced-colors:active){${fv('[data-player-control]')},${fv(`[data-player-ring="${ringId}"]`)}{filter:none;outline:3px solid Highlight;outline-offset:2px}}`
+ `${fv(`[data-player-ring="${ringId}-copy"]`)}{outline:none}[data-hsvg-ring-copy=forced]{outline:3px solid Highlight;outline-offset:2px}`;
style.textContent = styleFor(ringColour());
const mat = (m) => `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => Math.round(v * 1e4) / 1e4).join(' ')})`;
const clipsOf = (el) => { const out = []; for (let n = el.parentNode; n && n !== container && n.nodeType === 1; n = n.parentNode) { const cp = win.getComputedStyle(n).clipPath; if (cp && cp !== 'none') out.unshift([n, cp]); } return out; };
function ring() {
const el = doc.activeElement;
const want = el && byEl.has(el) ? el : null;
if (ringOn && ringOn !== want) { ringOn.removeAttribute('data-player-ring'); ringOn = null; }
const c = ringColour();
const css = styleFor(c);
if (style.textContent !== css) style.textContent = css;
const forced = !!win.matchMedia?.('(forced-colors: active)').matches;
const clips = want && want.id && (forced || canRing(want, win)) ? clipsOf(want) : [];
const shown = clips.length && keyed;
if (!shown && ringCopy) { ringCopy.remove(); ringCopy = null; copyKey = ''; }
if (!want || (!clips.length && (forced || !canRing(want, win)))) { if (want) want.removeAttribute('data-player-ring'); return; }
let on = want;
if (clips.length) {
set(want, 'data-player-ring', `${ringId}-copy`); ringOn = want;
if (!shown) return;
const top = clips[0][0];
ringCopy ??= build(['g', { 'data-hsvg-ring-copy': '', 'aria-hidden': 'true', 'pointer-events': 'none' }]);
set(ringCopy, 'data-hsvg-ring-copy', forced ? 'forced' : '');
set(ringCopy, 'filter', forced ? null : `url(#${ringId})`);
if (ringCopy.parentNode !== top.parentNode || ringCopy.previousSibling !== top) top.parentNode.insertBefore(ringCopy, top.nextSibling);
let prev = top.parentNode.getScreenCTM?.();
if (!prev) return;
const layers = [];
for (const [n, cp] of clips) { const m = n.getScreenCTM(); layers.push(['g', { transform: mat(prev.inverse().multiply(m)), 'clip-path': cp }]); prev = m; }
layers.push(['use', { href: `#${want.id}`, transform: mat(prev.inverse().multiply(want.parentNode.getScreenCTM())) }]);
const k = JSON.stringify(layers);
if (k !== copyKey) { copyKey = k; let tree = layers.at(-1); for (let i = layers.length - 2; i >= 0; i--) tree = [...layers[i], [tree]]; ringCopy.replaceChildren(build(tree)); }
if (forced) return;
on = ringCopy;
}
const m = on.getScreenCTM?.();
let box = null; try { box = on.getBBox(); } catch {   }
const scale = m ? Math.hypot(m.a, m.b) : 0;
if (!(scale > 0) || !box || !(box.width > 0 || box.height > 0)) { want.removeAttribute('data-player-ring'); return; }
const plan = focusRing(c, scale);
const key = `${on === want}|${plan.focus}|${plan.halo}|${plan.radii.join(',')}|${box.x},${box.y},${box.width},${box.height}`;
if (!ringDefs) {
ringDefs = doc.createElement('div');
ringDefs.setAttribute('data-hsvg-ring', '');
ringDefs.setAttribute('aria-hidden', 'true');
ringDefs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
ringDefs.appendChild(build(['svg', { width: '0', height: '0' }]));
cleanups.push(() => ringDefs.remove());
}
if (!ringDefs.isConnected) container.appendChild(ringDefs);
if (key !== ringKey) { ringKey = key; ringDefs.firstChild.replaceChildren(build(ringFilter(ringId, plan, box, on === want))); }
set(want, 'data-player-ring', on === want ? ringId : `${ringId}-copy`);
ringOn = want;
}
const build = ([name, attrs, kids = []]) => { const e = doc.createElementNS(SVGNS, name); for (const [k, v] of Object.entries(attrs)) { if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v); } for (const k of kids) e.appendChild(build(k)); return e; };
listen(win, 'resize', () => { if (!state.destroyed) ring(); });
const native = typeof win.Element?.prototype?.checkVisibility === 'function';
const SEEN = { visibilityProperty: true };
const visible = (el) => {
if (!el || !el.isConnected) return false;
if (native) { if (!el.checkVisibility(SEEN)) return false; } else {
for (let n = el; n && n !== container; n = n.parentElement) {
const s = win.getComputedStyle(n);
if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return false;
}
}
const b = el.getBoundingClientRect();
return b.width > 0 && b.height > 0;
};
const dialogEls = () => player.openDialogs?.().map(d => state.drawing?.slots?.[d.id]?.dom).filter(Boolean) || [];
const inDialog = (el) => { const ds = dialogEls(); return !ds.length || ds[ds.length - 1].contains(el); };
const live = (it) => visible(it.el) && inDialog(it.el) && player.controlEnabled(it.addr, it.cid, it.option);
const modalSet = new Map();
const tops = () => {
const t = (player.openDialogs?.() || []).at(-1); const el = t && state.drawing?.slots?.[t.id]?.dom;
if (!t) return [];
const inTop = (w) => { const into = w.getAttribute('data-player-into'); if (into === t.id) return true; const s = state.drawing?.slots?.[into]?.dom; return !!(el && s && el.contains(s)); };
return [el, ...[...container.querySelectorAll('[data-player-into]')].filter(inTop)].filter(Boolean);
};
function modal() {
const want = new Map();
const put = (el, k, v) => { if (!want.has(el)) want.set(el, {}); want.get(el)[k] = v; if (k === 'inert' && el.namespaceURI === SVGNS) want.get(el)['aria-hidden'] = 'true'; };
const ds = player.openDialogs?.() || [];
const top = tops();
for (const d of ds) {
const el = state.drawing?.slots?.[d.id]?.dom;
if (!el) continue;
const ws = [...container.querySelectorAll(`[data-player-into="${d.id}"]`)];
for (const x of ws.length ? ws : [el]) { put(x, 'role', 'dialog'); put(x, 'aria-modal', 'true'); put(x, 'aria-label', tpl(player.shellId, d.label) || null); }
}
const root = state.drawing?.root?.dom;
if (top.length && root) {
const keep = (el) => top.some(t => t === el || el.contains(t) || t.contains(el));
for (const t of top) for (let n = t; n && n !== root && n.parentElement && root.contains(n); n = n.parentElement) for (const s of n.parentElement.children) if (!keep(s)) put(s, 'inert', '');
if (!top.some(t => root.contains(t))) put(root, 'inert', '');
for (const w of container.querySelectorAll('[data-player-widget]')) if (!keep(w)) put(w, 'inert', '');
}
for (const [el, had] of modalSet) for (const k of Object.keys(had)) if (!want.get(el) || !(k in want.get(el))) { if (had[k] === null) el.removeAttribute(k); else el.setAttribute(k, had[k]); delete had[k]; }
for (const [el, ks] of want) {
const had = modalSet.get(el) || {};
for (const [k, v] of Object.entries(ks)) { if (!(k in had)) { if (k === 'inert' && el.hasAttribute('inert')) continue; had[k] = el.getAttribute(k); } set(el, k, v); }
modalSet.set(el, had);
}
for (const [el, had] of modalSet) if (!Object.keys(had).length) modalSet.delete(el);
}
const tpl = (addr, t) => { try { return t ? String(player.template(addr, t)) : ''; } catch { return ''; } };
const set = (el, k, v) => { if (pointerOnly && k === 'tabindex') v = null; if (v === null || v === undefined) el.removeAttribute(k); else if (el.getAttribute(k) !== String(v)) el.setAttribute(k, String(v)); };
let keyed = true;
const modality = (k) => { if (k === keyed || state.destroyed) return; keyed = k; set(container, 'data-player-keys', k ? '' : null); if (state.drawing && !state.stopped) looks(); };
set(container, 'data-player-keys', '');
cleanups.push(() => container.removeAttribute('data-player-keys'));
listen(doc, 'keydown', (ev) => { if (!ev.ctrlKey && !ev.altKey && !ev.metaKey && !/^(Shift|Control|Alt|Meta|AltGraph|CapsLock|Fn|OS)$/.test(ev.key)) modality(true); }, true);
listen(doc, 'pointerdown', () => modality(false), true);
function collect() {
const list = [];
for (const [addr, f] of Object.entries(state.drawing.frames)) {
for (const [cid, c] of Object.entries(player.def(addr)?.controls || {})) {
const targets = c.kind === 'choice' ? Object.entries(c.options || {}).map(([o, x]) => [x.target, o]) : [[c.target, undefined]];
for (const [t, option] of targets) {
const node = f.byLocal.get(t);
if (node?.dom) list.push({ addr, cid, c, option, node, el: node.dom, player });
}
}
}
list.sort((a, b) => (a.el === b.el ? 0 : a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1));
return list;
}
let seen = -1;
let stageFrame = null;
const shellAddr = (addr) => !!player.shellId && (addr === player.shellId || addr.startsWith(player.shellId + '/'));
function sync(force = false) {
if (!state.drawing) return;
modal();
const rev = `${player.state.revision}|${player.scene}`;
if (!force && rev === seen) { looks(); return; }
seen = rev;
const a = doc.activeElement;
const lost = (!a || a === doc.body || a === doc.documentElement) && lastFocus && (!lastFocus.isConnected || leaving(lastFocus));
const had = a && byEl.has(a) ? byEl.get(a) : lost ? byEl.get(lastFocus) || null : null;
const before = items;
const shownStage = stageFrame;
stageFrame = state.drawing.frames[player.scene] || null;
items = collect();
byEl.clear();
for (const it of items) byEl.set(it.el, it);
if (drag && (!drag.item.el.isConnected || !byEl.has(drag.item.el))) { drag = null; personHold('drag', false); }
const groups = new Map();
for (const it of items) {
const { el, c, addr } = it;
const on = player.controlEnabled(addr, it.cid, it.option);
const shown = visible(el) && inDialog(el);
set(el, 'data-player-control', '');
const name = controlName(c, it.option, on, t => tpl(addr, t), it.node.attrs?.['data-hsvg-label']);
set(el, 'aria-label', name || null);
set(el, 'aria-disabled', on ? null : 'true');
if (isPress(c.kind) || c.kind === 'snapshot') { set(el, 'role', c.kind === 'toggle' ? 'checkbox' : 'button'); set(el, 'tabindex', shown && on ? 0 : -1); }
if (c.kind === 'toggle') { let v = false; try { v = player.read(addr, c.value) === true; } catch { v = false; } set(el, 'aria-checked', v ? 'true' : 'false'); }
if (c.kind === 'drag') {
set(el, 'role', 'button'); set(el, 'aria-roledescription', 'draggable');
set(el, 'aria-pressed', drag?.item.el === el ? 'true' : 'false'); set(el, 'tabindex', shown && on ? 0 : -1);
}
if (c.kind === 'slider' || c.kind === 'dial') {
const d = player.controlValueDecl(addr, it.cid);
set(el, 'role', 'slider'); set(el, 'tabindex', shown && on ? 0 : -1);
set(el, 'aria-valuemin', d?.minimum); set(el, 'aria-valuemax', d?.maximum); set(el, 'aria-valuenow', player.controlValue(addr, it.cid));
set(el, 'aria-valuetext', c.valueText ? tpl(addr, c.valueText) : null);
set(el, 'aria-orientation', c.kind === 'dial' ? null : c.axis === 'y' ? 'vertical' : 'horizontal');
}
const ax = gestures(it) && player.controlAccess(addr, it.cid);
if (ax) {
const num = ax.role === 'slider' || ax.role === 'spinbutton'; const on2 = ax.role === 'checkbox' || ax.role === 'switch';
set(el, 'role', ax.role); set(el, 'tabindex', shown && on ? 0 : -1); set(el, 'aria-valuetext', ax.valueText);
set(el, 'aria-valuenow', num ? ax.valueNow : null); set(el, 'aria-valuemin', num ? ax.valueMin : null); set(el, 'aria-valuemax', num ? ax.valueMax : null);
set(el, 'aria-checked', on2 ? String(ax.valueNow === true) : null);
}
if (c.kind === 'choice') {
set(el, 'role', 'radio');
let checked = false;
try { checked = JSON.stringify(player.optionValue(addr, c, c.options[it.option])) === JSON.stringify(player.controlValue(addr, it.cid)); } catch { checked = false; }
set(el, 'aria-checked', checked ? 'true' : 'false');
const key = `${addr}#${it.cid}`;
if (!groups.has(key)) groups.set(key, []);
if (shown && on) groups.get(key).push({ it, checked });
set(el, 'tabindex', -1);
}
}
bandsFor(items);
radioGroups(items);
roving(groups);
if (had && (!had.el.isConnected || leaving(had.el) || !visible(had.el))) {
const order = items.filter(x => visible(x.el) && player.controlEnabled(x.addr, x.cid, x.option));
const usable = new Set(order.map(x => x.el));
let next = null;
if (had.el.isConnected && !leaving(had.el)) {
next = order.find(x => had.el.compareDocumentPosition(x.el) & 4) || [...order].reverse().find(x => had.el.compareDocumentPosition(x.el) & 2);
} else if (stageFrame !== shownStage && !shellAddr(had.addr)) {
next = null;
} else {
const i = before.findIndex(x => x.el === had.el);
const pick = (list) => list.find(x => usable.has(x.el));
next = i < 0 ? null : (pick(before.slice(i + 1)) || pick(before.slice(0, i).reverse()));
if (next) next = byEl.get(next.el);
}
const stage = player.scene;
next ??= stageFocus(order, stage, stageFrame !== shownStage ? player.def(stage)?.firstFocus : undefined);
next = groupStop(next, order);
next?.el.focus({ preventScroll: true });
}
looks();
}
const radios = new Map();
function radioGroups(list) {
const want = new Map();
for (const it of list) if (it.c.kind === 'choice') { const k = `${it.addr}#${it.cid}`; if (!want.has(k)) want.set(k, []); want.get(k).push(it); }
for (const [k, opts] of want) {
const els = opts.map(x => x.el);
let g = els[0].parentNode;
while (g && g !== container && !els.every(e => g.contains(e))) g = g.parentNode;
if (!g || g === container || !container.contains(g) || list.some(x => !els.includes(x.el) && g.contains(x.el))) g = null;
let r = radios.get(k);
if (r && (g ? r.el !== g : !r.made || r.el.nextSibling !== els[0])) { unGroup(r); r = null; }
if (!r) {
r = g ? { el: g, made: false } : { el: build(['g', { 'data-hsvg-made': '' }]), made: true };
if (r.made) { els[0].parentNode.insertBefore(r.el, els[0]); const el = r.el; cleanups.push(() => el.remove()); }
radios.set(k, r);
}
const { addr, cid, c } = opts[0];
set(r.el, 'data-hsvg-group', '');
set(r.el, 'role', 'radiogroup');
set(r.el, 'aria-label', tpl(addr, c.label) || null);
set(r.el, 'aria-disabled', player.controlEnabled(addr, cid) ? null : 'true');
set(r.el, 'aria-owns', r.made ? els.map(e => e.id).join(' ') : null);
}
for (const [k, r] of radios) if (!want.has(k)) { unGroup(r); radios.delete(k); }
}
function unGroup(r) {
if (r.made) { r.el.remove(); return; }
for (const a of ['data-hsvg-group', 'role', 'aria-label', 'aria-disabled', 'aria-owns']) r.el.removeAttribute(a);
}
function roving(groups) {
if (!groups) {
groups = new Map();
for (const it of items) {
if (it.c.kind !== 'choice') continue;
const key = `${it.addr}#${it.cid}`;
if (!groups.has(key)) groups.set(key, []);
if (live(it)) groups.get(key).push({ it, checked: it.el.getAttribute('aria-checked') === 'true' });
}
}
const a = doc.activeElement;
for (const opts of groups.values()) {
const stop = opts.find(o => o.it.el === a) || opts.find(o => o.checked) || opts[0];
for (const o of opts) set(o.it.el, 'tabindex', o === stop ? 0 : -1);
}
}
function looks() {
for (const it of items) {
if (it.c.kind === 'drag') set(it.el, 'aria-pressed', drag?.item.el === it.el ? 'true' : 'false');
const lk = it.node.children.filter(n => n.name && 'data-hsvg-variant' in n.attrs && LOOKS.includes(n.attrs['data-hsvg-variant']));
if (!lk.length) continue;
const has = new Set(lk.map(n => n.attrs['data-hsvg-variant']));
const on = player.controlEnabled(it.addr, it.cid, it.option);
const want = { disabled: !on, pressed: pressed.has(it.el) || drag?.item.el === it.el, selected: (it.c.kind === 'choice' || it.c.kind === 'toggle') && it.el.getAttribute('aria-checked') === 'true', focus: keyed && doc.activeElement === it.el, hover: hover === it.el, idle: true };
const pick = LOOKS.find(l => want[l] && has.has(l)) || 'idle';
for (const n of lk) state.drawing.set(n, 'display', n.attrs['data-hsvg-variant'] === pick ? undefined : 'none');
}
ring();
}
let opener = null;
player.listeners.push(({ deliveries }) => {
for (const d of deliveries) {
if (d.kind === 'open' && player.source === 'person') { opener = doc.activeElement; win.queueMicrotask(() => { sync(true); const first = items.find(x => live(x) && dialogEls().at(-1)?.contains(x.el)); first?.el.focus({ preventScroll: true }); }); }
if (d.kind === 'close') win.queueMicrotask(() => { sync(true); const back = opener && byEl.get(opener); if (back && live(back)) opener.focus({ preventScroll: true }); else items.find(live)?.el.focus({ preventScroll: true }); opener = null; });
}
});
const report = (r) => { if (r && r.ok === false) { if (state.fault) state.fault(r, 'control'); else state.errors.push(r.fault.message); } };
const after = () => state.after();
const itemAt = (target) => { for (let n = target; n && n !== container; n = n.parentNode) if (byEl.has(n)) return byEl.get(n); return null; };
const bandOf = (el) => { const b = bands.get(el); return b && byEl.get(b.el) === b && live(b) ? b : null; };
const hitAt = (target, x, y) => {
const it = itemAt(target);
if (it) return { it, onTarget: true };
if (!bands.size || x === undefined || !doc.elementsFromPoint) return { it: bandOf(target), onTarget: false };
let band = null;
for (const el of doc.elementsFromPoint(x, y)) {
if (!container.contains(el)) break;
const t = itemAt(el);
if (t) return band ? { it: t, onTarget: true } : { it: null };
band ??= bandOf(el);
}
return { it: band, onTarget: false };
};
const activate = (it, arg, trusted) => {
state.trustedActivation = !!trusted;
try { report(player.activate(it.addr, it.cid, arg)); } finally { state.trustedActivation = false; }
after();
};
const screenOf = (p) => (part ? part.screen(p) : p?.getScreenCTM?.());
const toParent = (el, x, y) => { const m = screenOf(el.parentNode); return m ? new win.DOMPoint(x, y).matrixTransform(m.inverse()) : { x, y }; };
const dropEls = (it) => (it.c.drops || []).map(d => [d, state.drawing.frames[it.addr]?.byLocal.get(d)?.dom]).filter(([, e]) => e && visible(e));
const dropName = (e) => (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim();
function moveTo(dx, dy) { drag.item.el.setAttribute('transform', `${drag.base ? drag.base + ' ' : ''}translate(${dx} ${dy})`); }
function pickUp(it, keyboard, x = 0, y = 0) {
drag = { item: it, base: it.el.getAttribute('transform') || '', start: keyboard ? null : toParent(it.el, x, y), keyboard, dropIndex: -1 };
const unsnapped = it.c.snap === true && unsnap(it);
personHold('drag', true);
report(player.hold(it.addr, it.cid, true)); after();
if (unsnapped && drag?.item === it) moveTo(0, 0);
looks();
}
function release(drop) {
const it = drag.item;
if (it.c.snap === true) { const t = it.node.attrs.transform; if (t) it.el.setAttribute('transform', t); else it.el.removeAttribute('transform'); }
else if (drag.base) it.el.setAttribute('transform', drag.base); else it.el.removeAttribute('transform');
drag = null;
report(player.hold(it.addr, it.cid, false));
if (drop !== null && it.c.snap === true) snapDrop(it, drop);
else if (drop !== null) activate(it, drop, true); else after();
personHold('drag', false);
looks();
}
function snapDrop(it, drop) {
let accepted = false;
try { accepted = drop !== '' && (it.c.drops || []).includes(drop) && (it.c.accept === undefined || player.eval(it.addr, it.c.accept, { event: { drop } }) === true); } catch { accepted = false; }
state.trustedActivation = true;
let r;
try { r = player.activate(it.addr, it.cid, drop); report(r); } finally { state.trustedActivation = false; }
if (accepted && r?.ok && !r.ignored && !state.stopped && player.state.blocks[it.addr]) {
report(player.snap(it.addr, it.cid, drop));
}
after();
}
function unsnap(it) {
if (player.state.blocks[it.addr]?.snaps?.[it.cid] === undefined) return false;
report(player.snap(it.addr, it.cid));
return true;
}
function keyboardDropMove(dir) {
const drops = dropEls(drag.item);
if (!drops.length) return;
drag.dropIndex = (drag.dropIndex + dir + drops.length + (drag.dropIndex < 0 && dir < 0 ? 1 : 0)) % drops.length;
const [, target] = drops[drag.dropIndex];
const a = drag.item.el.getBoundingClientRect(); const b = target.getBoundingClientRect();
if (!(b.width > 0 || b.height > 0)) return;
const said = dropName(target);
if (said) state.announce?.(said);
const p0 = toParent(drag.item.el, a.x + a.width / 2, a.y + a.height / 2); const p1 = toParent(drag.item.el, b.x + b.width / 2, b.y + b.height / 2);
const cur = /translate\(([-\d.e]+) ([-\d.e]+)\)$/.exec(drag.item.el.getAttribute('transform') || '');
moveTo((cur ? +cur[1] : 0) + p1.x - p0.x, (cur ? +cur[2] : 0) + p1.y - p0.y);
}
const at = (p, axis) => (axis === 'y' ? p.y : p.x);
const matrixOf = (s) => { if (!s) return null; const g = doc.createElementNS(SVGNS, 'g'); g.setAttribute('transform', s); return g.transform.baseVal.consolidate()?.matrix || null; };
function geo(it) {
let box; try { box = it.el.getBBox(); } catch { return null; }
const c = new win.DOMPoint(box.x + box.width / 2, box.y + box.height / 2);
const base = matrixOf(it.node.base?.transform);
const drawn = base ? c.matrixTransform(base) : c;
const pm = it.el.parentNode?.getScreenCTM?.(); const em = it.el.getScreenCTM?.();
const now = pm && em ? c.matrixTransform(pm.inverse().multiply(em)) : drawn;
return { box, centre: c, drawn, now };
}
const shareAt = (it, g, place) => { const [a, b] = it.c.range || [0, 1]; return (place - at(g.drawn, it.c.axis) - a) / (b - a || 1); };
const deg = (y, x) => Math.atan2(y, x) * 180 / Math.PI;
const wrap = (a) => ((a % 360) + 540) % 360 - 180;
const hand = () => (state.face ? -1 : 1);
function turnGeo(it) {
const [px, py] = (it.node.attrs['data-hsvg-pivot'] || '0 0').split(/[\s,]+/).map(Number);
let em = it.el.getScreenCTM?.(); let pm = it.el.parentNode?.getScreenCTM?.();
let box; try { box = it.el.getBBox(); } catch { return null; }
if (!em || !pm) return null;
const rel = pm.inverse().multiply(em);
pm = screenOf(it.el.parentNode); em = pm.multiply(rel);
const base = matrixOf(it.node.base?.transform) || new win.DOMMatrix();
const P = new win.DOMPoint(px, py).matrixTransform(base);
const C = new win.DOMPoint(box.x + box.width / 2, box.y + box.height / 2).matrixTransform(base);
const R0 = Math.max(...[[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]].map(([x, y]) => { const q = new win.DOMPoint(x, y).matrixTransform(base); return Math.hypot(q.x - P.x, q.y - P.y); }));
const scale = Math.hypot(pm.a, pm.b) || 1;
const R = Math.max(R0, 22 / scale);
const [dx, dy] = Math.hypot(C.x - P.x, C.y - P.y) > 0.1 * R0 ? [C.x - P.x, C.y - P.y] : [0, -1];
const turned = base.inverse().multiply(rel);
const [a, b] = it.c.range || [0, 1];
const d = player.controlValueDecl(it.addr, it.cid);
const v = player.controlValue(it.addr, it.cid);
const want = d && typeof v === 'number' ? a + (v - d.minimum) / (d.maximum - d.minimum || 1) * (b - a) : 0;
return { P, R, scale, c: new win.DOMPoint(px, py).matrixTransform(em), dir: deg(pm.b * dx + pm.d * dy, pm.a * dx + pm.c * dy), turn: want + wrap(deg(turned.b, turned.a) - want) };
}
function turnTo(it, x, y) {
const t = slide.turn;
if (Math.hypot(x - t.c.x, y - t.c.y) < 8) return;
const a = deg(y - t.c.y, x - t.c.x);
if (t.last !== undefined) t.sum += hand() * wrap(a - t.last);
t.last = a;
const [from, to] = it.c.range || [0, 1];
const turn = Math.max(Math.min(from, to), Math.min(Math.max(from, to), t.turn + t.sum));
state.drawing?.hold?.(it.node, { addr: it.addr, axis: 'angle', at: turn });
const v = player.sliderValueAt(it.addr, it.cid, (turn - from) / (to - from || 1));
if (v !== null && v !== player.controlValue(it.addr, it.cid)) activate(it, v, true);
else state.repaint?.();
}
function turnTap(it, ev) {
const t = slide.turn;
if (performance.now() - t.at > 300 || Math.hypot(ev.clientX - t.down.x, ev.clientY - t.down.y) > 4) return;
if (Math.hypot(ev.clientX - t.c.x, ev.clientY - t.c.y) < 0.4 * t.R * t.scale) return;
const [from, to] = it.c.range || [0, 1];
const lo = Math.min(from, to); const hi = Math.max(from, to);
const a0 = hand() * wrap(deg(ev.clientY - t.c.y, ev.clientX - t.c.x) - t.dir);
const a = [a0, a0 - 360, a0 + 360].find(x => x >= lo - 1e-9 && x <= hi + 1e-9);
if (a === undefined) return;
const v = player.sliderValueAt(it.addr, it.cid, (a - from) / (to - from || 1));
if (v !== null && v !== player.controlValue(it.addr, it.cid)) activate(it, v, true);
}
function bandsFor(list) {
const want = new Set();
for (const it of list) {
if ((it.c.kind !== 'slider' && it.c.kind !== 'dial') || !Array.isArray(it.c.range) || !it.el.parentNode) continue;
let band = [...bands].find(([, x]) => x.el === it.el)?.[0];
if (it.c.kind === 'dial') {
const t = turnGeo(it);
if (!t) continue;
if (band && band.parentNode !== it.el.parentNode) { band.remove(); bands.delete(band); band = null; }
if (!band) {
band = build(['circle', { fill: 'none', 'pointer-events': 'all', 'aria-hidden': 'true', 'data-hsvg-band': '', style: 'cursor:pointer;touch-action:none' }]);
it.el.parentNode.insertBefore(band, it.el);
cleanups.push(() => band.remove());
}
set(band, 'cx', t.P.x); set(band, 'cy', t.P.y); set(band, 'r', t.R);
} else if (!band || band.parentNode !== it.el.parentNode) {
const g = geo(it);
if (!g) continue;
if (band) { band.remove(); bands.delete(band); }
const base = matrixOf(it.node.base?.transform);
const { x, y, width: w, height: h } = g.box;
const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => { const q = new win.DOMPoint(px, py); return base ? q.matrixTransform(base) : q; });
const [a, b] = it.c.range; const lo = Math.min(a, b); const hi = Math.max(a, b);
let x0 = Math.min(...pts.map(q => q.x)); let x1 = Math.max(...pts.map(q => q.x)); let y0 = Math.min(...pts.map(q => q.y)); let y1 = Math.max(...pts.map(q => q.y));
if (it.c.axis === 'y') { y0 += lo; y1 += hi; } else { x0 += lo; x1 += hi; }
band = build(['rect', { x: String(x0), y: String(y0), width: String(Math.max(0, x1 - x0)), height: String(Math.max(0, y1 - y0)), fill: 'none', 'pointer-events': 'all', 'aria-hidden': 'true', 'data-hsvg-band': '', style: 'cursor:pointer;touch-action:none' }]);
it.el.parentNode.insertBefore(band, it.el);
cleanups.push(() => band.remove());
}
bands.set(band, it);
want.add(band);
const on = visible(it.el) && inDialog(it.el) && player.controlEnabled(it.addr, it.cid);
set(band, 'display', on ? null : 'none');
}
for (const band of [...bands.keys()]) if (!want.has(band)) { band.remove(); bands.delete(band); }
}
function held() {
if (!slide) return null;
const it = byEl.get(slide.item.el) || items.find(x => x.addr === slide.item.addr && x.cid === slide.item.cid);
if (!it) return null;
if (it.el !== slide.item.el) {
const g = slide.turn ? turnGeo(it) : geo(it);
if (!g) return null;
slide.item = it;
if (slide.turn) Object.assign(slide.turn, { c: g.c, R: g.R, scale: g.scale, dir: g.dir, last: undefined }); else slide.geo = g;
}
return it;
}
function follow(it, x, y, setValue = true) {
const g = slide.geo;
const [a, b] = it.c.range || [0, 1];
const p = toParent(it.el, x, y);
const place = Math.max(Math.min(a, b), Math.min(Math.max(a, b), at(p, it.c.axis) - slide.grab - at(g.drawn, it.c.axis)));
state.drawing?.hold?.(it.node, { addr: it.addr, axis: it.c.axis === 'y' ? 'y' : 'x', at: place });
const v = setValue ? player.sliderValueAt(it.addr, it.cid, (place - a) / (b - a || 1)) : null;
if (v !== null && v !== player.controlValue(it.addr, it.cid)) activate(it, v, true);
else state.repaint?.();
}
function letSlide() {
const it = held();
if (it) { state.drawing?.hold?.(it.node, null); state.repaint?.(); }
if (slide?.item.c.held) { report(player.hold(slide.item.addr, slide.item.cid, false)); after(); }
personHold('slide', false);
slide = null;
}
function slideBy(it, dir, end, page) {
const d = player.controlValueDecl(it.addr, it.cid);
if (!d) return;
const cur = player.controlValue(it.addr, it.cid);
const v = end ? (dir < 0 ? d.minimum : d.maximum) : Math.max(d.minimum, Math.min(d.maximum, +(cur + dir * (page ? player.sliderPage : player.sliderStep).call(player, it.addr, it.cid)).toFixed(10)));
const snapped = player.sliderValueAt(it.addr, it.cid, (v - d.minimum) / (d.maximum - d.minimum || 1));
if (snapped !== null && snapped !== cur) activate(it, snapped, true);
}
let tapDropped = false;
const PRESSING = ['button', 'toggle', 'choice', 'snapshot'];
let tapDown = null; let tapTaken = null; let tapLate = null;
const tapNow = (it) => { tapTaken = performance.now(); activate(it, it.option, true); };
const lateTap = (fire) => { if (!tapLate) return; const { it, timer } = tapLate; tapLate = null; win.clearTimeout(timer); if (fire && !state.stopped && live(it)) tapNow(it); };
listen(container, 'touchstart', () => { if (tapDown?.touch) tapDown.seen = true; }, true);
const dropAt = (x, y) => dropEls(drag.item).find(([, e]) => { const b = e.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; });
listen(container, 'pointerdown', (ev) => {
if (state.stopped) return;
tapDropped = false;
if (drag?.keyboard && ev.button === 0) { const hit = dropAt(ev.clientX, ev.clientY); tapDropped = true; release(hit ? hit[0] : ''); ev.preventDefault(); return; }
const { it, onTarget } = hitAt(ev.target, ev.clientX, ev.clientY);
lateTap(true);
tapTaken = null;
if (!it || !live(it) || ev.button !== 0) { tapDown = null; return; }
tapDown = PRESSING.includes(it.c.kind) ? { el: it.el, x: ev.clientX, y: ev.clientY, id: ev.pointerId, touch: ev.pointerType === 'touch', seen: false } : null;
const turning = it.c.kind === 'dial';
const g0 = it.c.kind === 'slider' || turning ? (turning ? turnGeo(it) : geo(it)) : null;
pressed.add(it.el);
if (isPress(it.c.kind)) { report(player.hold(it.addr, it.cid, true)); after(); } else looks();
if (g0 && it.c.held) { report(player.hold(it.addr, it.cid, true)); after(); }
if (turning && g0) {
slide = { item: it, geo: null, turn: { ...g0, sum: 0, last: undefined, at: performance.now(), down: { x: ev.clientX, y: ev.clientY } }, pointerId: ev.pointerId };
personHold('slide', true);
ev.target.setPointerCapture?.(ev.pointerId);
if (doc.activeElement !== it.el) it.el.focus({ preventScroll: true });
state.drawing?.hold?.(it.node, { addr: it.addr, axis: 'angle', at: g0.turn });
turnTo(it, ev.clientX, ev.clientY);
ev.preventDefault();
} else if (g0) {
const p = toParent(it.el, ev.clientX, ev.clientY);
slide = { item: it, geo: g0, grab: onTarget ? at(p, it.c.axis) - at(g0.now, it.c.axis) : 0, pointerId: ev.pointerId };
personHold('slide', true);
ev.target.setPointerCapture?.(ev.pointerId);
if (doc.activeElement !== it.el) it.el.focus({ preventScroll: true });
follow(it, ev.clientX, ev.clientY, !onTarget);
ev.preventDefault();
}
if (it.c.kind === 'drag') { pickUp(it, false, ev.clientX, ev.clientY); if (drag) drag.down = { x: ev.clientX, y: ev.clientY }; it.el.setPointerCapture?.(ev.pointerId); ev.preventDefault(); }
});
listen(container, 'pointermove', (ev) => {
if (state.stopped) return;
const { it } = slide ? { it: slide.item } : hitAt(ev.target);
if (it?.el !== hover) { hover = it?.el || null; looks(); }
if (slide && ev.pointerId === slide.pointerId) { const s = held(); if (s) (slide.turn ? turnTo : follow)(s, ev.clientX, ev.clientY); }
if (drag && !drag.keyboard) { const p = toParent(drag.item.el, ev.clientX, ev.clientY); moveTo(p.x - drag.start.x, p.y - drag.start.y); }
});
const up = (ev) => {
if (state.stopped) return;
const down = tapDown; tapDown = null;
letGo();
const near = down && ev.pointerId === down.id && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) <= TAP_PX;
if (down?.touch && !near) tapTaken = performance.now();
if (near && !state.stopped) {
const bandHit = bands.has(ev.target);
const it = bandHit ? hitAt(ev.target, ev.clientX, ev.clientY).it : itemAt(ev.target);
if (it && it.el === down.el && live(it)) {
if (!down.touch || !down.seen) { tapTaken = performance.now(); activate(it, it.option, ev.isTrusted); }
else tapLate = { it, timer: win.setTimeout(() => lateTap(true), 800) };
}
}
if (slide?.turn && ev.pointerId === slide.pointerId) { const s = held(); if (s) turnTap(s, ev); }
if (slide) letSlide();
if (drag && !drag.keyboard) {
if (drag.down && Math.hypot(ev.clientX - drag.down.x, ev.clientY - drag.down.y) <= TAP_PX) { drag.keyboard = true; drag.tap = true; moveTo(0, 0); looks(); return; }
const hit = dropAt(ev.clientX, ev.clientY);
release(hit ? hit[0] : '');
}
};
listen(container, 'pointerup', up);
const keep = (ev) => { if (slide || (drag && !drag.keyboard)) ev.preventDefault(); };
listen(container, 'touchstart', keep, { passive: false });
listen(container, 'touchmove', keep, { passive: false });
function letGo() {
if (!pressed.size) return;
for (const el of pressed) { const it = byEl.get(el); if (isPress(it?.c.kind)) report(player.hold(it.addr, it.cid, false)); }
pressed.clear(); after();
}
listen(container, 'pointercancel', () => { if (state.stopped) return; tapDown = null; letGo(); if (slide) letSlide(); if (drag && !drag.keyboard) release(null); });
listen(container, 'click', (ev) => {
if (state.stopped) return;
if (tapDropped) { tapDropped = false; return; }
lateTap(false);
if (tapTaken !== null && performance.now() - tapTaken < 1000) { tapTaken = null; return; }
tapTaken = null;
const it = bands.has(ev.target) ? hitAt(ev.target, ev.clientX, ev.clientY).it : itemAt(ev.target);
const g = gestures(it);
if (!it || !(PRESSING.includes(it.c.kind) || g?.includes('press'))) return;
if (!live(it)) return;
activate(it, g ? 'press' : it.option, ev.isTrusted);
});
listen(doc, 'keydown', (ev) => {
if (state.stopped || !forMe(ev)) return;
const it = byEl.get(doc.activeElement);
const code = ev.code;
if (!ev.repeat && KEY.test(code)) report(player.key(code));
if (code === 'Escape' && drag) { release(null); ev.preventDefault(); return; }
if (code === 'Tab' && player.openDialogs?.().length) {
const stops = tops().flatMap(t => [...t.querySelectorAll('[tabindex],button,input,select,textarea,a[href]')]).filter(e => e.tabIndex >= 0 && !e.disabled && !e.closest('[inert]') && visible(e));
const a = doc.activeElement; const i = stops.indexOf(a);
const to = !stops.length ? null : i < 0 ? stops[ev.shiftKey ? stops.length - 1 : 0] : ev.shiftKey && i === 0 ? stops.at(-1) : !ev.shiftKey && i === stops.length - 1 ? stops[0] : null;
if (to || !stops.length) { to?.focus({ preventScroll: true }); ev.preventDefault(); return; }
}
if (code === 'Escape' && player.openDialogs?.().length) {
const top = player.openDialogs().at(-1);
report(player.closeDialog(top.id)); after(); ev.preventDefault(); return;
}
if (drag?.keyboard) {
if (/^Arrow/.test(code)) { keyboardDropMove(code === 'ArrowLeft' || code === 'ArrowUp' ? -1 : 1); ev.preventDefault(); return; }
if (code === 'Enter' || code === 'Space') { const drops = dropEls(drag.item); release(drag.dropIndex >= 0 ? drops[drag.dropIndex][0] : ''); ev.preventDefault(); return; }
}
if (it && live(it) && !ev.repeat) {
const k = it.c.kind;
const g = code === 'Enter' || code === 'Space' ? 'press' : code === 'ArrowUp' || code === 'ArrowRight' ? 'up' : code === 'ArrowDown' || code === 'ArrowLeft' ? 'down' : null;
if (g && gestures(it)?.includes(g)) { activate(it, g, ev.isTrusted); ev.preventDefault(); return; }
if ((code === 'Enter' || code === 'Space') && (isPress(k) || k === 'snapshot')) {
if (isPress(k) && it.c.held) { pressed.add(it.el); report(player.hold(it.addr, it.cid, true)); }
activate(it, undefined, ev.isTrusted); ev.preventDefault(); return;
}
if ((code === 'Enter' || code === 'Space') && k === 'choice') { pressed.add(it.el); activate(it, it.option, ev.isTrusted); looks(); ev.preventDefault(); return; }
if ((code === 'Enter' || code === 'Space') && k === 'drag') { pickUp(it, true); ev.preventDefault(); return; }
if (k === 'choice' && /^(Arrow|Home$|End$)/.test(code)) {
const peers = items.filter(x => x.addr === it.addr && x.cid === it.cid && live(x));
const i = peers.indexOf(it);
const j = code === 'Home' ? 0 : code === 'End' ? peers.length - 1 : (i + (code === 'ArrowUp' || code === (state.face ? 'ArrowRight' : 'ArrowLeft') ? -1 : 1) + peers.length) % peers.length;
peers[j]?.el.focus({ preventScroll: true }); looks(); ev.preventDefault(); return;
}
if ((k === 'slider' || k === 'dial') && /^(Arrow|Home$|End$|Page)/.test(code)) {
const dir = (k === 'slider' && part?.key(code, it)) || (code === 'ArrowLeft' || code === 'ArrowDown' || code === 'Home' || code === 'PageDown' ? -1 : 1);
personHold('key', true);
pressed.add(it.el); slideBy(it, dir, code === 'Home' || code === 'End', /^Page/.test(code)); looks(); ev.preventDefault(); return;
}
}
if (ev.repeat && heldKeys.has(code)) { ev.preventDefault(); return; }
if (!ev.repeat) for (const x of items) {
if (!live(x)) continue;
const keys = x.option !== undefined ? x.c.options[x.option].keys : x.c.keys;
if (!keys?.includes(code)) continue;
if (isPress(x.c.kind) && x.c.held) { heldKeys.set(code, x); report(player.hold(x.addr, x.cid, true)); }
activate(x, x.option, ev.isTrusted); ev.preventDefault(); return;
}
});
listen(doc, 'keyup', (ev) => {
if (state.stopped) return;
if (!forMe(ev) && !heldKeys.has(ev.code)) return;
if (KEY.test(ev.code)) report(player.key(ev.code, true));
const hk = heldKeys.get(ev.code);
if (hk) { heldKeys.delete(ev.code); report(player.hold(hk.addr, hk.cid, false)); after(); }
const it = byEl.get(doc.activeElement);
if (it && pressed.has(it.el) && (ev.code === 'Enter' || ev.code === 'Space' || /^(Arrow|Home$|End$|Page)/.test(ev.code))) { pressed.delete(it.el); if (isPress(it.c.kind)) report(player.hold(it.addr, it.cid, false)); after(); }
});
listen(win, 'blur', () => { if (state.stopped) return; letGo(); for (const [code, hk] of heldKeys) { heldKeys.delete(code); report(player.hold(hk.addr, hk.cid, false)); } after(); });
let lastFocus = null;
const leaving = (el) => !!el.closest?.('[data-player-leaving]');
listen(container, 'focusin', (ev) => { lastFocus = byEl.has(ev.target) ? ev.target : null; if (byEl.get(ev.target)?.c.kind === 'choice') roving(); looks(); });
listen(container, 'focusout', (ev) => {
win.queueMicrotask(() => {
if (lastFocus === ev.target && ev.target.isConnected && !leaving(ev.target) && !container.contains(doc.activeElement)) lastFocus = null;
if (byEl.get(ev.target)?.c.kind === 'choice' && !state.stopped) roving();
});
looks();
});
const destroy = () => {
lateTap(false); personHold();
for (const c of cleanups.splice(0)) { try { c(); } catch {   } }
const live = mountedIn.get(doc) || [];
const i = live.indexOf(container); if (i >= 0) live.splice(i, 1);
if (keyOwner.get(doc) === container) keyOwner.delete(doc);
};
return { sync, destroy, items: () => items.map(({ addr, cid, option, el }) => ({ addr, cid, option, id: el.id, role: el.getAttribute('role'), tabindex: el.getAttribute('tabindex'), label: el.getAttribute('aria-label'), disabled: el.getAttribute('aria-disabled') === 'true' })) };
}
function stageFocus(order, stage, firstFocus) {
const inStage = (x) => x.addr === stage || x.addr.startsWith(stage + '/');
return (typeof firstFocus === 'string' && order.find(x => x.addr === stage && x.cid === firstFocus)) || order.find(inStage);
}
const RING = Object.freeze({ GAP_PX: 2, RING_PX: 3, HALO_PX: 2, FALLBACK: '#1a5fb4' });
const hexOf = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c.toLowerCase() : /^#[0-9a-f]{3}$/i.test(c || '') ? '#' + [...c.slice(1)].map(x => x + x).join('').toLowerCase() : null);
const lumOf = (c) => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
function contrastOf(a, b) { const [x, y] = [lumOf(a), lumOf(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
function focusColour(theme) {
const r = theme?.colorRoles || {};
return hexOf(r['accent-2']) || hexOf(r.accent) || RING.FALLBACK;
}
function focusRing(colour, scale) {
const focus = hexOf(colour) || RING.FALLBACK;
const halo = contrastOf(focus, '#ffffff') >= 3 || contrastOf(focus, '#ffffff') >= contrastOf(focus, '#111111') ? '#ffffff' : '#111111';
const u = (px) => Math.round((px / scale) * 1000) / 1000;
const radii = [u(RING.GAP_PX), u(RING.GAP_PX + RING.RING_PX), u(RING.GAP_PX + RING.RING_PX + RING.HALO_PX)];
return { focus, halo, radii, px: u(1), margin: u(RING.GAP_PX + RING.RING_PX + RING.HALO_PX + 4), contrast: contrastOf(focus, halo) };
}
function ringFilter(id, plan, box, withPart = true) {
const [r1, r2, r3] = plan.radii; const m = plan.margin;
const n = (v) => String(Math.round(v * 1000) / 1000);
const grow = (from, r, name) => {
const sd = r / 1.2816; const k = Math.max(1, sd / (0.1755 * (plan.px || 1)));
return [['feGaussianBlur', { in: from, stdDeviation: n(sd), result: name + 'b' }], ['feComponentTransfer', { in: name + 'b', result: name }, [['feFuncA', { type: 'linear', slope: n(k), intercept: n(0.5 - 0.1 * k) }]]]];
};
const flood = (colour, d, cut, name) => [['feFlood', { 'flood-color': colour, result: name + '0' }], ['feComposite', { in: name + '0', in2: d, operator: 'in', result: name + '1' }], ['feComposite', { in: name + '1', in2: cut, operator: 'out', result: name }]];
return ['filter', { id, filterUnits: 'userSpaceOnUse', x: n(box.x - m), y: n(box.y - m), width: n(box.width + 2 * m), height: n(box.height + 2 * m), 'color-interpolation-filters': 'sRGB' }, [
['feComponentTransfer', { in: 'SourceAlpha', result: 'a' }, [['feFuncA', { type: 'linear', slope: '100', intercept: '0' }]]],
...grow('a', r1, 'd1'), ...grow('d1', r2 - r1, 'd2'), ...grow('d2', r3 - r2, 'd3'),
...flood(plan.halo, 'd3', 'a', 'halo'),
...flood(plan.focus, 'd2', 'd1', 'band'),
['feMerge', {}, [['feMergeNode', { in: 'halo' }], ['feMergeNode', { in: 'band' }], ...(withPart ? [['feMergeNode', { in: 'SourceGraphic' }]] : [])]]]];
}
function canRing(el, win) {
if (!el || el.namespaceURI !== SVGNS || typeof el.getBBox !== 'function') return false;
const own = (x) => (x.getAttribute('filter') && x.getAttribute('filter') !== 'none') || /(^|;)\s*filter\s*:(?!\s*none)/.test(x.getAttribute('style') || '');
if (own(el)) return false;
const shapes = el.matches('rect,circle,ellipse,path,polygon,polyline,line,text,use,image') ? [el] : [...el.querySelectorAll('rect,circle,ellipse,path,polygon,polyline,line,text,use,image')].slice(0, 400);
return shapes.some(x => {
const s = win.getComputedStyle(x);
if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false;
if (x.localName === 'image' || x.localName === 'use') return true;
const fill = s.fill && s.fill !== 'none' && !/rgba\([^)]*,\s*0\)$/.test(s.fill) && Number(s.fillOpacity) > 0;
const stroke = s.stroke && s.stroke !== 'none' && !/rgba\([^)]*,\s*0\)$/.test(s.stroke) && Number(s.strokeOpacity) > 0 && parseFloat(s.strokeWidth) > 0;
return fill || stroke;
});
}

exp.RING = RING;
};
defs[39] = function (exp) { 'use strict'; // engine/v2/src/sleep.mjs
exp.nextDue = nextDue; exp.framesSince = framesSince;
const { OFF } = req(6);
function nextDue(player) {
if (player.stopped) return Infinity;
if (player.clocked) return null;
const rates = player.clockRates();
if (player.clocked) return null;
let due = Infinity;
for (const t of player.state.timers) {
if ((rates?.get(t.owner) ?? 1) === 0) continue;
if (Number.isFinite(t.due) && t.due < OFF && t.due < due) due = t.due;
}
const cap = player.caps.clockNext(Infinity, player);
if (cap && cap.due < due) due = cap.due;
const sec = player.nowTick(Infinity, player.epochBase());
if (sec && sec.due < due) due = sec.due;
return due;
}
function framesSince(last, now, period, cap = 100) {
if (!(period > 0) || !(now > last)) return { frames: 0, ms: 0, last };
const frames = Math.floor((now - last) / period + 1e-9);
return { frames, ms: frames * Math.min(cap, Math.round(period)), last: last + frames * period };
}
const MIN_FRAME_MS = 4;
const framePeriod = (last, t) => (last !== null && t - last >= MIN_FRAME_MS ? t - last : null);

exp.MIN_FRAME_MS = MIN_FRAME_MS; exp.framePeriod = framePeriod;
};
defs[40] = function (exp) { 'use strict'; // engine/v2/src/asset-safety.mjs
exp.drawingSafety = drawingSafety; exp.assetSafety = assetSafety;
const { parseXml } = req(32);
const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const ELEMENTS = Object.freeze(['svg', 'g', 'defs', 'symbol', 'use', 'title', 'desc', 'metadata', 'path', 'rect', 'circle',
'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'textPath', 'image', 'linearGradient', 'radialGradient', 'stop',
'pattern', 'marker', 'clipPath', 'mask', 'filter', 'feBlend', 'feColorMatrix', 'feComponentTransfer', 'feFuncR', 'feFuncG',
'feFuncB', 'feFuncA', 'feComposite', 'feDropShadow', 'feFlood', 'feGaussianBlur', 'feMerge', 'feMergeNode', 'feMorphology',
'feOffset', 'feTurbulence', 'feDisplacementMap']);
const IMAGE_TYPES = Object.freeze(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml']);
const ALLOWED = new Set(ELEMENTS);
const LOCAL_URL = /^url\(\s*(?:#[^\s'"()\\]+|'#[^\s'"()\\]+'|"#[^\s'"()\\]+")\s*\)/i;
const IMAGE_FN = /(?:^|[^a-z0-9_-])(?:-webkit-|-moz-)?(?:image-set|image|cross-fade|element|src)\s*\(/i;
const NOT_CSS = /^(?:id|class|href|xlink:href|data-.*)$/;
const asRead = (v) => String(v).replace(/[\t\n\r]/g, '').replace(/^[\u0000- ]+|[\u0000- ]+$/g, '');
function drawingSafety(text) {
const out = [];
const add = (code, el, message) => out.push({ code, path: el ? `<${el.name}${el.attrs?.id ? ` id="${el.attrs.id}"` : ''}> line ${el.line}` : '(file)', message });
let root;
try { root = parseXml(String(text)); } catch (e) { add('E-SVG-PARSE', null, e.message); return out; }
if (root.name !== 'svg' || root.attrs.xmlns !== SVG_NS) add('E-SVG-ROOT', root, 'the root is not <svg> in the SVG namespace');
const walk = (el) => {
if (el.name.includes(':') || !ALLOWED.has(el.name)) add('E-SVG-UNSAFE', el, `element <${el.name}> is not in the allowed subset (2.11)`);
for (const a of el.attrOrder) {
const v = String(el.attrs[a]);
if (/^on/i.test(a)) { add('E-SVG-UNSAFE', el, `event attribute ${a}`); continue; }
if (a === 'xmlns') { if (v !== SVG_NS) add('E-SVG-UNSAFE', el, `xmlns ${v} is not the SVG namespace`); continue; }
if (a.startsWith('xmlns:')) { if (a !== 'xmlns:xlink' || v !== XLINK_NS) add('E-SVG-UNSAFE', el, `namespace ${a} is refused`); continue; }
if (a.includes(':') && a !== 'xlink:href') { add('E-SVG-UNSAFE', el, `attribute ${a} is in another namespace`); continue; }
if (a === 'href' || a === 'xlink:href') {
if (el.name === 'image') {
const at = asRead(v);
const m = /^data:([a-z0-9.+/-]+)[;,]/i.exec(at);
if (!m || !IMAGE_TYPES.includes(m[1].toLowerCase())) add('E-SVG-UNSAFE', el, `${a} of an <image> in an asset is a data: URI of an image type, not ${JSON.stringify(at.slice(0, 60))}`);
} else if (!/^#.+/.test(v)) add('E-SVG-UNSAFE', el, `${a} ${JSON.stringify(v.slice(0, 60))} is not a local #id`);
continue;
}
for (const m of v.matchAll(/url\(/gi)) if (!LOCAL_URL.test(v.slice(m.index))) add('E-SVG-UNSAFE', el, `${a} holds ${JSON.stringify(v.slice(m.index, m.index + 60))}, not a local url(#id)`);
if (NOT_CSS.test(a)) continue;
if (a === 'style' && (/@import/i.test(v) || v.includes('/*'))) add('E-SVG-UNSAFE', el, 'style holds @import or a comment');
if (v.includes('\\')) add('E-SVG-UNSAFE', el, `${a} holds a backslash (a CSS escape)`);
if (IMAGE_FN.test(v)) add('E-SVG-UNSAFE', el, `${a} holds an image function that can load an address`);
}
for (const c of el.children) if (c.name) walk(c);
};
walk(root);
return out;
}
function assetSafety(files) {
const out = [];
for (const [file, text] of Object.entries(files)) if (/\.svg$/i.test(file)) for (const d of drawingSafety(text)) out.push({ file, ...d });
return out;
}

exp.ELEMENTS = ELEMENTS; exp.IMAGE_TYPES = IMAGE_TYPES;
};
defs[41] = function (exp) { 'use strict'; // engine/v2/src/integrity.mjs
exp.parseIntegrity = parseIntegrity; exp.integrityOf = integrityOf; exp.verifyIntegrity = verifyIntegrity;
const { sha256 } = req(22);
const fault = (code, message) => Object.assign(new Error(message), { code });
const TOKEN = /^sha256-([A-Za-z0-9+/]{43}=)(?:\?\S*)?$/;
function parseIntegrity(value) {
const tokens = typeof value === 'string' ? value.trim().split(/\s+/).filter(Boolean) : [];
if (!tokens.length) throw fault('E-ASSET-INTEGRITY', 'integrity is empty: give "sha256-" and the base64 SHA-256 of the file (pack --asset prints it)');
return tokens.map((t) => {
const m = TOKEN.exec(t);
if (!m) throw fault('E-ASSET-INTEGRITY', `integrity ${JSON.stringify(t.slice(0, 80))} is not "sha256-" and a base64 SHA-256 (44 characters): pack --asset prints the value`);
return m[1];
});
}
const base64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s); };
const fromHex = (hex) => Uint8Array.from(hex.match(/../g), (h) => parseInt(h, 16));
async function integrityOf(bytes, subtle = globalThis.crypto?.subtle ?? null) {
if (subtle) return `sha256-${base64(new Uint8Array(await subtle.digest('SHA-256', bytes)))}`;
return `sha256-${base64(fromHex(sha256(bytes).replace(/^sha256:/, '')))}`;
}
async function verifyIntegrity(bytes, value, subtle = globalThis.crypto?.subtle ?? null) {
const want = parseIntegrity(value);
const got = (await integrityOf(bytes, subtle)).slice('sha256-'.length);
if (!want.includes(got)) throw fault('E-ASSET-INTEGRITY', `the file does not match its integrity value: it is sha256-${got}. The file changed after the host checked it. Check it again and store its new value, or serve the file that was checked`);
return subtle ? 'subtle' : 'script';
}


};
defs[42] = function (exp) { 'use strict'; // engine/v2/web/place-web.mjs
exp.addPlace = addPlace; exp.artBox = artBox;
const { addFacing } = req(43);
function addPlace(state) {
const host = state.host;
host.place = (name) => {
const scene = host.scene();
const p = state.player;
for (const addr of [scene, p.shellId]) {
if (!addr || !Object.hasOwn(p.def(addr)?.places || {}, name)) continue;
const frame = state.drawing?.frames[addr];
let node = frame?.byLocal.get(name) ?? null;
const walk = (n) => { if (node || !n?.name) return; if (n.attrs['data-hsvg-slot'] === name) node = n; else n.children.forEach(walk); };
walk(frame?.root);
const el = node?.dom;
if (!el?.isConnected) return null;
const b = el.getBoundingClientRect();
if (!(b.width || b.height)) return null;
const w = el.ownerDocument.defaultView;
return { x: b.left + w.scrollX, y: b.top + w.scrollY, width: b.width, height: b.height };
}
const e = new Error(`${name} is not a place the scene ${scene}${p.shellId ? ' or its shell' : ''} lists in its places`); e.code = 'E-REF-UNKNOWN';
throw e;
};
host.bounds = () => artBox(host, state);
return addFacing(host, state);
}
const SHAPES = ['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'use', 'image'];
const GROUPS = ['g', 'svg', 'a', 'switch'];
const paints = (paint, opacity) => !!paint && paint !== 'none' && Number(opacity ?? 1) !== 0;
function artBox(host, state) {
try { host.scene(); } catch { return null; }
const svg = state.drawing?.root?.dom;
if (!svg?.isConnected) return null;
const w = svg.ownerDocument.defaultView;
const xs = []; const ys = [];
const walk = (el) => {
for (const c of el.children || []) {
const tag = c.localName;
if (!(SHAPES.includes(tag) || GROUPS.includes(tag)) || c.hasAttribute('data-hsvg-band') || c.hasAttribute('data-hsvg-ring-copy')) continue;
const css = w.getComputedStyle(c);
if (css.display === 'none' || Number(css.opacity) === 0) continue;
if (GROUPS.includes(tag)) { walk(c); continue; }
if (css.visibility !== 'visible') continue;
if (tag !== 'use' && tag !== 'image' && !paints(css.fill, css.fillOpacity) && !(paints(css.stroke, css.strokeOpacity) && parseFloat(css.strokeWidth) !== 0)) continue;
let b; let m;
try { b = c.getBBox(); m = c.getScreenCTM(); } catch { continue; }
if (!m || !b || !(b.width || b.height)) continue;
for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f);
}
}
};
walk(svg);
if (!xs.length) return null;
const area = svg.getBoundingClientRect();
const left = Math.max(Math.min(...xs), area.left); const right = Math.min(Math.max(...xs), area.right);
const top = Math.max(Math.min(...ys), area.top); const bottom = Math.min(Math.max(...ys), area.bottom);
if (!(right > left || bottom > top) || right < left || bottom < top) return null;
return { x: left + w.scrollX, y: top + w.scrollY, width: right - left, height: bottom - top };
}


};
defs[43] = function (exp) { 'use strict'; // engine/v2/web/facing-web.mjs
exp.facingSide = facingSide; exp.face = face; exp.mirrorOf = mirrorOf; exp.addFacing = addFacing;
function facingSide(facing) {
if (facing === null || facing === undefined || facing === 'right') return 'right';
if (facing === 'left') return 'left';
throw Object.assign(new TypeError(`facing is 'left' or 'right', not ${JSON.stringify(facing)}`), { code: 'E-TYPE' });
}
const faceFor = (facing) => (facingSide(facing) === 'left' ? face : null);
const fmt = (x) => String(Math.round(x * 1e6) / 1e6);
const KEEP = ['title', 'desc', 'metadata'];
function face(d, root) {
if (root) {
d.faceNode = null;
const keep = (c) => !c.name || KEEP.includes(c.name);
const moved = root.children.filter(c => !keep(c));
if (!moved.length) return;
const g = { name: 'g', attrs: { 'data-player-facing': 'left' }, attrOrder: ['data-player-facing'], children: moved, parent: root };
const t = mirrorOf(root, g);
if (t) { g.attrs.transform = t; g.attrOrder.push('transform'); }
g.base = { ...g.attrs };
for (const c of moved) c.parent = g;
const at = root.children.indexOf(moved[0]);
root.children = [...root.children.slice(0, at).filter(keep), g, ...root.children.slice(at).filter(keep)];
d.faceNode = g;
return;
}
const g = d.faceNode;
d.set(g, 'transform', mirrorOf(d.root, g));
const key = d.stage?.holder?.children?.[0] ?? null;
if (!d.hostTexts || d.hostKey !== key) {
const out = [];
const walk = (n) => { if (n.name === 'text') out.push(n); else if (n.name) n.children.forEach(walk); };
walk(g);
d.hostTexts = out; d.hostKey = key;
}
return d.hostTexts;
}
function mirrorOf(root, g) {
const v = String(root?.attrs?.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
let w = v.length === 4 && v.every(Number.isFinite) && v[2] > 0 ? 2 * v[0] + v[2] : null;
const el = root?.dom;
if (w === null && el?.isConnected) w = el.clientWidth || el.getBoundingClientRect?.().width || null;
if (w === null && !el && /^\s*[\d.]+(px)?\s*$/.test(root?.attrs?.width ?? '')) w = parseFloat(root.attrs.width) || null;
if (w === null) { try { const b = g?.dom?.getBBox(); if (b?.width) w = 2 * b.x + b.width; } catch {   } }
return w === null ? undefined : `translate(${fmt(w)} 0) scale(-1 1)`;
}
function addFacing(host, state) {
host.facing = (side) => {
host.scene();
if (side === undefined) return state.face ? 'left' : 'right';
const now = faceFor(side);
if (now !== (state.face ?? null)) { state.face = now; state.redraw?.(); }
return now ? 'left' : 'right';
};
return host;
}

exp.faceFor = faceFor;
};
defs[44] = function (exp) { 'use strict'; // engine/v2/web/asset-schemas.mjs (the schemas)

const SCHEMAS_BASE = new URL('../../../spec/2.0/schemas/core/', __hsvgHere);
const SCHEMAS = {"kinds":{"experience":{"$schema":"https://json-schema.org/draft/2020-12/schema","$id":"urn:hsvg:2.0:schema:core:experience","title":"HyperSVG 2.0 experience document","description":"Scenes linked in a story graph. With a kit pin it is a kit experience.","$comment":"Generated by docs/spec-2.0-work/tools/schema/make-schemas.mjs from the spec/2.0 machine files. Do not edit.","type":"object","properties":{"format":{"type":"string","const":"hsvg/2.0","x-hsvg-code":"E-HEADER","x-hsvg-section":"2.2"},"kind":{"type":"string","const":"experience","x-hsvg-code":"E-HEADER","x-hsvg-section":"2.2, 2.3"},"id":{"type":"string","x-hsvg-section":"2.2, 2.9"},"$schema":{"type":"string","x-hsvg-section":"2.2"},"about":{"$ref":"#/$defs/about","x-hsvg-section":"2.5, A9.3"},"inputs":{"$ref":"#/$defs/inputs","x-hsvg-section":"5.3"},"rules":{"$ref":"#/$defs/rules","x-hsvg-section":"8.1"},"rulePacks":{"$ref":"#/$defs/rule-pack-uses","x-hsvg-section":"8.3"},"waivers":{"$ref":"#/$defs/waivers","x-hsvg-section":"8.5"},"outputs":{"$ref":"#/$defs/outputs","x-hsvg-section":"5.4, 5.12, 5.16"},"values":{"$ref":"#/$defs/values","x-hsvg-section":"5.1"},"computed":{"type":"object","additionalProperties":{"type":["string","number","boolean"]},"x-hsvg-section":"5.2"},"blocks":{"type":"object","x-hsvg-section":"4.3"},"story":{"$ref":"#/$defs/story","x-hsvg-section":"3.1","description":"every experience that lists no experiences has a story; a one-scene experience lists that scene in ends (3.1)"},"shell":{"type":["string","object"],"x-hsvg-section":"10.1","description":"a file path; in a kit experience {\"use\": \"\u003cdefinition id>\", \"with\": {...}}; without it the default shell applies (10.1)"},"kit":{"$ref":"#/$defs/kit-pin","x-hsvg-section":"4.9, 4.8","description":"the pin {\"id\", \"version\", \"digest\"?}; its presence makes the experience a kit experience"},"with":{"type":"object","x-hsvg-section":"4.8","description":"kit experience only: values for the kit inputs (4.8)"},"theme":{"type":"string","x-hsvg-section":"7.7"},"themes":{"$ref":"#/$defs/themes","x-hsvg-section":"7.7","description":"for an experience made without a kit (7.7)"},"roles":{"type":"object","x-hsvg-section":"6.3","description":"the experience's own role words: id to {aliases, jobGroup, appliesTo, schema?}, as a kit's (6.3)"},"audio":{"$ref":"#/$defs/audio","x-hsvg-section":"6.10","description":"the mix: groups, mutes, fadeMs (6.10)"},"axes":{"$ref":"#/$defs/axes","x-hsvg-section":"7.1"},"promote":{"$ref":"#/$defs/promote","x-hsvg-section":"4.7"},"needs":{"type":"array","x-hsvg-section":"10.11"},"addons":{"type":"object","x-hsvg-section":"12","description":"the settings of capabilities, by name: a built-in's under its bare name (physics), checked against the addons schema of its manifest (spec/2.0/capabilities/\u003cname>.json); an outside add-on's under its id (owner.name), checked against the keys its manifest declares (chapter 12)","properties":{"widgets":{"x-hsvg-owner":"widgets","x-hsvg-fill":"widgets:addons:widgets"},"page":{"x-hsvg-owner":"page","x-hsvg-fill":"page:addons:page"},"seats":{"x-hsvg-owner":"seats","x-hsvg-fill":"seats:addons:seats"},"ai":{"x-hsvg-owner":"ai","x-hsvg-fill":"ai:addons:ai"},"rich-text":{"x-hsvg-owner":"rich-text","x-hsvg-fill":"rich-text:addons:rich-text"},"lines":{"x-hsvg-owner":"lines","x-hsvg-fill":"lines:addons:lines"},"physics":{"x-hsvg-owner":"physics","x-hsvg-fill":"physics:addons:physics"},"synth":{"x-hsvg-owner":"synth","x-hsvg-fill":"synth:addons:synth"},"effects":{"x-hsvg-owner":"effects","x-hsvg-fill":"effects:addons:effects"},"live-data":{"x-hsvg-owner":"live-data","x-hsvg-fill":"live-data:addons:live-data"},"snapshot":{"x-hsvg-owner":"snapshot","x-hsvg-fill":"snapshot:addons:snapshot"}}},"limits":{"$ref":"#/$defs/limits","x-hsvg-section":"9.8.1","description":"capacity limits this experience needs above the format values; a host admits it only if its profile allows them"},"grants":{"$ref":"#/$defs/grants","x-hsvg-section":"10.5"},"rights":{"$ref":"#/$defs/rights","x-hsvg-section":"9.9","description":"for an experience made without a kit (9.9)"},"saveStamp":{"type":"string","x-hsvg-section":"5.1.2"},"resources":{"$ref":"#/$defs/resources","x-hsvg-section":"2.6"},"language":{"type":"string","x-hsvg-section":"2.7","description":"the default language: of the drawn text, initial content and default words (2.7)"},"data":{"$ref":"#/$defs/data-tables","x-hsvg-section":"2.8"},"audioSynths":{"$ref":"#/$defs/audioSynths","x-hsvg-section":"6.10","description":"made sounds: a pitch glide with attack and release, played by the sound action (core since D31.2)"},"picks":{"$ref":"#/$defs/picks","x-hsvg-section":"4.8","description":"pick-and-use: items of libraries (kits) this experience uses, each library pinned to one version; never in a kit experience (E-KIT-BODY)"}},"required":["format","kind","id"],"additionalProperties":false,"x-hsvg-idFromFile":"folder","allOf":[{"if":{"not":{"required":["experiences"]}},"then":{"required":["story"]}},{"if":{"required":["kit"]},"then":{"propertyNames":{"enum":["format","kind","id","$schema","kit","shell","story","with","about","axes","theme","rules","rulePacks","waivers","resources","language","data","needs","limits","grants","saveStamp","addons"],"x-hsvg-code":"E-KIT-BODY"},"x-hsvg-section":"4.2, 4.9, 4.8"},"description":"kit experience: Drawing, layouts and the behaviour keys are not experience keys at all. 4.9 says a kit experience carries the keys 4.2 lists for kit experiences and nothing else, so an experience key not in allowed is refused in a kit experience."}],"x-hsvg-notMachineChecked":[{"key":"language","requiredWhen":"the experience has words resources (2.7)"}],"$defs":{"about":{"type":"object","properties":{"title":{"type":"string","maxLength":1024},"description":{"type":"string"},"author":{"type":"string"},"credits":{"type":"array","items":{"type":"string"}},"license":{"type":"string","minLength":1},"category":{"type":"string"},"tags":{"type":"array","items":{"type":"string","pattern":"^\\P{Lu}+$"}},"preset":{"enum":["static-banner","animated-ad","interactive-ad","slide-video","interactive-video","data-story","lesson","game","website-mascot","tour"]},"ages":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"integer"}},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"derivedFrom":{"$ref":"#/$defs/derived-from"},"template":{"type":"boolean"},"level":{"enum":["import-ready","library-ready"]},"trust":{"$ref":"#/$defs/trust-record"}},"additionalProperties":false,"x-hsvg-section":"2.5, A9.3","description":"Defined in 2.5, A9.3."},"audio":{"type":"object","properties":{"groups":{"type":"object","additionalProperties":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"propertyNames":{"enum":["music","sounds","voice"]}},"mutes":{"type":"object","additionalProperties":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"propertyNames":{"enum":["music","sounds","voice"]}},"fadeMs":{"type":"number","minimum":0,"maximum":10000}},"additionalProperties":false,"x-hsvg-section":"6.10","description":"Defined in 6.10."},"audioSynths":{"type":"object","maxProperties":64,"x-hsvg-limit":"audioSynths","additionalProperties":{"type":"object","properties":{"wave":{"enum":["sine","square","triangle","sawtooth","noise"]},"from":{"type":"number","minimum":20,"maximum":20000},"to":{"type":"number","minimum":20,"maximum":20000},"durationMs":{"type":"integer","minimum":1,"maximum":10000},"gain":{"type":"number","minimum":0,"maximum":1},"attackMs":{"type":"integer","minimum":0,"maximum":10000},"releaseMs":{"type":"integer","minimum":0,"maximum":10000}},"required":["wave","from","to","durationMs","gain"],"additionalProperties":false},"x-hsvg-section":"6.10","description":"Defined in 6.10."},"axes":{"type":"array","items":{"type":"object","required":["axis"],"properties":{"axis":{"enum":["shape","layout","content","language","look","theme"]},"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"select":{"enum":["space","input","host","person"]},"subject":{"type":"string"},"default":{"type":"string"},"sizes":{"type":"object","propertyNames":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"additionalProperties":{"enum":["must","should"]}},"shapes":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/g3-shape-range"}},"tiers":{"type":"array","items":{"type":"object","required":["tier"],"properties":{"tier":{"enum":["short","medium","rich"]},"shape":{"anyOf":[{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},{"$ref":"#/$defs/g3-shape-range"}]}},"additionalProperties":false}},"options":{"anyOf":[{"type":"array","items":{"type":"string","maxLength":48}},{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"},"additionalProperties":{"type":"object","properties":{"direction":{"enum":["ltr","rtl"]}},"additionalProperties":false}}]},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"allOf":[{"if":{"required":["select"],"properties":{"select":{"const":"input"}}},"then":{"required":["value"]},"else":{"not":{"required":["value"]}}},{"if":{"required":["axis"],"properties":{"axis":{"const":"content"}}},"then":{"properties":{"select":{"enum":["space","input"],"x-hsvg-code":"E-RANGE"}}}}]},"x-hsvg-section":"7.1","description":"Defined in 7.1."},"column-type":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"}},"required":["type","minimum","maximum"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"}},"required":["type"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"word":{"type":"boolean"},"text":{"type":"boolean"}},"required":["type","maxLength"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"}},"required":["type","items","maxItems"],"additionalProperties":false},{"$ref":"#/$defs/object-type"}],"x-hsvg-section":"2.8","description":"Defined in 2.8."},"data-tables":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"type":"object","properties":{"resource":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"key":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"columns":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"$ref":"#/$defs/column-type"}},"maxRows":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"dataTableRows"}},"required":["key","maxRows"],"additionalProperties":false},"x-hsvg-section":"2.8","description":"Defined in 2.8."},"derived-from":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"required":["id","version","digest"],"additionalProperties":false,"x-hsvg-section":"4.10, 4.4","description":"Defined in 4.10, 4.4."},"g3-shape-range":{"type":"object","properties":{"minAspect":{"type":"number"},"maxAspect":{"type":"number"},"minWidth":{"type":"number"},"maxWidth":{"type":"number"},"minHeight":{"type":"number"},"maxHeight":{"type":"number"},"minPixels":{"type":"number"},"maxPixels":{"type":"number"},"direction":{"enum":["ltr","rtl"]}},"additionalProperties":false,"x-hsvg-section":"7.2","description":"Defined in 7.2."},"grants":{"type":"object","properties":{"storage":{"type":"array","items":{"enum":["session","saved","site"]}},"network":{"type":"array"},"ai":{"type":"object","additionalProperties":{"enum":["none","ask","guided","open"]}},"fillers":{"type":"array","items":{"type":"string"}},"signals":{"type":"array","items":{"type":"string"}},"pageActions":{"type":"array","items":{"type":"string","pattern":"^[^:\\s]+:[^:\\s]+$"}},"hooks":{"type":"array","items":{"type":"string"}},"widgets":{"type":"object","additionalProperties":{"type":"object","properties":{"set":{"type":"array","items":{"type":"string"}},"emit":{"type":"array","items":{"type":"string"}},"read":{"type":"array","items":{"type":"string"}},"listen":{"type":"array","items":{"type":"string"}}},"additionalProperties":false}},"openUrl":{"type":"boolean"},"optional":{"type":"array","items":{"enum":["storage","network","ai","fillers","signals","pageActions","hooks","widgets","openUrl"]}}},"additionalProperties":false,"x-hsvg-section":"10.5","description":"Defined in 10.5."},"inputs":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$","x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"type":"object","required":["kind"],"properties":{"kind":{"enum":["content","knob","trigger"]},"type":{"enum":["number","boolean","string","array","object"]},"minimum":{"type":"number"},"maximum":{"type":"number"},"step":{"type":"number","exclusiveMinimum":0},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":["boolean","array"]},"additionalProperties":{"const":false},"initial":{},"lifetime":{"enum":["run","session","saved"]},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"contentType":{"anyOf":[{"enum":["text","number","flag","choice","picture","icon","hook","color","time","point","rows","row","line","url","freeText","richText"]},{"type":"string","maxLength":97,"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-zA-Z0-9]*$","description":"an outside add-on's content type, \u003cowner.name>.\u003ctype> (door 2): its manifest's contentTypes declares it"}]},"tier":{"enum":["short","medium","rich"]},"table":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"payload":{"$ref":"#/$defs/object-type"},"styles":{"type":"array","minItems":1,"maxItems":16,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"x-hsvg-limit":"fieldStyles"}},"additionalProperties":false,"oneOf":[{"required":["kind","type"],"properties":{"kind":{"const":"content"},"step":false,"lifetime":false,"payload":false},"allOf":[{"if":{"properties":{"type":{"const":"number"}},"required":["type"]},"then":{"required":["minimum","maximum"],"properties":{"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"number"}}}},{"if":{"properties":{"type":{"const":"boolean"}},"required":["type"]},"then":{"required":[],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"boolean"}}}},{"if":{"properties":{"type":{"const":"string"}},"required":["type"]},"then":{"required":["maxLength"],"properties":{"minimum":false,"maximum":false,"step":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":["string","object"]}}}},{"if":{"properties":{"type":{"const":"array"}},"required":["type"]},"then":{"required":["items","maxItems"],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"array"}}}},{"if":{"properties":{"type":{"const":"object"}},"required":["type"]},"then":{"required":["properties","required","additionalProperties"],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"required":{"type":"array","items":{"type":"string"}},"initial":{"type":"object"}}}},{"if":{"properties":{"contentType":{"const":"text"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"number"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"number","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"flag"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"boolean","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"choice"}},"required":["contentType"]},"then":{"required":["type","enum"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"picture"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"icon"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"hook"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"color"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"time"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"number","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"point"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"array","x-hsvg-code":"E-TYPE"},"initial":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}}}}},{"if":{"properties":{"contentType":{"const":"rows"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"array","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"line"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"url"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"freeText"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"},"maxLength":{"minimum":1,"maximum":500,"x-hsvg-codes":{"maximum":"E-TYPE"}}}}}]},{"required":["kind","type"],"properties":{"kind":{"const":"knob"},"type":{"enum":["number","boolean","string"]},"contentType":false,"tier":false,"table":false,"payload":false,"required":false},"allOf":[{"if":{"properties":{"type":{"const":"number"}},"required":["type"]},"then":{"required":["minimum","maximum"],"properties":{"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"number"}}}},{"if":{"properties":{"type":{"const":"boolean"}},"required":["type"]},"then":{"required":[],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"boolean"}}}},{"if":{"properties":{"type":{"const":"string"}},"required":["type"]},"then":{"required":["maxLength","enum"],"properties":{"minimum":false,"maximum":false,"step":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"string"}}}}]},{"required":["kind"],"properties":{"kind":{"const":"trigger"},"type":false,"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"required":false,"additionalProperties":false,"initial":false,"lifetime":false,"contentType":false,"tier":false,"table":false,"editableBy":{"not":{},"x-hsvg-code":"E-TYPE"}}}]},"x-hsvg-section":"5.3","description":"Defined in 5.3."},"kit-pin":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"required":["id","version"],"additionalProperties":false,"x-hsvg-section":"4.9, 4.8","description":"Defined in 4.9, 4.8."},"limits":{"type":"object","properties":{"soundBytesEach":{"type":"integer","minimum":200000,"maximum":16777216},"soundBytesAll":{"type":"integer","minimum":2000000,"maximum":67108864},"soundMsEach":{"type":"integer","minimum":30000,"maximum":1800000},"imageBytesEach":{"type":"integer","minimum":8388608,"maximum":33554432},"fontBytesEach":{"type":"integer","minimum":524288,"maximum":4194304},"fontBytesAll":{"type":"integer","minimum":1048576,"maximum":16777216},"videoBytesEach":{"type":"integer","minimum":67108864,"maximum":1073741824},"dataBytesEach":{"type":"integer","minimum":8388608,"maximum":33554432},"iconSetBytesEach":{"type":"integer","minimum":1048576,"maximum":8388608},"linePoints":{"type":"integer","minimum":512,"maximum":1024},"elementsPerDrawing":{"type":"integer","minimum":30000,"maximum":100000},"charactersPerDrawing":{"type":"integer","minimum":4000000,"maximum":16000000},"expandedElements":{"type":"integer","minimum":100000,"maximum":400000},"filterOrMaskApplications":{"type":"integer","minimum":64,"maximum":256},"styleUnits":{"type":"integer","minimum":65536,"maximum":262144},"mountedElements":{"type":"integer","minimum":200000,"maximum":1000000},"liveBlockUses":{"type":"integer","minimum":2048,"maximum":16384},"liveRepeatedUses":{"type":"integer","minimum":256,"maximum":4096},"particleCopiesPerBlock":{"type":"integer","minimum":256,"maximum":4096},"imagePixelsEach":{"type":"integer","minimum":16777216,"maximum":67108864},"imagePixelsAll":{"type":"integer","minimum":67108864,"maximum":268435456},"filterSurface":{"type":"integer","minimum":4,"maximum":16},"savedBytes":{"type":"integer","minimum":1048576,"maximum":16777216},"sessionBytes":{"type":"integer","minimum":4194304,"maximum":67108864},"effectsPerBlock":{"type":"integer","minimum":16,"maximum":64},"computedPerBlock":{"type":"integer","minimum":256,"maximum":1024},"attachActionsPerBlock":{"type":"integer","minimum":256,"maximum":1024},"choiceLinksPerScene":{"type":"integer","minimum":16,"maximum":64},"chapterScenes":{"type":"integer","minimum":64,"maximum":1024},"clipTracks":{"type":"integer","minimum":1024,"maximum":8192},"trackKeys":{"type":"integer","minimum":4096,"maximum":65536},"markers":{"type":"integer","minimum":256,"maximum":4096},"particlesPerEffect":{"type":"integer","minimum":64,"maximum":512},"physicsBodies":{"type":"integer","minimum":32,"maximum":256},"physicsContacts":{"type":"integer","minimum":32,"maximum":256},"audioSynths":{"type":"integer","minimum":64,"maximum":256},"soundCopies":{"type":"integer","minimum":4,"maximum":16},"oneShotSounds":{"type":"integer","minimum":16,"maximum":64},"seats":{"type":"integer","minimum":16,"maximum":64},"seatQuestions":{"type":"integer","minimum":64,"maximum":256},"quickReplies":{"type":"integer","minimum":6,"maximum":12},"intents":{"type":"integer","minimum":64,"maximum":512},"intentExamples":{"type":"integer","minimum":16,"maximum":64},"intentAnswers":{"type":"integer","minimum":8,"maximum":32},"personaChars":{"type":"integer","minimum":1200,"maximum":4000},"characterView":{"type":"integer","minimum":16,"maximum":64},"gameMoves":{"type":"integer","minimum":4096,"maximum":65536},"shellSlots":{"type":"integer","minimum":16,"maximum":64},"formEntries":{"type":"integer","minimum":64,"maximum":256},"tableColumns":{"type":"integer","minimum":32,"maximum":128},"pageHooks":{"type":"integer","minimum":64,"maximum":256},"rightsPerKit":{"type":"integer","minimum":32,"maximum":128},"layoutsPerBlock":{"type":"integer","minimum":12,"maximum":48},"seatValues":{"type":"integer","minimum":64,"maximum":256},"turnValues":{"type":"integer","minimum":16,"maximum":64},"legalTriggers":{"type":"integer","minimum":16,"maximum":64}},"additionalProperties":false,"x-hsvg-section":"9.8.1","description":"Defined in 9.8.1."},"object-type":{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false}},"required":["type","properties","required","additionalProperties"],"additionalProperties":false,"x-hsvg-section":"5.1.1","description":"Defined in 5.1.1."},"outputs":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","minimum","maximum","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","maxLength","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","items","maxItems","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","properties","required","additionalProperties","kind","value"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"event"},"payload":{"$ref":"#/$defs/object-type"}},"required":["kind"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"record"},"maxRows":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"dataTableRows"},"row":{"allOf":[{"$ref":"#/$defs/object-type"},{"properties":{"properties":{"propertyNames":{"not":{"enum":["atMs","seat","filler"]},"x-hsvg-code":"E-NAME-RESERVED"}}}}]}},"required":["kind","maxRows","row"],"additionalProperties":false}]},"x-hsvg-section":"5.4, 5.12, 5.16","description":"Defined in 5.4, 5.12, 5.16."},"picks":{"type":"array","minItems":1,"maxItems":16,"x-hsvg-limit":"picksLibraries","items":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"items":{"type":"array","minItems":1,"maxItems":256,"x-hsvg-limit":"picksItemsPerLibrary","uniqueItems":true,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}}},"required":["id","version","items"],"additionalProperties":false},"x-hsvg-section":"4.8","description":"Defined in 4.8."},"promote":{"type":"array","items":{"type":"object","properties":{"from":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*/[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"as":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"initial":{}},"required":["from"],"additionalProperties":false},"x-hsvg-section":"4.7","description":"Defined in 4.7."},"resources":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"oneOf":[{"type":"object","properties":{"kind":{"const":"image"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"width":{"type":"number"},"height":{"type":"number"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"font"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"family":{"type":"string"},"weight":{"oneOf":[{"type":"number"},{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}]},"style":{"enum":["normal","italic"]}},"required":["kind","file","digest","family"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"sound"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"durationMs":{"type":"number"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"icon-set"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"data"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"words"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"language":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"}},"required":["kind","file","digest","language"],"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"video"}},"description":"a video resource (2.6; D31: core, as the video box (`data-hsvg-fit=\"video\"`) describes the drawing); the media checks read its keys"},{"type":"object","required":["kind"],"properties":{"kind":{"const":"captions"}},"description":"a captions resource (2.6; D31: core, as the video box (`data-hsvg-fit=\"video\"`) describes the drawing); the media checks read its keys"}]},"x-hsvg-section":"2.6","description":"Defined in 2.6."},"rights":{"type":"object","maxProperties":32,"propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","properties":{"label":{"type":"string"},"may":{"type":"array","items":{"enum":["edit","review","publish","changeKit"]}}}},"x-hsvg-limit":"rightsPerKit","x-hsvg-section":"9.9","description":"Defined in 9.9."},"rule-pack-uses":{"type":"array","items":{"anyOf":[{"type":"string","minLength":1},{"type":"object","required":["use"],"properties":{"use":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*@[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9A-Za-z.-]+)?$","maxLength":128},"with":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"additionalProperties":{"type":["string","number","boolean"]}}},"additionalProperties":false}]},"x-hsvg-section":"8.3","description":"Defined in 8.3."},"rules":{"type":"array","items":{"type":"object","required":["id","kind"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"kind":{"enum":["inside","clear","fits","intrinsic","relation","reading-order","limit","keep","protected","fonts","colors","readable","contrast","keyboard","hit-target","reduced-motion","focus","captions","timing","answers-spread","feedback","scoring","on-route","solvable","interlock","prompt-limit","pause-offscreen","dismissible","budget","no-copy","judgement"],"x-hsvg-code":"E-RULE"},"subject":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]},"strength":{"enum":["must","should","give-way"],"x-hsvg-code":"E-RULE"},"proof":{"type":["string","array"],"if":{"type":"string"},"then":{"enum":["files","playing","review"],"x-hsvg-code":"E-RULE"},"else":{"minItems":1,"items":{"enum":["files","playing","review"],"x-hsvg-code":"E-RULE"}}},"when":{"type":["string","number","boolean"]},"layouts":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"waivableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"weight":{"type":"number","minimum":0,"maximum":10},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","column","crop","minimum-share","mark-only","simplify","remove"],"x-hsvg-code":"E-RULE"}},"priority":{"type":"number","minimum":0,"maximum":1},"floor":{"type":"object","minProperties":1,"properties":{"minTextPx":{"type":"number"},"minShare":{"type":"number"},"keep":{"const":true}},"additionalProperties":false},"reviewBy":{"const":"person"}},"allOf":[{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"inside"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["column","crop","minimum-share","shrink"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"of":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}},"additionalProperties":false,"required":["of"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"clear"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{},"of":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"fits"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","remove"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"intrinsic"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"relation"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["column","crop","minimum-share","shrink"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"is":{"enum":["beside","overlay"]},"to":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]}},"additionalProperties":false,"required":["is","to"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"reading-order"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{},"order":{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}},"additionalProperties":false,"required":["order"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"limit"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","remove"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"minimum":{"type":["number","string"]},"maximum":{"type":["number","string"]},"minLength":{"type":["number","string"]},"maxLength":{"anyOf":[{"type":["number","string"]},{"type":"object","propertyNames":{"type":"string","pattern":"^(default|[a-z]{2,3}(-[a-z0-9]{2,8})*)$"},"additionalProperties":{"type":["number","string"]}}]},"maxLines":{"type":["number","string"]},"case":{"enum":["upper","lower","title"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"keep"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["shrink","mark-only","simplify"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"minSize":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"protected"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"fonts"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"families":{"type":"array","items":{"type":"string"}}},"additionalProperties":false,"required":["families"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"colors"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"roles":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"array","items":{"type":"string","pattern":"^#[0-9a-fA-F]{6}$"}}},"exhaustive":{"type":["boolean","string"]}},"additionalProperties":false,"required":["roles"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"readable"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minTextPx":{"type":["number","string"]},"byRole":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":["number","string"]}}},"additionalProperties":false,"required":["minTextPx"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"contrast"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"ratio":{"type":["number","string"]},"largeRatio":{"type":["number","string"]},"against":{"type":"string"}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"keyboard"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"hit-target"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minPx":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"reduced-motion"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"focus"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"captions"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"timing"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minMs":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"answers-spread"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"positions":{"type":["number","string"]},"column":{"type":"string"}},"additionalProperties":false,"required":["positions"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"feedback"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"answer":{"type":"string"},"shows":{"type":"string"},"withinMs":{"type":["number","string"]},"minShowMs":{"type":["number","string"]}},"additionalProperties":false,"required":["answer","shows","withinMs","minShowMs"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"scoring"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minimum":{"type":["number","string"]},"maximum":{"type":["number","string"]},"once":{"type":["boolean","string"]},"per":{"type":"string"}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"on-route"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"route":{"type":"string"},"tolerance":{"type":["number","string"]}},"additionalProperties":false,"required":["route"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"solvable"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"goal":{"type":"string"},"searchBudget":{"type":["integer","string"],"minimum":1,"maximum":1000000}},"additionalProperties":false,"required":["goal"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"interlock"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"states":{"type":"array","minItems":2,"uniqueItems":true,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}}},"additionalProperties":false,"required":["states"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"prompt-limit"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"count":{"type":["number","string"]},"windowMs":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"pause-offscreen"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"dismissible"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"budget"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"measure":{"enum":["archiveBytes","unpackedBytes","files","fontBytes","soundBytes","videoBytes","lengthMs","tableRows","repeatItems","pathsRewritten","suspendChars"],"x-hsvg-code":"E-RULE"},"maximum":{"type":["number","string"]},"on":{"type":"string"}},"additionalProperties":false,"required":["measure","maximum"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"no-copy"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minBytes":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"judgement"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"ask":{"type":"string","minLength":1}},"additionalProperties":false,"required":["ask"]}},{"if":{"type":"object","required":["strength"],"properties":{"strength":{"const":"give-way"}}},"then":{"required":["steps","floor"]},"else":{"not":{"anyOf":[{"required":["steps"]},{"required":["priority"]},{"required":["floor"]}]}}},{"if":{"required":["strength"],"properties":{"strength":{"const":"give-way"}}},"then":{"properties":{"kind":{"enum":["inside","clear","fits","intrinsic","relation","reading-order","limit","keep"],"x-hsvg-code":"E-RULE"}}}}]},"x-hsvg-section":"8.1","description":"Defined in 8.1."},"story":{"type":"object","properties":{"start":{"oneOf":[{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},{"type":"array","minItems":1,"items":{"type":"object","properties":{"to":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"when":{"type":["string","number","boolean"],"maxLength":4096}},"required":["to"],"additionalProperties":false}}]},"scenes":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"oneOf":[{"type":"string","minLength":1},{"type":"object","properties":{"use":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"with":{"type":"object","additionalProperties":{"anyOf":[{"type":["string","number","boolean"],"maxLength":4096},{"type":"object","description":"a tier object or a language object, for a text content field (5.3.1)"},{"type":"array","items":{"type":"object"},"maxItems":1024,"x-hsvg-limit":"dataTableRows","description":"literal rows, for a rows content field (5.6.1)"}]}}},"required":["use"]}]}},"links":{"type":"array","items":{"$ref":"#/$defs/story-link"}},"ends":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"resumeAt":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"lifetime":{"enum":["run","session","saved"]},"endless":{"type":"boolean"},"chapters":{"type":"array","items":{"$ref":"#/$defs/story-chapter"}}},"required":["start","scenes"],"additionalProperties":false,"x-hsvg-section":"3.1","description":"Defined in 3.1."},"story-chapter":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"scenes":{"type":"array","minItems":1,"maxItems":64,"items":{"oneOf":[{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},{"type":"object","properties":{"scene":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"skipWhen":{"type":["string","number","boolean"],"maxLength":4096}},"required":["scene"],"additionalProperties":false}]},"x-hsvg-limit":"chapterScenes"},"next":{"type":"string","minLength":1},"back":{"type":"string","minLength":1},"after":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"before":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"transition":{"enum":["cut","fade","slide"]},"transitionMs":{"type":"number","minimum":1,"maximum":2000},"slideFrom":{"enum":["end","start"]}},"required":["id","scenes"],"additionalProperties":false,"allOf":[{"if":{"type":"object","required":["next"]},"then":{"required":["after"]}},{"if":{"type":"object","required":["transition"],"properties":{"transition":{"enum":["fade","slide"]}}},"then":{"required":["transitionMs"]}}],"x-hsvg-section":"3.12","description":"Defined in 3.12."},"story-link":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"from":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"to":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"return":{"type":"boolean"},"on":{"type":"string","minLength":1},"afterMs":{"type":["string","number"],"maxLength":4096,"if":{"type":"number"},"then":{"minimum":1,"maximum":3600000}},"choice":{"type":"string"},"when":{"type":["string","number","boolean"],"maxLength":4096},"carry":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"additionalProperties":{"type":["string","number","boolean"],"maxLength":4096}},"max":{"type":"integer","minimum":1,"maximum":1024},"visit":{"type":"boolean"},"transition":{"enum":["cut","fade","slide"]},"transitionMs":{"type":"number","minimum":1,"maximum":2000},"slideFrom":{"enum":["end","start"]}},"required":["from"],"additionalProperties":false,"allOf":[{"anyOf":[{"required":["on"]},{"required":["afterMs"]},{"required":["choice"]}],"x-hsvg-code":"E-KEY-REQUIRED"},{"not":{"anyOf":[{"required":["on","afterMs"]},{"required":["on","choice"]},{"required":["afterMs","choice"]}]},"x-hsvg-code":"E-KEY-CONFLICT"},{"anyOf":[{"required":["to"]},{"required":["return"]}],"x-hsvg-code":"E-KEY-REQUIRED"},{"not":{"required":["to","return"]},"x-hsvg-code":"E-KEY-CONFLICT"},{"not":{"anyOf":[{"required":["visit","return"]},{"required":["carry","return"]}]},"x-hsvg-code":"E-KEY-CONFLICT"},{"if":{"type":"object","required":["transition"],"properties":{"transition":{"enum":["fade","slide"]}}},"then":{"required":["transitionMs"]}}],"x-hsvg-section":"3.2","description":"Defined in 3.2."},"themes":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","properties":{"colorRoles":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"anyOf":[{"type":"string","pattern":"^#[0-9a-fA-F]{6}$"},{"type":"object","required":["initial"],"properties":{"initial":{"type":"string","pattern":"^#[0-9a-fA-F]{6}$"},"enum":{"type":"array","items":{"type":"string","pattern":"^#[0-9a-fA-F]{6}$"}}}}]}},"typeRoles":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","required":["font"],"properties":{"font":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"byLanguage":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"},"additionalProperties":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"fallback":{"type":"string"}},"additionalProperties":false}},"spacing":{"type":"object","additionalProperties":{"anyOf":[{"type":"number"},{"type":"object","required":["initial"],"properties":{"minimum":{"type":"number"},"initial":{"type":"number"},"maximum":{"type":"number"},"step":{"type":"number"},"enum":{"type":"array"}}}]}},"outline":{"type":"object","properties":{"control":{"enum":["rounded","square","pill"]},"radius":{"anyOf":[{"type":"number"},{"type":"object","required":["initial"],"properties":{"minimum":{"type":"number"},"initial":{"type":"number"},"maximum":{"type":"number"},"step":{"type":"number"},"enum":{"type":"array"}}}]},"border":{"type":"object","properties":{"width":{"anyOf":[{"type":"number"},{"type":"object","required":["initial"],"properties":{"minimum":{"type":"number"},"initial":{"type":"number"},"maximum":{"type":"number"},"step":{"type":"number"},"enum":{"type":"array"}}}]},"style":{"enum":["solid","dashed","dotted"]}},"additionalProperties":false}},"additionalProperties":false},"motion":{"type":"object","properties":{"durationMs":{"anyOf":[{"type":"number"},{"type":"object","required":["initial"],"properties":{"minimum":{"type":"number"},"initial":{"type":"number"},"maximum":{"type":"number"},"step":{"type":"number"},"enum":{"type":"array"}}}]},"easing":{"type":"string","pattern":"^(linear|ease|ease-in|ease-out|ease-in-out|cubic-bezier\\(\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*\\))$"}},"additionalProperties":false},"icons":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"extends":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"about":{"type":"object","properties":{"family":{"type":"string"},"tone":{"type":"array","items":{"type":"string"}},"ground":{"enum":["light","dark","any"]}},"additionalProperties":false}},"additionalProperties":false},"x-hsvg-section":"7.7","description":"Defined in 7.7."},"trust-record":{"type":"object","properties":{"provenance":{"type":"object","properties":{"madeWith":{"type":"array","items":{"type":"string"}},"madeBy":{"type":"array","items":{"type":"string","pattern":"^(person|agent):.+$"}},"sources":{"type":"array","items":{"type":"string"}},"inferred":{"type":"array","items":{"type":"string"}},"substitutions":{"type":"array","items":{"type":"object","properties":{"resource":{"type":"string"},"with":{"type":"string"},"reason":{"type":"string"}}}},"upgradedFrom":{"type":"object"},"notes":{"type":"string","maxLength":4000}},"additionalProperties":false},"review":{"type":"array","items":{"type":"object","properties":{"status":{"enum":["draft","candidate","accepted","blocked"]},"by":{"type":"string","pattern":"^(person|agent):.+$"},"date":{"type":"string","pattern":"^[0-9]{4}-[0-9]{2}-[0-9]{2}([T ].*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"note":{"type":"string","maxLength":2000},"of":{"type":"string"},"signature":{"type":"object","properties":{"key":{"type":"string"},"alg":{"const":"ed25519"},"value":{"type":"string"}},"required":["key","alg","value"],"additionalProperties":false}},"required":["status","by","date","digest"],"additionalProperties":false,"allOf":[{"if":{"properties":{"status":{"const":"blocked"}},"required":["status"]},"then":{"required":["note"]}},{"if":{"properties":{"status":{"const":"accepted"}},"required":["status"]},"then":{"properties":{"by":{"not":{"pattern":"^agent:"},"x-hsvg-code":"E-TRUST-REVIEW"}}}}]}},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"pins":{"type":"object","propertyNames":{"type":"string","pattern":"^([a-z][a-z0-9]*(-[a-z0-9]+)*\\.)?[a-z][a-z0-9]*(-[a-z0-9]+)*@.+$"},"additionalProperties":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"signature":{"type":"object","properties":{"by":{"type":"string"},"key":{"type":"string"},"alg":{"const":"ed25519"},"over":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"value":{"type":"string"}},"required":["by","key","alg","over","value"],"additionalProperties":false}},"additionalProperties":false,"x-hsvg-section":"A9.3","description":"Defined in A9.3."},"value-type":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"}},"required":["type","minimum","maximum"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"}},"required":["type"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}}},"required":["type","maxLength"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"}},"required":["type","items","maxItems"],"additionalProperties":false},{"$ref":"#/$defs/object-type"}],"x-hsvg-section":"5.1.1","description":"Defined in 5.1.1."},"values":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"},"initial":{"type":"number"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","minimum","maximum","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"},"initial":{"type":"boolean"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"initial":{"type":"string"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","maxLength","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"initial":{"type":"array"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","items","maxItems","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false},"initial":{"type":"object"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","properties","required","additionalProperties","initial"],"additionalProperties":false}]},"x-hsvg-section":"5.1","description":"Defined in 5.1."},"waivers":{"type":"array","items":{"type":"object","required":["rule","by"],"properties":{"rule":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*/[a-z][a-z0-9]*(-[a-z0-9]+)*$"},"subject":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},"size":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"language":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"},"theme":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"reason":{"type":"string","minLength":1,"x-hsvg-codes":{"minLength":"E-WAIVER-REASON"}},"by":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"until":{"type":"string","pattern":"^[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9A-Za-z.-]+)?$"}},"additionalProperties":false,"allOf":[{"required":["reason"],"x-hsvg-code":"E-WAIVER-REASON"}]},"x-hsvg-section":"8.5","description":"Defined in 8.5."}}},"scene":{"$schema":"https://json-schema.org/draft/2020-12/schema","$id":"urn:hsvg:2.0:schema:core:scene","title":"HyperSVG 2.0 scene document","description":"One moment: a scene, an ad moment, a slide, a node of the story graph.","$comment":"Generated by docs/spec-2.0-work/tools/schema/make-schemas.mjs from the spec/2.0 machine files. Do not edit.","type":"object","properties":{"format":{"type":"string","const":"hsvg/2.0","x-hsvg-code":"E-HEADER","x-hsvg-section":"2.2"},"kind":{"type":"string","const":"scene","x-hsvg-code":"E-HEADER","x-hsvg-section":"2.2, 2.3"},"id":{"type":"string","x-hsvg-section":"2.2, 2.9"},"$schema":{"type":"string","x-hsvg-section":"2.2"},"about":{"$ref":"#/$defs/about","x-hsvg-section":"2.5, A9.3"},"drawing":{"type":"string","x-hsvg-section":"4.2, 2"},"layouts":{"$ref":"#/$defs/layouts","x-hsvg-section":"7.4"},"places":{"$ref":"#/$defs/places","x-hsvg-section":"4.3"},"inputs":{"$ref":"#/$defs/inputs","x-hsvg-section":"5.3"},"rules":{"$ref":"#/$defs/rules","x-hsvg-section":"8.1"},"rulePacks":{"$ref":"#/$defs/rule-pack-uses","x-hsvg-section":"8.3"},"waivers":{"$ref":"#/$defs/waivers","x-hsvg-section":"8.5"},"outputs":{"$ref":"#/$defs/outputs","x-hsvg-section":"5.4, 5.12, 5.16"},"values":{"$ref":"#/$defs/values","x-hsvg-section":"5.1"},"computed":{"type":"object","additionalProperties":{"type":["string","number","boolean"]},"x-hsvg-section":"5.2"},"on":{"$ref":"#/$defs/reactions","x-hsvg-section":"5.13"},"entry":{"$ref":"#/$defs/action-list","x-hsvg-section":"5.13"},"exit":{"$ref":"#/$defs/action-list","x-hsvg-section":"5.13"},"machines":{"$ref":"#/$defs/machines","x-hsvg-section":"5.14"},"clips":{"$ref":"#/$defs/clips","x-hsvg-section":"6.7"},"bindings":{"$ref":"#/$defs/bindings","x-hsvg-section":"6.8"},"mouth":{"$ref":"#/$defs/mouth","x-hsvg-section":"6.11"},"controls":{"$ref":"#/$defs/controls","x-hsvg-section":"5.11"},"uses":{"$ref":"#/$defs/uses","x-hsvg-section":"4.3"},"hideSlots":{"$ref":"#/$defs/hideSlots","x-hsvg-section":"10.1"},"clock":{"$ref":"#/$defs/clock","x-hsvg-section":"3.10"},"firstFocus":{"type":"string","x-hsvg-section":"3.7"},"music":{"$ref":"#/$defs/music","x-hsvg-section":"6.10","description":"the scene music {sound, fadeMs, gain} (6.10)"},"axes":{"$ref":"#/$defs/axes","x-hsvg-section":"7.1"},"seal":{"type":"string","x-hsvg-section":"4.6"},"promote":{"$ref":"#/$defs/promote","x-hsvg-section":"4.7"},"needs":{"type":"array","x-hsvg-section":"10.11"},"addons":{"type":"object","x-hsvg-section":"12","description":"the settings of capabilities, by name: a built-in's under its bare name (physics), checked against the addons schema of its manifest (spec/2.0/capabilities/\u003cname>.json); an outside add-on's under its id (owner.name), checked against the keys its manifest declares (chapter 12)","properties":{"widgets":{"x-hsvg-owner":"widgets","x-hsvg-fill":"widgets:addons:widgets"},"page":{"x-hsvg-owner":"page","x-hsvg-fill":"page:addons:page"},"seats":{"x-hsvg-owner":"seats","x-hsvg-fill":"seats:addons:seats"},"ai":{"x-hsvg-owner":"ai","x-hsvg-fill":"ai:addons:ai"},"rich-text":{"x-hsvg-owner":"rich-text","x-hsvg-fill":"rich-text:addons:rich-text"},"lines":{"x-hsvg-owner":"lines","x-hsvg-fill":"lines:addons:lines"},"physics":{"x-hsvg-owner":"physics","x-hsvg-fill":"physics:addons:physics"},"synth":{"x-hsvg-owner":"synth","x-hsvg-fill":"synth:addons:synth"},"effects":{"x-hsvg-owner":"effects","x-hsvg-fill":"effects:addons:effects"},"live-data":{"x-hsvg-owner":"live-data","x-hsvg-fill":"live-data:addons:live-data"},"snapshot":{"x-hsvg-owner":"snapshot","x-hsvg-fill":"snapshot:addons:snapshot"}}},"resources":{"$ref":"#/$defs/resources","x-hsvg-section":"2.6"},"language":{"type":"string","x-hsvg-section":"2.7","description":"the default language: of the drawn text, initial content and default words (2.7)"},"data":{"$ref":"#/$defs/data-tables","x-hsvg-section":"2.8"}},"required":["format","kind","id"],"additionalProperties":false,"x-hsvg-idFromFile":"folder-or-flat-file","allOf":[{"anyOf":[{"required":["drawing"]},{"required":["layouts"]}],"x-hsvg-code":"E-KEY-REQUIRED","description":"one of drawing, layouts is required (4.2)"}],"$defs":{"about":{"type":"object","properties":{"title":{"type":"string","maxLength":1024},"description":{"type":"string"},"author":{"type":"string"},"credits":{"type":"array","items":{"type":"string"}},"license":{"type":"string","minLength":1},"category":{"type":"string"},"tags":{"type":"array","items":{"type":"string","pattern":"^\\P{Lu}+$"}},"preset":{"enum":["static-banner","animated-ad","interactive-ad","slide-video","interactive-video","data-story","lesson","game","website-mascot","tour"]},"ages":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"integer"}},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"derivedFrom":{"$ref":"#/$defs/derived-from"},"template":{"type":"boolean"},"level":{"enum":["import-ready","library-ready"]},"trust":{"$ref":"#/$defs/trust-record"}},"additionalProperties":false,"x-hsvg-section":"2.5, A9.3","description":"Defined in 2.5, A9.3."},"action":{"type":"object","oneOf":[{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"set":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"to":{"type":["string","number","boolean"],"maxLength":4096}},"required":["set","to"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"if":{"type":["string","number","boolean"],"maxLength":4096},"then":{"$ref":"#/$defs/action-list"},"else":{"$ref":"#/$defs/action-list"}},"required":["if","then"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"emit":{"type":"string","pattern":"^([a-z][a-z0-9]*(-[a-z0-9]+)*\\.)?[a-z][a-zA-Z0-9]*$","maxLength":97},"with":{"type":"object","additionalProperties":{"type":["string","number","boolean"],"maxLength":4096}},"as":{"enum":["event","record","trigger"]},"itemKey":{"type":["string","number","boolean"],"maxLength":4096}},"required":["emit"],"additionalProperties":false,"allOf":[{"if":{"required":["itemKey"]},"then":{"required":["as"],"properties":{"as":{"const":"trigger"}}}}]},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"play":{"type":"string","maxLength":4096},"as":{"enum":["clip","sound"]},"volume":{"type":"number","minimum":0,"maximum":1},"group":{"enum":["sounds","voice"]}},"required":["play"],"additionalProperties":false,"allOf":[{"if":{"not":{"required":["as"],"properties":{"as":{"const":"sound"}}}},"then":{"properties":{"play":{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"volume":false,"group":false}}}]},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"stop":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"keep":{"type":"boolean"}},"required":["stop"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"open":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"required":["open"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"close":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"required":["close"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"call":{"type":"string","minLength":1},"with":{"type":"object","additionalProperties":{"type":["string","number","boolean"],"maxLength":4096}},"to":{"type":"object","additionalProperties":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}}},"required":["call"],"additionalProperties":false}],"x-hsvg-section":"5.15","description":"Defined in 5.15."},"action-list":{"type":"array","items":{"$ref":"#/$defs/action"},"x-hsvg-section":"5.13","description":"Defined in 5.13."},"axes":{"type":"array","items":{"type":"object","required":["axis"],"properties":{"axis":{"enum":["shape","layout","content","language","look","theme"]},"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"select":{"enum":["space","input","host","person"]},"subject":{"type":"string"},"default":{"type":"string"},"sizes":{"type":"object","propertyNames":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"additionalProperties":{"enum":["must","should"]}},"shapes":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/g3-shape-range"}},"tiers":{"type":"array","items":{"type":"object","required":["tier"],"properties":{"tier":{"enum":["short","medium","rich"]},"shape":{"anyOf":[{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},{"$ref":"#/$defs/g3-shape-range"}]}},"additionalProperties":false}},"options":{"anyOf":[{"type":"array","items":{"type":"string","maxLength":48}},{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"},"additionalProperties":{"type":"object","properties":{"direction":{"enum":["ltr","rtl"]}},"additionalProperties":false}}]},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"allOf":[{"if":{"required":["select"],"properties":{"select":{"const":"input"}}},"then":{"required":["value"]},"else":{"not":{"required":["value"]}}},{"if":{"required":["axis"],"properties":{"axis":{"const":"content"}}},"then":{"properties":{"select":{"enum":["space","input"],"x-hsvg-code":"E-RANGE"}}}}]},"x-hsvg-section":"7.1","description":"Defined in 7.1."},"bindings":{"type":"array","items":{"type":"object","required":["target"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"text":{"type":"string"},"case":{"enum":["upper","lower"]},"fit":{"anyOf":[{"$ref":"#/$defs/g3-fit"},{"enum":["contain","cover"]}]},"label":{"type":"string"},"visible":{"type":["string","number","boolean"]},"variant":{"type":["string","number","boolean"]},"color":{"type":["string","number","boolean"]},"role":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"move":{"type":["string","number","boolean"]},"rotate":{"type":["string","number","boolean"]},"scale":{"type":["string","number","boolean"],"maxLength":4096},"opacity":{"type":["string","number","boolean"]},"draw":{"type":["string","number","boolean"]},"motion.morph":{"type":["string","number"],"x-hsvg-owner":"motion"},"as":{"enum":["drawn","picture","icon","marked","fill","stroke","spin","lean","stretch","line","box","wipe","points"]},"axis":{"enum":["x","y","route","both"]},"glide":{"type":"object","required":["durationMs"],"properties":{"durationMs":{"type":"number","minimum":1,"maximum":10000},"easing":{"$ref":"#/$defs/g3-easing"}},"additionalProperties":false},"route":{"type":"string","maxLength":48},"to":{"type":"string","maxLength":48,"x-hsvg-owner":"motion"},"start":{"type":["number","string"]},"area":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"range":{"type":"object","properties":{"x":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"y":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false},"anchor":{"type":"array","minItems":2,"maxItems":2,"items":{"enum":["start","middle","end"]}},"rich-text":{"x-hsvg-owner":"rich-text","x-hsvg-fill":"rich-text:draws:rich-text"},"media":{"x-hsvg-owner":"media","x-hsvg-fill":"media:draws:media"}},"additionalProperties":false,"allOf":[{"oneOf":[{"required":["text"]},{"required":["label"]},{"required":["visible"]},{"required":["variant"]},{"required":["color"]},{"required":["move"]},{"required":["rotate"]},{"required":["scale"]},{"required":["opacity"]},{"required":["draw"]},{"required":["motion.morph"]},{"required":["rich-text"]},{"not":{"propertyNames":{"not":{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$"}}},"description":"a binding an add-on draws (a key that is its owner.name, door 2) or an add-on's channel (\u003cid>.\u003cchannel>, D39)"}]},{"if":{"required":["variant"]},"then":{"properties":{"as":{"enum":["drawn","picture","icon"]}}}},{"if":{"required":["color"]},"then":{"properties":{"as":{"enum":["marked","fill","stroke"]}}}},{"if":{"required":["rotate"]},"then":{"properties":{"as":{"enum":["spin","lean"]}}}},{"if":{"required":["scale"]},"then":{"properties":{"as":{"enum":["stretch","line","box"]}}}},{"if":{"required":["draw"]},"then":{"properties":{"as":{"enum":["line","wipe","points"]}}}},{"if":{"anyOf":[{"required":["text"]},{"required":["label"]},{"required":["visible"]},{"required":["move"]},{"required":["opacity"]},{"required":["motion.morph"]}]},"then":{"not":{"required":["as"]}}},{"if":{"required":["move"]},"then":{"required":["axis"],"properties":{"axis":{"enum":["x","y","route"]}}}},{"if":{"required":["axis"]},"then":{"anyOf":[{"required":["move"]},{"required":["scale"],"not":{"required":["as"],"properties":{"as":{"enum":["line","box"]}}},"properties":{"axis":{"enum":["both","x","y"]}}}]}},{"if":{"required":["role"]},"then":{"required":["color"]}},{"if":{"anyOf":[{"required":["fit"]},{"required":["case"]}]},"then":{"anyOf":[{"required":["text"]},{"required":["rich-text"]}]}},{"if":{"required":["route"]},"then":{"required":["move"],"properties":{"axis":{"const":"route"}}}},{"if":{"required":["draw","as"],"properties":{"as":{"const":"points"}}},"then":{"required":["area"]}},{"if":{"anyOf":[{"required":["area"]},{"required":["range"]}]},"then":{"required":["draw","as"],"properties":{"as":{"const":"points"}}}},{"if":{"required":["anchor"]},"then":{"required":["scale","as"],"properties":{"as":{"const":"box"}}}},{"if":{"required":["to"]},"then":{"required":["motion.morph"]}}],"patternProperties":{"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$":{"type":["object","string","number"],"description":"an add-on's key: an object is a binding the outside add-on owner.name draws (door 2, D31.5; its manifest's draws.binding says what fits); a formula is a built-in add-on's channel \u003cname>.\u003cchannel> (D39; its manifest's paints)"},"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$":{"type":["string","number"],"description":"an outside add-on's channel \u003cowner.name>.\u003cchannel> (D39): a formula inside its manifest's paints.\u003cchannel>.value"}}},"x-hsvg-section":"6.8","description":"Defined in 6.8."},"clips":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","required":["durationMs","tracks"],"properties":{"durationMs":{"type":"number","minimum":1,"maximum":3600000},"loop":{"anyOf":[{"type":"boolean"},{"type":"integer","minimum":1,"maximum":1000000}]},"loopMode":{"enum":["repeat","ping-pong","hold"]},"speed":{"type":["string","number"],"minimum":0.01,"maximum":100},"lane":{"type":"string","minLength":1,"maxLength":48},"reducedMotion":{"enum":["finish","rest","keep"]},"tracks":{"type":"array","minItems":1,"maxItems":1024,"items":{"type":"object","required":["target","channel","keys"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"channel":{"type":"string","allOf":[{"if":{"enum":["motion.morph"]},"then":{"x-hsvg-owner":"motion"}}],"anyOf":[{"enum":["move","rotate","scale","opacity","color","draw","variant","motion.morph"]},{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$","description":"an add-on's channel \u003cid>.\u003cchannel> (D39): its manifest's paints"}]},"keys":{"type":"array","minItems":1,"maxItems":4096,"items":{"type":"array","minItems":2,"maxItems":3,"prefixItems":[{"type":"number","minimum":0},{"type":["string","number","boolean"]},{"$ref":"#/$defs/g3-easing"}]},"x-hsvg-limit":"trackKeys"},"stagger":{"type":"object","required":["targets","eachMs"],"properties":{"targets":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"eachMs":{"type":"number","minimum":0,"maximum":10000}},"additionalProperties":false},"route":{"type":"string","maxLength":48},"to":{"type":"string","maxLength":48,"x-hsvg-owner":"motion"},"start":{"type":["number","string"]},"as":{"enum":["spin","lean","stretch","line","fill","stroke","wipe"]},"axis":{"enum":["x","y","route","both"]}},"additionalProperties":false,"allOf":[{"if":{"properties":{"channel":{"const":"move"}}},"then":{"required":["axis"],"properties":{"axis":{"enum":["x","y","route"]},"as":false}}},{"if":{"properties":{"channel":{"const":"rotate"}}},"then":{"properties":{"as":{"enum":["spin","lean"]},"axis":false}}},{"if":{"properties":{"channel":{"const":"scale"}}},"then":{"properties":{"as":{"enum":["stretch","line"]},"axis":{"enum":["both","x","y"]}}}},{"if":{"properties":{"channel":{"const":"color"}}},"then":{"required":["as"],"properties":{"as":{"enum":["fill","stroke"]},"axis":false}}},{"if":{"properties":{"channel":{"const":"draw"}}},"then":{"properties":{"as":{"enum":["line","wipe"]},"axis":false}}},{"if":{"properties":{"channel":{"enum":["opacity","variant","motion.morph"]}}},"then":{"properties":{"as":false,"axis":false}}},{"if":{"properties":{"channel":{"pattern":"\\."}}},"then":{"properties":{"as":false,"axis":false}}}]},"x-hsvg-limit":"clipTracks"},"markers":{"type":"array","maxItems":256,"items":{"type":"object","required":["id","atMs","event"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"atMs":{"type":"number","minimum":0},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"additionalProperties":false},"x-hsvg-limit":"markers"}},"additionalProperties":false},"x-hsvg-section":"6.7","description":"Defined in 6.7."},"clock":{"type":"object","properties":{"speed":{"type":["string","number"],"maxLength":4096,"if":{"type":"number"},"then":{"minimum":0.01,"maximum":100,"x-hsvg-code":"E-CLOCK-SPEED"}},"paused":{"type":["string","boolean"],"maxLength":4096},"source":{"enum":["scroll"]},"spanMs":{"type":"integer","minimum":1,"maximum":3600000}},"required":[],"additionalProperties":false,"x-hsvg-section":"3.10","description":"Defined in 3.10."},"column-type":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"}},"required":["type","minimum","maximum"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"}},"required":["type"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"word":{"type":"boolean"},"text":{"type":"boolean"}},"required":["type","maxLength"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"}},"required":["type","items","maxItems"],"additionalProperties":false},{"$ref":"#/$defs/object-type"}],"x-hsvg-section":"2.8","description":"Defined in 2.8."},"controls":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"oneOf":[{"type":"object","properties":{"kind":{"const":"button"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"toggle"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target","value"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"choice"},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"options":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","properties":{"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"value":{"type":["string","number","boolean"],"maxLength":4096},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"label":{"type":"string"},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}}},"required":["target","value"],"additionalProperties":false}}},"required":["kind","options"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"slider"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"axis":{"enum":["x","y"]},"range":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"positions":{"type":["integer","string"],"minimum":2,"maximum":1000,"maxLength":4096},"valueText":{"type":"string"},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"dial"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"range":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"positions":{"type":["integer","string"],"minimum":2,"maximum":1000,"maxLength":4096},"valueText":{"type":"string"},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"drag"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"drops":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"accept":{"type":["string","number","boolean"],"maxLength":4096},"missEvent":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"picked":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"snap":{"type":"boolean"}},"required":["kind","target"],"additionalProperties":false},{"type":"object","description":"an add-on's control kind \u003cid>.\u003cname> (D39): the add-on's manifest declares it under controls","properties":{"kind":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$","not":{"enum":["button","toggle","choice","slider","dial","drag"]}},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false}]},"x-hsvg-section":"5.11","description":"Defined in 5.11."},"data-tables":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"type":"object","properties":{"resource":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"key":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"columns":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"$ref":"#/$defs/column-type"}},"maxRows":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"dataTableRows"}},"required":["key","maxRows"],"additionalProperties":false},"x-hsvg-section":"2.8","description":"Defined in 2.8."},"derived-from":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"required":["id","version","digest"],"additionalProperties":false,"x-hsvg-section":"4.10, 4.4","description":"Defined in 4.10, 4.4."},"g3-easing":{"anyOf":[{"type":"string","pattern":"^(linear|ease|ease-in|ease-out|ease-in-out|hold|theme|cubic-bezier\\(\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*\\))$"},{"type":"array","minItems":4,"maxItems":4,"prefixItems":[{"type":"number","minimum":0,"maximum":1},{"type":"number","minimum":-4,"maximum":4},{"type":"number","minimum":0,"maximum":1},{"type":"number","minimum":-4,"maximum":4}]}],"x-hsvg-section":"6.7","description":"Defined in 6.7."},"g3-fit":{"type":"object","properties":{"box":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"fontPx":{"type":"number","minimum":1,"maximum":1000},"minFontPx":{"type":"number","minimum":1,"maximum":1000},"maxLines":{"type":"integer","minimum":1,"maximum":32},"wrap":{"enum":["words","none"]},"lineHeight":{"type":"number","minimum":0.5,"maximum":4},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","column","crop","minimum-share","mark-only","simplify","remove"]}}},"if":{"type":"object","required":["box"]},"then":{"required":["minFontPx"]},"additionalProperties":false,"required":["box","minFontPx"],"x-hsvg-section":"7.6","description":"Defined in 7.6."},"g3-layout-plan":{"type":"object","required":["place","kind"],"properties":{"place":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"kind":{"enum":["free","row","column","grid"]},"gap":{"type":["number","string"]},"padding":{"type":["number","string"]},"scale":{"type":"object","required":["reference","minimum","maximum"],"properties":{"reference":{"type":"number","exclusiveMinimum":0},"minimum":{"type":"number"},"maximum":{"type":"number"}},"additionalProperties":false},"columns":{"type":"integer","minimum":1},"children":{"type":"array","items":{"$ref":"#/$defs/g3-plan-child"}},"repeat":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"}},"additionalProperties":false,"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-plan-child":{"type":"object","required":["node"],"properties":{"size":{"type":"number"},"share":{"type":"object","required":["id","minimum","initial","maximum"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"minimum":{"type":"number"},"initial":{"type":"number"},"maximum":{"type":"number"},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}}},"additionalProperties":false},"weight":{"type":"number","exclusiveMinimum":0},"box":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number","minimum":0,"maximum":1}},"node":{"$ref":"#/$defs/g3-plan-node"},"label":{"type":"string"}},"additionalProperties":false,"allOf":[{"not":{"required":["size","share"]}},{"not":{"required":["size","weight"]}},{"not":{"required":["size","box"]}},{"not":{"required":["share","weight"]}},{"not":{"required":["share","box"]}},{"not":{"required":["weight","box"]}}],"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-plan-node":{"oneOf":[{"type":"object","required":["item"],"properties":{"item":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},"fit":{"enum":["contain","cover","stretch"]},"align":{"anyOf":[{"enum":["start","middle","end"]},{"type":"array","minItems":2,"maxItems":2,"items":{"enum":["start","middle","end"]}}]},"focal":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}},"maxSize":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"crop":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}},"label":{"type":"string"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"enum":["free","row","column","grid"]},"gap":{"type":["number","string"]},"padding":{"type":["number","string"]},"columns":{"type":"integer","minimum":1},"children":{"type":"array","items":{"$ref":"#/$defs/g3-plan-child"}},"repeat":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"}},"additionalProperties":false}],"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-shape-range":{"type":"object","properties":{"minAspect":{"type":"number"},"maxAspect":{"type":"number"},"minWidth":{"type":"number"},"maxWidth":{"type":"number"},"minHeight":{"type":"number"},"maxHeight":{"type":"number"},"minPixels":{"type":"number"},"maxPixels":{"type":"number"},"direction":{"enum":["ltr","rtl"]}},"additionalProperties":false,"x-hsvg-section":"7.2","description":"Defined in 7.2."},"grants":{"type":"object","properties":{"storage":{"type":"array","items":{"enum":["session","saved","site"]}},"network":{"type":"array"},"ai":{"type":"object","additionalProperties":{"enum":["none","ask","guided","open"]}},"fillers":{"type":"array","items":{"type":"string"}},"signals":{"type":"array","items":{"type":"string"}},"pageActions":{"type":"array","items":{"type":"string","pattern":"^[^:\\s]+:[^:\\s]+$"}},"hooks":{"type":"array","items":{"type":"string"}},"widgets":{"type":"object","additionalProperties":{"type":"object","properties":{"set":{"type":"array","items":{"type":"string"}},"emit":{"type":"array","items":{"type":"string"}},"read":{"type":"array","items":{"type":"string"}},"listen":{"type":"array","items":{"type":"string"}}},"additionalProperties":false}},"openUrl":{"type":"boolean"},"optional":{"type":"array","items":{"enum":["storage","network","ai","fillers","signals","pageActions","hooks","widgets","openUrl"]}}},"additionalProperties":false,"x-hsvg-section":"10.5","description":"Defined in 10.5."},"hideSlots":{"type":"array","maxItems":16,"items":{"type":"string","maxLength":48},"x-hsvg-limit":"shellSlots","x-hsvg-section":"10.1","description":"Defined in 10.1."},"inputs":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$","x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"type":"object","required":["kind"],"properties":{"kind":{"enum":["content","knob","trigger"]},"type":{"enum":["number","boolean","string","array","object"]},"minimum":{"type":"number"},"maximum":{"type":"number"},"step":{"type":"number","exclusiveMinimum":0},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":["boolean","array"]},"additionalProperties":{"const":false},"initial":{},"lifetime":{"enum":["run","session","saved"]},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"contentType":{"anyOf":[{"enum":["text","number","flag","choice","picture","icon","hook","color","time","point","rows","row","line","url","freeText","richText"]},{"type":"string","maxLength":97,"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-zA-Z0-9]*$","description":"an outside add-on's content type, \u003cowner.name>.\u003ctype> (door 2): its manifest's contentTypes declares it"}]},"tier":{"enum":["short","medium","rich"]},"table":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"payload":{"$ref":"#/$defs/object-type"},"styles":{"type":"array","minItems":1,"maxItems":16,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"x-hsvg-limit":"fieldStyles"}},"additionalProperties":false,"oneOf":[{"required":["kind","type"],"properties":{"kind":{"const":"content"},"step":false,"lifetime":false,"payload":false},"allOf":[{"if":{"properties":{"type":{"const":"number"}},"required":["type"]},"then":{"required":["minimum","maximum"],"properties":{"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"number"}}}},{"if":{"properties":{"type":{"const":"boolean"}},"required":["type"]},"then":{"required":[],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"boolean"}}}},{"if":{"properties":{"type":{"const":"string"}},"required":["type"]},"then":{"required":["maxLength"],"properties":{"minimum":false,"maximum":false,"step":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":["string","object"]}}}},{"if":{"properties":{"type":{"const":"array"}},"required":["type"]},"then":{"required":["items","maxItems"],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"array"}}}},{"if":{"properties":{"type":{"const":"object"}},"required":["type"]},"then":{"required":["properties","required","additionalProperties"],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"required":{"type":"array","items":{"type":"string"}},"initial":{"type":"object"}}}},{"if":{"properties":{"contentType":{"const":"text"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"number"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"number","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"flag"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"boolean","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"choice"}},"required":["contentType"]},"then":{"required":["type","enum"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"picture"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"icon"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"hook"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"color"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"time"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"number","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"point"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"array","x-hsvg-code":"E-TYPE"},"initial":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}}}}},{"if":{"properties":{"contentType":{"const":"rows"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"array","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"line"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"url"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"freeText"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"},"maxLength":{"minimum":1,"maximum":500,"x-hsvg-codes":{"maximum":"E-TYPE"}}}}}]},{"required":["kind","type"],"properties":{"kind":{"const":"knob"},"type":{"enum":["number","boolean","string"]},"contentType":false,"tier":false,"table":false,"payload":false,"required":false},"allOf":[{"if":{"properties":{"type":{"const":"number"}},"required":["type"]},"then":{"required":["minimum","maximum"],"properties":{"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"number"}}}},{"if":{"properties":{"type":{"const":"boolean"}},"required":["type"]},"then":{"required":[],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"boolean"}}}},{"if":{"properties":{"type":{"const":"string"}},"required":["type"]},"then":{"required":["maxLength","enum"],"properties":{"minimum":false,"maximum":false,"step":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"string"}}}}]},{"required":["kind"],"properties":{"kind":{"const":"trigger"},"type":false,"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"required":false,"additionalProperties":false,"initial":false,"lifetime":false,"contentType":false,"tier":false,"table":false,"editableBy":{"not":{},"x-hsvg-code":"E-TYPE"}}}]},"x-hsvg-section":"5.3","description":"Defined in 5.3."},"layouts":{"type":"array","maxItems":12,"items":{"type":"object","required":["id"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"size":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"shape":{"anyOf":[{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},{"$ref":"#/$defs/g3-shape-range"}]},"drawing":{"type":"string","minLength":1},"layoutPlan":{"$ref":"#/$defs/g3-layout-plan"},"resize":{"$ref":"#/$defs/resize"},"fit":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/g3-fit"}},"label":{"type":"string"}},"additionalProperties":false,"allOf":[{"not":{"required":["size","shape"]},"x-hsvg-code":"E-KEY-CONFLICT"},{"anyOf":[{"required":["size"]},{"required":["shape"]}],"x-hsvg-code":"E-KEY-REQUIRED"},{"anyOf":[{"required":["drawing"]},{"required":["layoutPlan"]}],"x-hsvg-code":"E-KEY-REQUIRED"}]},"x-hsvg-limit":"layoutsPerBlock","x-hsvg-section":"7.4","description":"Defined in 7.4."},"machine-node":{"type":"object","properties":{"initial":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"states":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/machine-node"}},"on":{"type":"object","additionalProperties":{"type":"array","items":{"$ref":"#/$defs/machine-transition"}}},"after":{"type":"array","items":{"$ref":"#/$defs/machine-timer"}},"entry":{"$ref":"#/$defs/action-list"},"exit":{"$ref":"#/$defs/action-list"}},"additionalProperties":false,"if":{"type":"object","required":["states"]},"then":{"required":["initial"],"x-hsvg-codes":{"required":"E-MACHINE-INITIAL"}},"else":{"not":{"required":["initial"]},"x-hsvg-code":"E-MACHINE-INITIAL"},"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machine-timer":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"delayMs":{"type":["string","number"],"maxLength":4096,"if":{"type":"number"},"then":{"minimum":1,"maximum":3600000}},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"actions":{"$ref":"#/$defs/action-list"}},"required":["delayMs"],"additionalProperties":false,"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machine-transition":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"actions":{"$ref":"#/$defs/action-list"}},"required":["id"],"additionalProperties":false,"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machines":{"type":"array","items":{"type":"object","required":["id"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"initial":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"states":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/machine-node"}},"on":{"type":"object","additionalProperties":{"type":"array","items":{"$ref":"#/$defs/machine-transition"}}},"after":{"type":"array","items":{"$ref":"#/$defs/machine-timer"}},"entry":{"$ref":"#/$defs/action-list"},"exit":{"$ref":"#/$defs/action-list"}},"additionalProperties":false},"x-hsvg-section":"5.14","description":"Defined in 5.14."},"mouth":{"type":"object","required":["target"],"properties":{"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"leadMs":{"type":"number","minimum":0,"maximum":1000},"blendMs":{"type":"number","minimum":0,"maximum":1000},"cues":{"type":"object","required":["A","B","C","D","E","F","G","H","X"],"properties":{"A":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"B":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"C":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"D":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"E":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"F":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"G":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"H":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"X":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"additionalProperties":false}},"additionalProperties":false,"x-hsvg-section":"6.11","description":"Defined in 6.11."},"music":{"type":"object","required":["sound"],"properties":{"sound":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"fadeMs":{"type":"number","minimum":0,"maximum":10000},"gain":{"type":"number","minimum":0,"maximum":1},"whilePaused":{"enum":["play","pause"]}},"additionalProperties":false,"x-hsvg-section":"6.10","description":"Defined in 6.10."},"object-type":{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false}},"required":["type","properties","required","additionalProperties"],"additionalProperties":false,"x-hsvg-section":"5.1.1","description":"Defined in 5.1.1."},"outputs":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","minimum","maximum","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","maxLength","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","items","maxItems","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","properties","required","additionalProperties","kind","value"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"event"},"payload":{"$ref":"#/$defs/object-type"}},"required":["kind"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"record"},"maxRows":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"dataTableRows"},"row":{"allOf":[{"$ref":"#/$defs/object-type"},{"properties":{"properties":{"propertyNames":{"not":{"enum":["atMs","seat","filler"]},"x-hsvg-code":"E-NAME-RESERVED"}}}}]}},"required":["kind","maxRows","row"],"additionalProperties":false}]},"x-hsvg-section":"5.4, 5.12, 5.16","description":"Defined in 5.4, 5.12, 5.16."},"places":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","properties":{"kind":{"enum":["slot","fit","repeat","keep","route","part"]}},"required":["kind"],"additionalProperties":false},"x-hsvg-section":"4.3","description":"Defined in 4.3."},"promote":{"type":"array","items":{"type":"object","properties":{"from":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*/[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"as":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"initial":{}},"required":["from"],"additionalProperties":false},"x-hsvg-section":"4.7","description":"Defined in 4.7."},"reactions":{"type":"object","additionalProperties":{"type":"array","items":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"actions":{"$ref":"#/$defs/action-list"}},"required":["actions"],"additionalProperties":false}},"x-hsvg-section":"5.13","description":"Defined in 5.13."},"resize":{"oneOf":[{"type":"string","enum":["fixed-aspect","fixed","stretch-x","stretch-y","nine-slice","hug","fill","cover","tile"]},{"oneOf":[{"type":"object","required":["kind"],"properties":{"kind":{"const":"fixed-aspect"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"fixed"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"enum":["stretch-x","stretch-y"]},"ends":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"nine-slice"},"insets":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"hug"},"padding":{"type":["string","number"]}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"fill"},"align":{"enum":["start","middle","end"]}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"cover"},"safe":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}},"focal":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"tile"},"tile":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false}]}],"x-hsvg-section":"7.4","description":"Defined in 7.4."},"resources":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"oneOf":[{"type":"object","properties":{"kind":{"const":"image"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"width":{"type":"number"},"height":{"type":"number"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"font"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"family":{"type":"string"},"weight":{"oneOf":[{"type":"number"},{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}]},"style":{"enum":["normal","italic"]}},"required":["kind","file","digest","family"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"sound"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"durationMs":{"type":"number"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"icon-set"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"data"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"words"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"language":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"}},"required":["kind","file","digest","language"],"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"video"}},"description":"a video resource (2.6; D31: core, as the video box (`data-hsvg-fit=\"video\"`) describes the drawing); the media checks read its keys"},{"type":"object","required":["kind"],"properties":{"kind":{"const":"captions"}},"description":"a captions resource (2.6; D31: core, as the video box (`data-hsvg-fit=\"video\"`) describes the drawing); the media checks read its keys"}]},"x-hsvg-section":"2.6","description":"Defined in 2.6."},"rule-pack-uses":{"type":"array","items":{"anyOf":[{"type":"string","minLength":1},{"type":"object","required":["use"],"properties":{"use":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*@[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9A-Za-z.-]+)?$","maxLength":128},"with":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"additionalProperties":{"type":["string","number","boolean"]}}},"additionalProperties":false}]},"x-hsvg-section":"8.3","description":"Defined in 8.3."},"rules":{"type":"array","items":{"type":"object","required":["id","kind"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"kind":{"enum":["inside","clear","fits","intrinsic","relation","reading-order","limit","keep","protected","fonts","colors","readable","contrast","keyboard","hit-target","reduced-motion","focus","captions","timing","answers-spread","feedback","scoring","on-route","solvable","interlock","prompt-limit","pause-offscreen","dismissible","budget","no-copy","judgement"],"x-hsvg-code":"E-RULE"},"subject":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]},"strength":{"enum":["must","should","give-way"],"x-hsvg-code":"E-RULE"},"proof":{"type":["string","array"],"if":{"type":"string"},"then":{"enum":["files","playing","review"],"x-hsvg-code":"E-RULE"},"else":{"minItems":1,"items":{"enum":["files","playing","review"],"x-hsvg-code":"E-RULE"}}},"when":{"type":["string","number","boolean"]},"layouts":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"waivableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"weight":{"type":"number","minimum":0,"maximum":10},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","column","crop","minimum-share","mark-only","simplify","remove"],"x-hsvg-code":"E-RULE"}},"priority":{"type":"number","minimum":0,"maximum":1},"floor":{"type":"object","minProperties":1,"properties":{"minTextPx":{"type":"number"},"minShare":{"type":"number"},"keep":{"const":true}},"additionalProperties":false},"reviewBy":{"const":"person"}},"allOf":[{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"inside"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["column","crop","minimum-share","shrink"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"of":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}},"additionalProperties":false,"required":["of"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"clear"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{},"of":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"fits"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","remove"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"intrinsic"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"relation"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["column","crop","minimum-share","shrink"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"is":{"enum":["beside","overlay"]},"to":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]}},"additionalProperties":false,"required":["is","to"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"reading-order"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{},"order":{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}},"additionalProperties":false,"required":["order"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"limit"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","remove"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"minimum":{"type":["number","string"]},"maximum":{"type":["number","string"]},"minLength":{"type":["number","string"]},"maxLength":{"anyOf":[{"type":["number","string"]},{"type":"object","propertyNames":{"type":"string","pattern":"^(default|[a-z]{2,3}(-[a-z0-9]{2,8})*)$"},"additionalProperties":{"type":["number","string"]}}]},"maxLines":{"type":["number","string"]},"case":{"enum":["upper","lower","title"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"keep"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["shrink","mark-only","simplify"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"minSize":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"protected"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"fonts"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"families":{"type":"array","items":{"type":"string"}}},"additionalProperties":false,"required":["families"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"colors"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"roles":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"array","items":{"type":"string","pattern":"^#[0-9a-fA-F]{6}$"}}},"exhaustive":{"type":["boolean","string"]}},"additionalProperties":false,"required":["roles"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"readable"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minTextPx":{"type":["number","string"]},"byRole":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":["number","string"]}}},"additionalProperties":false,"required":["minTextPx"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"contrast"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"ratio":{"type":["number","string"]},"largeRatio":{"type":["number","string"]},"against":{"type":"string"}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"keyboard"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"hit-target"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minPx":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"reduced-motion"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"focus"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"captions"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"timing"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minMs":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"answers-spread"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"positions":{"type":["number","string"]},"column":{"type":"string"}},"additionalProperties":false,"required":["positions"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"feedback"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"answer":{"type":"string"},"shows":{"type":"string"},"withinMs":{"type":["number","string"]},"minShowMs":{"type":["number","string"]}},"additionalProperties":false,"required":["answer","shows","withinMs","minShowMs"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"scoring"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minimum":{"type":["number","string"]},"maximum":{"type":["number","string"]},"once":{"type":["boolean","string"]},"per":{"type":"string"}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"on-route"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"route":{"type":"string"},"tolerance":{"type":["number","string"]}},"additionalProperties":false,"required":["route"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"solvable"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"goal":{"type":"string"},"searchBudget":{"type":["integer","string"],"minimum":1,"maximum":1000000}},"additionalProperties":false,"required":["goal"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"interlock"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"states":{"type":"array","minItems":2,"uniqueItems":true,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}}},"additionalProperties":false,"required":["states"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"prompt-limit"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"count":{"type":["number","string"]},"windowMs":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"pause-offscreen"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"dismissible"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"budget"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"measure":{"enum":["archiveBytes","unpackedBytes","files","fontBytes","soundBytes","videoBytes","lengthMs","tableRows","repeatItems","pathsRewritten","suspendChars"],"x-hsvg-code":"E-RULE"},"maximum":{"type":["number","string"]},"on":{"type":"string"}},"additionalProperties":false,"required":["measure","maximum"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"no-copy"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minBytes":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"judgement"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"ask":{"type":"string","minLength":1}},"additionalProperties":false,"required":["ask"]}},{"if":{"type":"object","required":["strength"],"properties":{"strength":{"const":"give-way"}}},"then":{"required":["steps","floor"]},"else":{"not":{"anyOf":[{"required":["steps"]},{"required":["priority"]},{"required":["floor"]}]}}},{"if":{"required":["strength"],"properties":{"strength":{"const":"give-way"}}},"then":{"properties":{"kind":{"enum":["inside","clear","fits","intrinsic","relation","reading-order","limit","keep"],"x-hsvg-code":"E-RULE"}}}}]},"x-hsvg-section":"8.1","description":"Defined in 8.1."},"trust-record":{"type":"object","properties":{"provenance":{"type":"object","properties":{"madeWith":{"type":"array","items":{"type":"string"}},"madeBy":{"type":"array","items":{"type":"string","pattern":"^(person|agent):.+$"}},"sources":{"type":"array","items":{"type":"string"}},"inferred":{"type":"array","items":{"type":"string"}},"substitutions":{"type":"array","items":{"type":"object","properties":{"resource":{"type":"string"},"with":{"type":"string"},"reason":{"type":"string"}}}},"upgradedFrom":{"type":"object"},"notes":{"type":"string","maxLength":4000}},"additionalProperties":false},"review":{"type":"array","items":{"type":"object","properties":{"status":{"enum":["draft","candidate","accepted","blocked"]},"by":{"type":"string","pattern":"^(person|agent):.+$"},"date":{"type":"string","pattern":"^[0-9]{4}-[0-9]{2}-[0-9]{2}([T ].*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"note":{"type":"string","maxLength":2000},"of":{"type":"string"},"signature":{"type":"object","properties":{"key":{"type":"string"},"alg":{"const":"ed25519"},"value":{"type":"string"}},"required":["key","alg","value"],"additionalProperties":false}},"required":["status","by","date","digest"],"additionalProperties":false,"allOf":[{"if":{"properties":{"status":{"const":"blocked"}},"required":["status"]},"then":{"required":["note"]}},{"if":{"properties":{"status":{"const":"accepted"}},"required":["status"]},"then":{"properties":{"by":{"not":{"pattern":"^agent:"},"x-hsvg-code":"E-TRUST-REVIEW"}}}}]}},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"pins":{"type":"object","propertyNames":{"type":"string","pattern":"^([a-z][a-z0-9]*(-[a-z0-9]+)*\\.)?[a-z][a-z0-9]*(-[a-z0-9]+)*@.+$"},"additionalProperties":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"signature":{"type":"object","properties":{"by":{"type":"string"},"key":{"type":"string"},"alg":{"const":"ed25519"},"over":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"value":{"type":"string"}},"required":["by","key","alg","over","value"],"additionalProperties":false}},"additionalProperties":false,"x-hsvg-section":"A9.3","description":"Defined in A9.3."},"uses":{"type":"array","items":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"use":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"into":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"with":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"additionalProperties":{"anyOf":[{"type":["string","number","boolean"],"maxLength":4096},{"type":"object","description":"a tier object or a language object, for a text content field (5.3.1)"},{"type":"array","items":{"type":"object"},"maxItems":1024,"x-hsvg-limit":"dataTableRows","description":"literal rows, for a rows content field (5.6.1)"}]}},"items":{"anyOf":[{"type":["string","number","boolean"],"maxLength":4096,"description":"a repeat formula (4.5)"},{"type":"array","maxItems":64,"items":{"type":"string","maxLength":48},"x-hsvg-limit":"formEntries","description":"a declared widget's input names (A6.1)"}]},"key":{"type":["string","number","boolean"],"maxLength":4096},"clock":{"$ref":"#/$defs/clock"},"grants":{"$ref":"#/$defs/grants"},"layout":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"locks":{"type":"array","items":{"type":"string","maxLength":48}},"choices":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"pick":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"}},"required":["id"],"allOf":[{"anyOf":[{"required":["use"]},{"required":["declared"]},{"required":["custom"]}],"x-hsvg-code":"E-KEY-REQUIRED"}],"if":{"anyOf":[{"required":["declared"]},{"required":["custom"]}]},"else":{"propertyNames":{"enum":["id","use","into","with","items","key","clock","grants","layout","locks","choices","pick"],"x-hsvg-code":"E-KEY-UNKNOWN"}}},"x-hsvg-section":"4.3","description":"Defined in 4.3."},"value-type":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"}},"required":["type","minimum","maximum"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"}},"required":["type"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}}},"required":["type","maxLength"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"}},"required":["type","items","maxItems"],"additionalProperties":false},{"$ref":"#/$defs/object-type"}],"x-hsvg-section":"5.1.1","description":"Defined in 5.1.1."},"values":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"},"initial":{"type":"number"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","minimum","maximum","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"},"initial":{"type":"boolean"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"initial":{"type":"string"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","maxLength","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"initial":{"type":"array"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","items","maxItems","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false},"initial":{"type":"object"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","properties","required","additionalProperties","initial"],"additionalProperties":false}]},"x-hsvg-section":"5.1","description":"Defined in 5.1."},"waivers":{"type":"array","items":{"type":"object","required":["rule","by"],"properties":{"rule":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*/[a-z][a-z0-9]*(-[a-z0-9]+)*$"},"subject":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},"size":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"language":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"},"theme":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"reason":{"type":"string","minLength":1,"x-hsvg-codes":{"minLength":"E-WAIVER-REASON"}},"by":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"until":{"type":"string","pattern":"^[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9A-Za-z.-]+)?$"}},"additionalProperties":false,"allOf":[{"required":["reason"],"x-hsvg-code":"E-WAIVER-REASON"}]},"x-hsvg-section":"8.5","description":"Defined in 8.5."}}},"component":{"$schema":"https://json-schema.org/draft/2020-12/schema","$id":"urn:hsvg:2.0:schema:core:component","title":"HyperSVG 2.0 component document","description":"A reusable block with its own drawing: a component.","$comment":"Generated by docs/spec-2.0-work/tools/schema/make-schemas.mjs from the spec/2.0 machine files. Do not edit.","type":"object","properties":{"format":{"type":"string","const":"hsvg/2.0","x-hsvg-code":"E-HEADER","x-hsvg-section":"2.2"},"kind":{"type":"string","const":"component","x-hsvg-code":"E-HEADER","x-hsvg-section":"2.2, 2.3"},"id":{"type":"string","x-hsvg-section":"2.2, 2.9"},"$schema":{"type":"string","x-hsvg-section":"2.2"},"about":{"$ref":"#/$defs/about","x-hsvg-section":"2.5, A9.3"},"drawing":{"type":"string","x-hsvg-section":"4.2, 2"},"layouts":{"$ref":"#/$defs/layouts","x-hsvg-section":"7.4"},"places":{"$ref":"#/$defs/places","x-hsvg-section":"4.3"},"inputs":{"$ref":"#/$defs/inputs","x-hsvg-section":"5.3"},"rules":{"$ref":"#/$defs/rules","x-hsvg-section":"8.1"},"waivers":{"$ref":"#/$defs/waivers","x-hsvg-section":"8.5"},"outputs":{"$ref":"#/$defs/outputs","x-hsvg-section":"5.4, 5.12, 5.16"},"values":{"$ref":"#/$defs/values","x-hsvg-section":"5.1"},"computed":{"type":"object","additionalProperties":{"type":["string","number","boolean"]},"x-hsvg-section":"5.2"},"on":{"$ref":"#/$defs/reactions","x-hsvg-section":"5.13"},"entry":{"$ref":"#/$defs/action-list","x-hsvg-section":"5.13"},"exit":{"$ref":"#/$defs/action-list","x-hsvg-section":"5.13"},"machines":{"$ref":"#/$defs/machines","x-hsvg-section":"5.14"},"clips":{"$ref":"#/$defs/clips","x-hsvg-section":"6.7"},"bindings":{"$ref":"#/$defs/bindings","x-hsvg-section":"6.8"},"mouth":{"$ref":"#/$defs/mouth","x-hsvg-section":"6.11"},"controls":{"$ref":"#/$defs/controls","x-hsvg-section":"5.11"},"uses":{"$ref":"#/$defs/uses","x-hsvg-section":"4.3"},"parts":{"$ref":"#/$defs/parts","x-hsvg-section":"4.4","description":"where a compound member came from (4.4)"},"resize":{"$ref":"#/$defs/resize","x-hsvg-section":"7.4"},"axes":{"$ref":"#/$defs/axes","x-hsvg-section":"7.1"},"seal":{"type":"string","x-hsvg-section":"4.6"},"promote":{"$ref":"#/$defs/promote","x-hsvg-section":"4.7"},"needs":{"type":"array","x-hsvg-section":"10.11"},"addons":{"type":"object","x-hsvg-section":"12","description":"the settings of capabilities, by name: a built-in's under its bare name (physics), checked against the addons schema of its manifest (spec/2.0/capabilities/\u003cname>.json); an outside add-on's under its id (owner.name), checked against the keys its manifest declares (chapter 12)","properties":{"widgets":{"x-hsvg-owner":"widgets","x-hsvg-fill":"widgets:addons:widgets"},"page":{"x-hsvg-owner":"page","x-hsvg-fill":"page:addons:page"},"seats":{"x-hsvg-owner":"seats","x-hsvg-fill":"seats:addons:seats"},"ai":{"x-hsvg-owner":"ai","x-hsvg-fill":"ai:addons:ai"},"rich-text":{"x-hsvg-owner":"rich-text","x-hsvg-fill":"rich-text:addons:rich-text"},"lines":{"x-hsvg-owner":"lines","x-hsvg-fill":"lines:addons:lines"},"physics":{"x-hsvg-owner":"physics","x-hsvg-fill":"physics:addons:physics"},"synth":{"x-hsvg-owner":"synth","x-hsvg-fill":"synth:addons:synth"},"effects":{"x-hsvg-owner":"effects","x-hsvg-fill":"effects:addons:effects"},"live-data":{"x-hsvg-owner":"live-data","x-hsvg-fill":"live-data:addons:live-data"},"snapshot":{"x-hsvg-owner":"snapshot","x-hsvg-fill":"snapshot:addons:snapshot"}}},"resources":{"$ref":"#/$defs/resources","x-hsvg-section":"2.6"},"language":{"type":"string","x-hsvg-section":"2.7","description":"the default language: of the drawn text, initial content and default words (2.7)"},"data":{"$ref":"#/$defs/data-tables","x-hsvg-section":"2.8"}},"required":["format","kind","id"],"additionalProperties":false,"x-hsvg-idFromFile":"folder","allOf":[{"anyOf":[{"required":["drawing"]},{"required":["layouts"]}],"x-hsvg-code":"E-KEY-REQUIRED","description":"one of drawing, layouts is required (4.2)"}],"$defs":{"about":{"type":"object","properties":{"title":{"type":"string","maxLength":1024},"description":{"type":"string"},"author":{"type":"string"},"credits":{"type":"array","items":{"type":"string"}},"license":{"type":"string","minLength":1},"category":{"type":"string"},"tags":{"type":"array","items":{"type":"string","pattern":"^\\P{Lu}+$"}},"preset":{"enum":["static-banner","animated-ad","interactive-ad","slide-video","interactive-video","data-story","lesson","game","website-mascot","tour"]},"ages":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"integer"}},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"derivedFrom":{"$ref":"#/$defs/derived-from"},"template":{"type":"boolean"},"level":{"enum":["import-ready","library-ready"]},"trust":{"$ref":"#/$defs/trust-record"}},"additionalProperties":false,"x-hsvg-section":"2.5, A9.3","description":"Defined in 2.5, A9.3."},"action":{"type":"object","oneOf":[{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"set":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"to":{"type":["string","number","boolean"],"maxLength":4096}},"required":["set","to"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"if":{"type":["string","number","boolean"],"maxLength":4096},"then":{"$ref":"#/$defs/action-list"},"else":{"$ref":"#/$defs/action-list"}},"required":["if","then"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"emit":{"type":"string","pattern":"^([a-z][a-z0-9]*(-[a-z0-9]+)*\\.)?[a-z][a-zA-Z0-9]*$","maxLength":97},"with":{"type":"object","additionalProperties":{"type":["string","number","boolean"],"maxLength":4096}},"as":{"enum":["event","record","trigger"]},"itemKey":{"type":["string","number","boolean"],"maxLength":4096}},"required":["emit"],"additionalProperties":false,"allOf":[{"if":{"required":["itemKey"]},"then":{"required":["as"],"properties":{"as":{"const":"trigger"}}}}]},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"play":{"type":"string","maxLength":4096},"as":{"enum":["clip","sound"]},"volume":{"type":"number","minimum":0,"maximum":1},"group":{"enum":["sounds","voice"]}},"required":["play"],"additionalProperties":false,"allOf":[{"if":{"not":{"required":["as"],"properties":{"as":{"const":"sound"}}}},"then":{"properties":{"play":{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"volume":false,"group":false}}}]},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"stop":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"keep":{"type":"boolean"}},"required":["stop"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"open":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"required":["open"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"close":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"required":["close"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"call":{"type":"string","minLength":1},"with":{"type":"object","additionalProperties":{"type":["string","number","boolean"],"maxLength":4096}},"to":{"type":"object","additionalProperties":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}}},"required":["call"],"additionalProperties":false}],"x-hsvg-section":"5.15","description":"Defined in 5.15."},"action-list":{"type":"array","items":{"$ref":"#/$defs/action"},"x-hsvg-section":"5.13","description":"Defined in 5.13."},"axes":{"type":"array","items":{"type":"object","required":["axis"],"properties":{"axis":{"enum":["shape","layout","content","language","look","theme"]},"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"select":{"enum":["space","input","host","person"]},"subject":{"type":"string"},"default":{"type":"string"},"sizes":{"type":"object","propertyNames":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"additionalProperties":{"enum":["must","should"]}},"shapes":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/g3-shape-range"}},"tiers":{"type":"array","items":{"type":"object","required":["tier"],"properties":{"tier":{"enum":["short","medium","rich"]},"shape":{"anyOf":[{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},{"$ref":"#/$defs/g3-shape-range"}]}},"additionalProperties":false}},"options":{"anyOf":[{"type":"array","items":{"type":"string","maxLength":48}},{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"},"additionalProperties":{"type":"object","properties":{"direction":{"enum":["ltr","rtl"]}},"additionalProperties":false}}]},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"allOf":[{"if":{"required":["select"],"properties":{"select":{"const":"input"}}},"then":{"required":["value"]},"else":{"not":{"required":["value"]}}},{"if":{"required":["axis"],"properties":{"axis":{"const":"content"}}},"then":{"properties":{"select":{"enum":["space","input"],"x-hsvg-code":"E-RANGE"}}}}]},"x-hsvg-section":"7.1","description":"Defined in 7.1."},"bindings":{"type":"array","items":{"type":"object","required":["target"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"text":{"type":"string"},"case":{"enum":["upper","lower"]},"fit":{"anyOf":[{"$ref":"#/$defs/g3-fit"},{"enum":["contain","cover"]}]},"label":{"type":"string"},"visible":{"type":["string","number","boolean"]},"variant":{"type":["string","number","boolean"]},"color":{"type":["string","number","boolean"]},"role":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"move":{"type":["string","number","boolean"]},"rotate":{"type":["string","number","boolean"]},"scale":{"type":["string","number","boolean"],"maxLength":4096},"opacity":{"type":["string","number","boolean"]},"draw":{"type":["string","number","boolean"]},"motion.morph":{"type":["string","number"],"x-hsvg-owner":"motion"},"as":{"enum":["drawn","picture","icon","marked","fill","stroke","spin","lean","stretch","line","box","wipe","points"]},"axis":{"enum":["x","y","route","both"]},"glide":{"type":"object","required":["durationMs"],"properties":{"durationMs":{"type":"number","minimum":1,"maximum":10000},"easing":{"$ref":"#/$defs/g3-easing"}},"additionalProperties":false},"route":{"type":"string","maxLength":48},"to":{"type":"string","maxLength":48,"x-hsvg-owner":"motion"},"start":{"type":["number","string"]},"area":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"range":{"type":"object","properties":{"x":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"y":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false},"anchor":{"type":"array","minItems":2,"maxItems":2,"items":{"enum":["start","middle","end"]}},"rich-text":{"x-hsvg-owner":"rich-text","x-hsvg-fill":"rich-text:draws:rich-text"},"media":{"x-hsvg-owner":"media","x-hsvg-fill":"media:draws:media"}},"additionalProperties":false,"allOf":[{"oneOf":[{"required":["text"]},{"required":["label"]},{"required":["visible"]},{"required":["variant"]},{"required":["color"]},{"required":["move"]},{"required":["rotate"]},{"required":["scale"]},{"required":["opacity"]},{"required":["draw"]},{"required":["motion.morph"]},{"required":["rich-text"]},{"not":{"propertyNames":{"not":{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$"}}},"description":"a binding an add-on draws (a key that is its owner.name, door 2) or an add-on's channel (\u003cid>.\u003cchannel>, D39)"}]},{"if":{"required":["variant"]},"then":{"properties":{"as":{"enum":["drawn","picture","icon"]}}}},{"if":{"required":["color"]},"then":{"properties":{"as":{"enum":["marked","fill","stroke"]}}}},{"if":{"required":["rotate"]},"then":{"properties":{"as":{"enum":["spin","lean"]}}}},{"if":{"required":["scale"]},"then":{"properties":{"as":{"enum":["stretch","line","box"]}}}},{"if":{"required":["draw"]},"then":{"properties":{"as":{"enum":["line","wipe","points"]}}}},{"if":{"anyOf":[{"required":["text"]},{"required":["label"]},{"required":["visible"]},{"required":["move"]},{"required":["opacity"]},{"required":["motion.morph"]}]},"then":{"not":{"required":["as"]}}},{"if":{"required":["move"]},"then":{"required":["axis"],"properties":{"axis":{"enum":["x","y","route"]}}}},{"if":{"required":["axis"]},"then":{"anyOf":[{"required":["move"]},{"required":["scale"],"not":{"required":["as"],"properties":{"as":{"enum":["line","box"]}}},"properties":{"axis":{"enum":["both","x","y"]}}}]}},{"if":{"required":["role"]},"then":{"required":["color"]}},{"if":{"anyOf":[{"required":["fit"]},{"required":["case"]}]},"then":{"anyOf":[{"required":["text"]},{"required":["rich-text"]}]}},{"if":{"required":["route"]},"then":{"required":["move"],"properties":{"axis":{"const":"route"}}}},{"if":{"required":["draw","as"],"properties":{"as":{"const":"points"}}},"then":{"required":["area"]}},{"if":{"anyOf":[{"required":["area"]},{"required":["range"]}]},"then":{"required":["draw","as"],"properties":{"as":{"const":"points"}}}},{"if":{"required":["anchor"]},"then":{"required":["scale","as"],"properties":{"as":{"const":"box"}}}},{"if":{"required":["to"]},"then":{"required":["motion.morph"]}}],"patternProperties":{"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$":{"type":["object","string","number"],"description":"an add-on's key: an object is a binding the outside add-on owner.name draws (door 2, D31.5; its manifest's draws.binding says what fits); a formula is a built-in add-on's channel \u003cname>.\u003cchannel> (D39; its manifest's paints)"},"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$":{"type":["string","number"],"description":"an outside add-on's channel \u003cowner.name>.\u003cchannel> (D39): a formula inside its manifest's paints.\u003cchannel>.value"}}},"x-hsvg-section":"6.8","description":"Defined in 6.8."},"clips":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","required":["durationMs","tracks"],"properties":{"durationMs":{"type":"number","minimum":1,"maximum":3600000},"loop":{"anyOf":[{"type":"boolean"},{"type":"integer","minimum":1,"maximum":1000000}]},"loopMode":{"enum":["repeat","ping-pong","hold"]},"speed":{"type":["string","number"],"minimum":0.01,"maximum":100},"lane":{"type":"string","minLength":1,"maxLength":48},"reducedMotion":{"enum":["finish","rest","keep"]},"tracks":{"type":"array","minItems":1,"maxItems":1024,"items":{"type":"object","required":["target","channel","keys"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"channel":{"type":"string","allOf":[{"if":{"enum":["motion.morph"]},"then":{"x-hsvg-owner":"motion"}}],"anyOf":[{"enum":["move","rotate","scale","opacity","color","draw","variant","motion.morph"]},{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$","description":"an add-on's channel \u003cid>.\u003cchannel> (D39): its manifest's paints"}]},"keys":{"type":"array","minItems":1,"maxItems":4096,"items":{"type":"array","minItems":2,"maxItems":3,"prefixItems":[{"type":"number","minimum":0},{"type":["string","number","boolean"]},{"$ref":"#/$defs/g3-easing"}]},"x-hsvg-limit":"trackKeys"},"stagger":{"type":"object","required":["targets","eachMs"],"properties":{"targets":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"eachMs":{"type":"number","minimum":0,"maximum":10000}},"additionalProperties":false},"route":{"type":"string","maxLength":48},"to":{"type":"string","maxLength":48,"x-hsvg-owner":"motion"},"start":{"type":["number","string"]},"as":{"enum":["spin","lean","stretch","line","fill","stroke","wipe"]},"axis":{"enum":["x","y","route","both"]}},"additionalProperties":false,"allOf":[{"if":{"properties":{"channel":{"const":"move"}}},"then":{"required":["axis"],"properties":{"axis":{"enum":["x","y","route"]},"as":false}}},{"if":{"properties":{"channel":{"const":"rotate"}}},"then":{"properties":{"as":{"enum":["spin","lean"]},"axis":false}}},{"if":{"properties":{"channel":{"const":"scale"}}},"then":{"properties":{"as":{"enum":["stretch","line"]},"axis":{"enum":["both","x","y"]}}}},{"if":{"properties":{"channel":{"const":"color"}}},"then":{"required":["as"],"properties":{"as":{"enum":["fill","stroke"]},"axis":false}}},{"if":{"properties":{"channel":{"const":"draw"}}},"then":{"properties":{"as":{"enum":["line","wipe"]},"axis":false}}},{"if":{"properties":{"channel":{"enum":["opacity","variant","motion.morph"]}}},"then":{"properties":{"as":false,"axis":false}}},{"if":{"properties":{"channel":{"pattern":"\\."}}},"then":{"properties":{"as":false,"axis":false}}}]},"x-hsvg-limit":"clipTracks"},"markers":{"type":"array","maxItems":256,"items":{"type":"object","required":["id","atMs","event"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"atMs":{"type":"number","minimum":0},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"additionalProperties":false},"x-hsvg-limit":"markers"}},"additionalProperties":false},"x-hsvg-section":"6.7","description":"Defined in 6.7."},"clock":{"type":"object","properties":{"speed":{"type":["string","number"],"maxLength":4096,"if":{"type":"number"},"then":{"minimum":0.01,"maximum":100,"x-hsvg-code":"E-CLOCK-SPEED"}},"paused":{"type":["string","boolean"],"maxLength":4096},"source":{"enum":["scroll"]},"spanMs":{"type":"integer","minimum":1,"maximum":3600000}},"required":[],"additionalProperties":false,"x-hsvg-section":"3.10","description":"Defined in 3.10."},"column-type":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"}},"required":["type","minimum","maximum"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"}},"required":["type"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"word":{"type":"boolean"},"text":{"type":"boolean"}},"required":["type","maxLength"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"}},"required":["type","items","maxItems"],"additionalProperties":false},{"$ref":"#/$defs/object-type"}],"x-hsvg-section":"2.8","description":"Defined in 2.8."},"controls":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"oneOf":[{"type":"object","properties":{"kind":{"const":"button"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"toggle"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target","value"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"choice"},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"options":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","properties":{"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"value":{"type":["string","number","boolean"],"maxLength":4096},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"label":{"type":"string"},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}}},"required":["target","value"],"additionalProperties":false}}},"required":["kind","options"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"slider"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"axis":{"enum":["x","y"]},"range":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"positions":{"type":["integer","string"],"minimum":2,"maximum":1000,"maxLength":4096},"valueText":{"type":"string"},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"dial"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"range":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"positions":{"type":["integer","string"],"minimum":2,"maximum":1000,"maxLength":4096},"valueText":{"type":"string"},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"drag"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"drops":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"accept":{"type":["string","number","boolean"],"maxLength":4096},"missEvent":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"picked":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"snap":{"type":"boolean"}},"required":["kind","target"],"additionalProperties":false},{"type":"object","description":"an add-on's control kind \u003cid>.\u003cname> (D39): the add-on's manifest declares it under controls","properties":{"kind":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$","not":{"enum":["button","toggle","choice","slider","dial","drag"]}},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false}]},"x-hsvg-section":"5.11","description":"Defined in 5.11."},"data-tables":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"type":"object","properties":{"resource":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"key":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"columns":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"$ref":"#/$defs/column-type"}},"maxRows":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"dataTableRows"}},"required":["key","maxRows"],"additionalProperties":false},"x-hsvg-section":"2.8","description":"Defined in 2.8."},"derived-from":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"required":["id","version","digest"],"additionalProperties":false,"x-hsvg-section":"4.10, 4.4","description":"Defined in 4.10, 4.4."},"g3-easing":{"anyOf":[{"type":"string","pattern":"^(linear|ease|ease-in|ease-out|ease-in-out|hold|theme|cubic-bezier\\(\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*\\))$"},{"type":"array","minItems":4,"maxItems":4,"prefixItems":[{"type":"number","minimum":0,"maximum":1},{"type":"number","minimum":-4,"maximum":4},{"type":"number","minimum":0,"maximum":1},{"type":"number","minimum":-4,"maximum":4}]}],"x-hsvg-section":"6.7","description":"Defined in 6.7."},"g3-fit":{"type":"object","properties":{"box":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"fontPx":{"type":"number","minimum":1,"maximum":1000},"minFontPx":{"type":"number","minimum":1,"maximum":1000},"maxLines":{"type":"integer","minimum":1,"maximum":32},"wrap":{"enum":["words","none"]},"lineHeight":{"type":"number","minimum":0.5,"maximum":4},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","column","crop","minimum-share","mark-only","simplify","remove"]}}},"if":{"type":"object","required":["box"]},"then":{"required":["minFontPx"]},"additionalProperties":false,"required":["box","minFontPx"],"x-hsvg-section":"7.6","description":"Defined in 7.6."},"g3-layout-plan":{"type":"object","required":["place","kind"],"properties":{"place":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"kind":{"enum":["free","row","column","grid"]},"gap":{"type":["number","string"]},"padding":{"type":["number","string"]},"scale":{"type":"object","required":["reference","minimum","maximum"],"properties":{"reference":{"type":"number","exclusiveMinimum":0},"minimum":{"type":"number"},"maximum":{"type":"number"}},"additionalProperties":false},"columns":{"type":"integer","minimum":1},"children":{"type":"array","items":{"$ref":"#/$defs/g3-plan-child"}},"repeat":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"}},"additionalProperties":false,"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-plan-child":{"type":"object","required":["node"],"properties":{"size":{"type":"number"},"share":{"type":"object","required":["id","minimum","initial","maximum"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"minimum":{"type":"number"},"initial":{"type":"number"},"maximum":{"type":"number"},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}}},"additionalProperties":false},"weight":{"type":"number","exclusiveMinimum":0},"box":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number","minimum":0,"maximum":1}},"node":{"$ref":"#/$defs/g3-plan-node"},"label":{"type":"string"}},"additionalProperties":false,"allOf":[{"not":{"required":["size","share"]}},{"not":{"required":["size","weight"]}},{"not":{"required":["size","box"]}},{"not":{"required":["share","weight"]}},{"not":{"required":["share","box"]}},{"not":{"required":["weight","box"]}}],"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-plan-node":{"oneOf":[{"type":"object","required":["item"],"properties":{"item":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},"fit":{"enum":["contain","cover","stretch"]},"align":{"anyOf":[{"enum":["start","middle","end"]},{"type":"array","minItems":2,"maxItems":2,"items":{"enum":["start","middle","end"]}}]},"focal":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}},"maxSize":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"crop":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}},"label":{"type":"string"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"enum":["free","row","column","grid"]},"gap":{"type":["number","string"]},"padding":{"type":["number","string"]},"columns":{"type":"integer","minimum":1},"children":{"type":"array","items":{"$ref":"#/$defs/g3-plan-child"}},"repeat":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"}},"additionalProperties":false}],"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-shape-range":{"type":"object","properties":{"minAspect":{"type":"number"},"maxAspect":{"type":"number"},"minWidth":{"type":"number"},"maxWidth":{"type":"number"},"minHeight":{"type":"number"},"maxHeight":{"type":"number"},"minPixels":{"type":"number"},"maxPixels":{"type":"number"},"direction":{"enum":["ltr","rtl"]}},"additionalProperties":false,"x-hsvg-section":"7.2","description":"Defined in 7.2."},"grants":{"type":"object","properties":{"storage":{"type":"array","items":{"enum":["session","saved","site"]}},"network":{"type":"array"},"ai":{"type":"object","additionalProperties":{"enum":["none","ask","guided","open"]}},"fillers":{"type":"array","items":{"type":"string"}},"signals":{"type":"array","items":{"type":"string"}},"pageActions":{"type":"array","items":{"type":"string","pattern":"^[^:\\s]+:[^:\\s]+$"}},"hooks":{"type":"array","items":{"type":"string"}},"widgets":{"type":"object","additionalProperties":{"type":"object","properties":{"set":{"type":"array","items":{"type":"string"}},"emit":{"type":"array","items":{"type":"string"}},"read":{"type":"array","items":{"type":"string"}},"listen":{"type":"array","items":{"type":"string"}}},"additionalProperties":false}},"openUrl":{"type":"boolean"},"optional":{"type":"array","items":{"enum":["storage","network","ai","fillers","signals","pageActions","hooks","widgets","openUrl"]}}},"additionalProperties":false,"x-hsvg-section":"10.5","description":"Defined in 10.5."},"inputs":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$","x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"type":"object","required":["kind"],"properties":{"kind":{"enum":["content","knob","trigger"]},"type":{"enum":["number","boolean","string","array","object"]},"minimum":{"type":"number"},"maximum":{"type":"number"},"step":{"type":"number","exclusiveMinimum":0},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":["boolean","array"]},"additionalProperties":{"const":false},"initial":{},"lifetime":{"enum":["run","session","saved"]},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"contentType":{"anyOf":[{"enum":["text","number","flag","choice","picture","icon","hook","color","time","point","rows","row","line","url","freeText","richText"]},{"type":"string","maxLength":97,"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-zA-Z0-9]*$","description":"an outside add-on's content type, \u003cowner.name>.\u003ctype> (door 2): its manifest's contentTypes declares it"}]},"tier":{"enum":["short","medium","rich"]},"table":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"payload":{"$ref":"#/$defs/object-type"},"styles":{"type":"array","minItems":1,"maxItems":16,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"x-hsvg-limit":"fieldStyles"}},"additionalProperties":false,"oneOf":[{"required":["kind","type"],"properties":{"kind":{"const":"content"},"step":false,"lifetime":false,"payload":false},"allOf":[{"if":{"properties":{"type":{"const":"number"}},"required":["type"]},"then":{"required":["minimum","maximum"],"properties":{"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"number"}}}},{"if":{"properties":{"type":{"const":"boolean"}},"required":["type"]},"then":{"required":[],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"boolean"}}}},{"if":{"properties":{"type":{"const":"string"}},"required":["type"]},"then":{"required":["maxLength"],"properties":{"minimum":false,"maximum":false,"step":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":["string","object"]}}}},{"if":{"properties":{"type":{"const":"array"}},"required":["type"]},"then":{"required":["items","maxItems"],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"array"}}}},{"if":{"properties":{"type":{"const":"object"}},"required":["type"]},"then":{"required":["properties","required","additionalProperties"],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"required":{"type":"array","items":{"type":"string"}},"initial":{"type":"object"}}}},{"if":{"properties":{"contentType":{"const":"text"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"number"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"number","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"flag"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"boolean","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"choice"}},"required":["contentType"]},"then":{"required":["type","enum"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"picture"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"icon"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"hook"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"color"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"time"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"number","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"point"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"array","x-hsvg-code":"E-TYPE"},"initial":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}}}}},{"if":{"properties":{"contentType":{"const":"rows"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"array","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"line"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"url"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"freeText"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"},"maxLength":{"minimum":1,"maximum":500,"x-hsvg-codes":{"maximum":"E-TYPE"}}}}}]},{"required":["kind","type"],"properties":{"kind":{"const":"knob"},"type":{"enum":["number","boolean","string"]},"contentType":false,"tier":false,"table":false,"payload":false,"required":false},"allOf":[{"if":{"properties":{"type":{"const":"number"}},"required":["type"]},"then":{"required":["minimum","maximum"],"properties":{"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"number"}}}},{"if":{"properties":{"type":{"const":"boolean"}},"required":["type"]},"then":{"required":[],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"boolean"}}}},{"if":{"properties":{"type":{"const":"string"}},"required":["type"]},"then":{"required":["maxLength","enum"],"properties":{"minimum":false,"maximum":false,"step":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"string"}}}}]},{"required":["kind"],"properties":{"kind":{"const":"trigger"},"type":false,"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"required":false,"additionalProperties":false,"initial":false,"lifetime":false,"contentType":false,"tier":false,"table":false,"editableBy":{"not":{},"x-hsvg-code":"E-TYPE"}}}]},"x-hsvg-section":"5.3","description":"Defined in 5.3."},"layouts":{"type":"array","maxItems":12,"items":{"type":"object","required":["id"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"size":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"shape":{"anyOf":[{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},{"$ref":"#/$defs/g3-shape-range"}]},"drawing":{"type":"string","minLength":1},"layoutPlan":{"$ref":"#/$defs/g3-layout-plan"},"resize":{"$ref":"#/$defs/resize"},"fit":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/g3-fit"}},"label":{"type":"string"}},"additionalProperties":false,"allOf":[{"not":{"required":["size","shape"]},"x-hsvg-code":"E-KEY-CONFLICT"},{"anyOf":[{"required":["size"]},{"required":["shape"]}],"x-hsvg-code":"E-KEY-REQUIRED"},{"anyOf":[{"required":["drawing"]},{"required":["layoutPlan"]}],"x-hsvg-code":"E-KEY-REQUIRED"}]},"x-hsvg-limit":"layoutsPerBlock","x-hsvg-section":"7.4","description":"Defined in 7.4."},"machine-node":{"type":"object","properties":{"initial":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"states":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/machine-node"}},"on":{"type":"object","additionalProperties":{"type":"array","items":{"$ref":"#/$defs/machine-transition"}}},"after":{"type":"array","items":{"$ref":"#/$defs/machine-timer"}},"entry":{"$ref":"#/$defs/action-list"},"exit":{"$ref":"#/$defs/action-list"}},"additionalProperties":false,"if":{"type":"object","required":["states"]},"then":{"required":["initial"],"x-hsvg-codes":{"required":"E-MACHINE-INITIAL"}},"else":{"not":{"required":["initial"]},"x-hsvg-code":"E-MACHINE-INITIAL"},"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machine-timer":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"delayMs":{"type":["string","number"],"maxLength":4096,"if":{"type":"number"},"then":{"minimum":1,"maximum":3600000}},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"actions":{"$ref":"#/$defs/action-list"}},"required":["delayMs"],"additionalProperties":false,"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machine-transition":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"actions":{"$ref":"#/$defs/action-list"}},"required":["id"],"additionalProperties":false,"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machines":{"type":"array","items":{"type":"object","required":["id"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"initial":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"states":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/machine-node"}},"on":{"type":"object","additionalProperties":{"type":"array","items":{"$ref":"#/$defs/machine-transition"}}},"after":{"type":"array","items":{"$ref":"#/$defs/machine-timer"}},"entry":{"$ref":"#/$defs/action-list"},"exit":{"$ref":"#/$defs/action-list"}},"additionalProperties":false},"x-hsvg-section":"5.14","description":"Defined in 5.14."},"mouth":{"type":"object","required":["target"],"properties":{"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"leadMs":{"type":"number","minimum":0,"maximum":1000},"blendMs":{"type":"number","minimum":0,"maximum":1000},"cues":{"type":"object","required":["A","B","C","D","E","F","G","H","X"],"properties":{"A":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"B":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"C":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"D":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"E":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"F":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"G":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"H":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"X":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"additionalProperties":false}},"additionalProperties":false,"x-hsvg-section":"6.11","description":"Defined in 6.11."},"object-type":{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false}},"required":["type","properties","required","additionalProperties"],"additionalProperties":false,"x-hsvg-section":"5.1.1","description":"Defined in 5.1.1."},"outputs":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","minimum","maximum","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","maxLength","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","items","maxItems","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","properties","required","additionalProperties","kind","value"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"event"},"payload":{"$ref":"#/$defs/object-type"}},"required":["kind"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"record"},"maxRows":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"dataTableRows"},"row":{"allOf":[{"$ref":"#/$defs/object-type"},{"properties":{"properties":{"propertyNames":{"not":{"enum":["atMs","seat","filler"]},"x-hsvg-code":"E-NAME-RESERVED"}}}}]}},"required":["kind","maxRows","row"],"additionalProperties":false}]},"x-hsvg-section":"5.4, 5.12, 5.16","description":"Defined in 5.4, 5.12, 5.16."},"parts":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","properties":{"derivedFrom":{"$ref":"#/$defs/derived-from"}},"required":["derivedFrom"],"additionalProperties":false},"x-hsvg-section":"4.4","description":"Defined in 4.4."},"places":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","properties":{"kind":{"enum":["slot","fit","repeat","keep","route","part"]}},"required":["kind"],"additionalProperties":false},"x-hsvg-section":"4.3","description":"Defined in 4.3."},"promote":{"type":"array","items":{"type":"object","properties":{"from":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*/[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"as":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"initial":{}},"required":["from"],"additionalProperties":false},"x-hsvg-section":"4.7","description":"Defined in 4.7."},"reactions":{"type":"object","additionalProperties":{"type":"array","items":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"actions":{"$ref":"#/$defs/action-list"}},"required":["actions"],"additionalProperties":false}},"x-hsvg-section":"5.13","description":"Defined in 5.13."},"resize":{"oneOf":[{"type":"string","enum":["fixed-aspect","fixed","stretch-x","stretch-y","nine-slice","hug","fill","cover","tile"]},{"oneOf":[{"type":"object","required":["kind"],"properties":{"kind":{"const":"fixed-aspect"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"fixed"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"enum":["stretch-x","stretch-y"]},"ends":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"nine-slice"},"insets":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"hug"},"padding":{"type":["string","number"]}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"fill"},"align":{"enum":["start","middle","end"]}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"cover"},"safe":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}},"focal":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"tile"},"tile":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false}]}],"x-hsvg-section":"7.4","description":"Defined in 7.4."},"resources":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"oneOf":[{"type":"object","properties":{"kind":{"const":"image"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"width":{"type":"number"},"height":{"type":"number"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"font"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"family":{"type":"string"},"weight":{"oneOf":[{"type":"number"},{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}]},"style":{"enum":["normal","italic"]}},"required":["kind","file","digest","family"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"sound"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"durationMs":{"type":"number"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"icon-set"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"data"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"words"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"language":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"}},"required":["kind","file","digest","language"],"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"video"}},"description":"a video resource (2.6; D31: core, as the video box (`data-hsvg-fit=\"video\"`) describes the drawing); the media checks read its keys"},{"type":"object","required":["kind"],"properties":{"kind":{"const":"captions"}},"description":"a captions resource (2.6; D31: core, as the video box (`data-hsvg-fit=\"video\"`) describes the drawing); the media checks read its keys"}]},"x-hsvg-section":"2.6","description":"Defined in 2.6."},"rules":{"type":"array","items":{"type":"object","required":["id","kind"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"kind":{"enum":["inside","clear","fits","intrinsic","relation","reading-order","limit","keep","protected","fonts","colors","readable","contrast","keyboard","hit-target","reduced-motion","focus","captions","timing","answers-spread","feedback","scoring","on-route","solvable","interlock","prompt-limit","pause-offscreen","dismissible","budget","no-copy","judgement"],"x-hsvg-code":"E-RULE"},"subject":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]},"strength":{"enum":["must","should","give-way"],"x-hsvg-code":"E-RULE"},"proof":{"type":["string","array"],"if":{"type":"string"},"then":{"enum":["files","playing","review"],"x-hsvg-code":"E-RULE"},"else":{"minItems":1,"items":{"enum":["files","playing","review"],"x-hsvg-code":"E-RULE"}}},"when":{"type":["string","number","boolean"]},"layouts":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"waivableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"weight":{"type":"number","minimum":0,"maximum":10},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","column","crop","minimum-share","mark-only","simplify","remove"],"x-hsvg-code":"E-RULE"}},"priority":{"type":"number","minimum":0,"maximum":1},"floor":{"type":"object","minProperties":1,"properties":{"minTextPx":{"type":"number"},"minShare":{"type":"number"},"keep":{"const":true}},"additionalProperties":false},"reviewBy":{"const":"person"}},"allOf":[{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"inside"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["column","crop","minimum-share","shrink"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"of":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}},"additionalProperties":false,"required":["of"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"clear"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{},"of":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"fits"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","remove"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"intrinsic"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"relation"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["column","crop","minimum-share","shrink"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"is":{"enum":["beside","overlay"]},"to":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]}},"additionalProperties":false,"required":["is","to"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"reading-order"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{},"order":{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}},"additionalProperties":false,"required":["order"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"limit"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","remove"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"minimum":{"type":["number","string"]},"maximum":{"type":["number","string"]},"minLength":{"type":["number","string"]},"maxLength":{"anyOf":[{"type":["number","string"]},{"type":"object","propertyNames":{"type":"string","pattern":"^(default|[a-z]{2,3}(-[a-z0-9]{2,8})*)$"},"additionalProperties":{"type":["number","string"]}}]},"maxLines":{"type":["number","string"]},"case":{"enum":["upper","lower","title"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"keep"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["shrink","mark-only","simplify"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"minSize":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"protected"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"fonts"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"families":{"type":"array","items":{"type":"string"}}},"additionalProperties":false,"required":["families"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"colors"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"roles":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"array","items":{"type":"string","pattern":"^#[0-9a-fA-F]{6}$"}}},"exhaustive":{"type":["boolean","string"]}},"additionalProperties":false,"required":["roles"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"readable"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minTextPx":{"type":["number","string"]},"byRole":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":["number","string"]}}},"additionalProperties":false,"required":["minTextPx"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"contrast"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"ratio":{"type":["number","string"]},"largeRatio":{"type":["number","string"]},"against":{"type":"string"}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"keyboard"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"hit-target"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minPx":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"reduced-motion"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"focus"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"captions"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"timing"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minMs":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"answers-spread"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"positions":{"type":["number","string"]},"column":{"type":"string"}},"additionalProperties":false,"required":["positions"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"feedback"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"answer":{"type":"string"},"shows":{"type":"string"},"withinMs":{"type":["number","string"]},"minShowMs":{"type":["number","string"]}},"additionalProperties":false,"required":["answer","shows","withinMs","minShowMs"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"scoring"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minimum":{"type":["number","string"]},"maximum":{"type":["number","string"]},"once":{"type":["boolean","string"]},"per":{"type":"string"}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"on-route"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"route":{"type":"string"},"tolerance":{"type":["number","string"]}},"additionalProperties":false,"required":["route"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"solvable"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"goal":{"type":"string"},"searchBudget":{"type":["integer","string"],"minimum":1,"maximum":1000000}},"additionalProperties":false,"required":["goal"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"interlock"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"states":{"type":"array","minItems":2,"uniqueItems":true,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}}},"additionalProperties":false,"required":["states"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"prompt-limit"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"count":{"type":["number","string"]},"windowMs":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"pause-offscreen"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"dismissible"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"budget"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"measure":{"enum":["archiveBytes","unpackedBytes","files","fontBytes","soundBytes","videoBytes","lengthMs","tableRows","repeatItems","pathsRewritten","suspendChars"],"x-hsvg-code":"E-RULE"},"maximum":{"type":["number","string"]},"on":{"type":"string"}},"additionalProperties":false,"required":["measure","maximum"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"no-copy"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minBytes":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"judgement"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"ask":{"type":"string","minLength":1}},"additionalProperties":false,"required":["ask"]}},{"if":{"type":"object","required":["strength"],"properties":{"strength":{"const":"give-way"}}},"then":{"required":["steps","floor"]},"else":{"not":{"anyOf":[{"required":["steps"]},{"required":["priority"]},{"required":["floor"]}]}}},{"if":{"required":["strength"],"properties":{"strength":{"const":"give-way"}}},"then":{"properties":{"kind":{"enum":["inside","clear","fits","intrinsic","relation","reading-order","limit","keep"],"x-hsvg-code":"E-RULE"}}}}]},"x-hsvg-section":"8.1","description":"Defined in 8.1."},"trust-record":{"type":"object","properties":{"provenance":{"type":"object","properties":{"madeWith":{"type":"array","items":{"type":"string"}},"madeBy":{"type":"array","items":{"type":"string","pattern":"^(person|agent):.+$"}},"sources":{"type":"array","items":{"type":"string"}},"inferred":{"type":"array","items":{"type":"string"}},"substitutions":{"type":"array","items":{"type":"object","properties":{"resource":{"type":"string"},"with":{"type":"string"},"reason":{"type":"string"}}}},"upgradedFrom":{"type":"object"},"notes":{"type":"string","maxLength":4000}},"additionalProperties":false},"review":{"type":"array","items":{"type":"object","properties":{"status":{"enum":["draft","candidate","accepted","blocked"]},"by":{"type":"string","pattern":"^(person|agent):.+$"},"date":{"type":"string","pattern":"^[0-9]{4}-[0-9]{2}-[0-9]{2}([T ].*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"note":{"type":"string","maxLength":2000},"of":{"type":"string"},"signature":{"type":"object","properties":{"key":{"type":"string"},"alg":{"const":"ed25519"},"value":{"type":"string"}},"required":["key","alg","value"],"additionalProperties":false}},"required":["status","by","date","digest"],"additionalProperties":false,"allOf":[{"if":{"properties":{"status":{"const":"blocked"}},"required":["status"]},"then":{"required":["note"]}},{"if":{"properties":{"status":{"const":"accepted"}},"required":["status"]},"then":{"properties":{"by":{"not":{"pattern":"^agent:"},"x-hsvg-code":"E-TRUST-REVIEW"}}}}]}},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"pins":{"type":"object","propertyNames":{"type":"string","pattern":"^([a-z][a-z0-9]*(-[a-z0-9]+)*\\.)?[a-z][a-z0-9]*(-[a-z0-9]+)*@.+$"},"additionalProperties":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"signature":{"type":"object","properties":{"by":{"type":"string"},"key":{"type":"string"},"alg":{"const":"ed25519"},"over":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"value":{"type":"string"}},"required":["by","key","alg","over","value"],"additionalProperties":false}},"additionalProperties":false,"x-hsvg-section":"A9.3","description":"Defined in A9.3."},"uses":{"type":"array","items":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"use":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"into":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"with":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"additionalProperties":{"anyOf":[{"type":["string","number","boolean"],"maxLength":4096},{"type":"object","description":"a tier object or a language object, for a text content field (5.3.1)"},{"type":"array","items":{"type":"object"},"maxItems":1024,"x-hsvg-limit":"dataTableRows","description":"literal rows, for a rows content field (5.6.1)"}]}},"items":{"anyOf":[{"type":["string","number","boolean"],"maxLength":4096,"description":"a repeat formula (4.5)"},{"type":"array","maxItems":64,"items":{"type":"string","maxLength":48},"x-hsvg-limit":"formEntries","description":"a declared widget's input names (A6.1)"}]},"key":{"type":["string","number","boolean"],"maxLength":4096},"clock":{"$ref":"#/$defs/clock"},"grants":{"$ref":"#/$defs/grants"},"layout":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"locks":{"type":"array","items":{"type":"string","maxLength":48}},"choices":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"pick":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"}},"required":["id"],"allOf":[{"anyOf":[{"required":["use"]},{"required":["declared"]},{"required":["custom"]}],"x-hsvg-code":"E-KEY-REQUIRED"}],"if":{"anyOf":[{"required":["declared"]},{"required":["custom"]}]},"else":{"propertyNames":{"enum":["id","use","into","with","items","key","clock","grants","layout","locks","choices","pick"],"x-hsvg-code":"E-KEY-UNKNOWN"}}},"x-hsvg-section":"4.3","description":"Defined in 4.3."},"value-type":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"}},"required":["type","minimum","maximum"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"}},"required":["type"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}}},"required":["type","maxLength"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"}},"required":["type","items","maxItems"],"additionalProperties":false},{"$ref":"#/$defs/object-type"}],"x-hsvg-section":"5.1.1","description":"Defined in 5.1.1."},"values":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"},"initial":{"type":"number"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","minimum","maximum","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"},"initial":{"type":"boolean"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"initial":{"type":"string"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","maxLength","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"initial":{"type":"array"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","items","maxItems","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false},"initial":{"type":"object"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","properties","required","additionalProperties","initial"],"additionalProperties":false}]},"x-hsvg-section":"5.1","description":"Defined in 5.1."},"waivers":{"type":"array","items":{"type":"object","required":["rule","by"],"properties":{"rule":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*/[a-z][a-z0-9]*(-[a-z0-9]+)*$"},"subject":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},"size":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"language":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"},"theme":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"reason":{"type":"string","minLength":1,"x-hsvg-codes":{"minLength":"E-WAIVER-REASON"}},"by":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"until":{"type":"string","pattern":"^[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9A-Za-z.-]+)?$"}},"additionalProperties":false,"allOf":[{"required":["reason"],"x-hsvg-code":"E-WAIVER-REASON"}]},"x-hsvg-section":"8.5","description":"Defined in 8.5."}}},"shell":{"$schema":"https://json-schema.org/draft/2020-12/schema","$id":"urn:hsvg:2.0:schema:core:shell","title":"HyperSVG 2.0 shell document","description":"The screen around scenes: a drawing with slots for stages and widgets.","$comment":"Generated by docs/spec-2.0-work/tools/schema/make-schemas.mjs from the spec/2.0 machine files. Do not edit.","type":"object","properties":{"format":{"type":"string","const":"hsvg/2.0","x-hsvg-code":"E-HEADER","x-hsvg-section":"2.2"},"kind":{"type":"string","const":"shell","x-hsvg-code":"E-HEADER","x-hsvg-section":"2.2, 2.3"},"id":{"type":"string","x-hsvg-section":"2.2, 2.9"},"$schema":{"type":"string","x-hsvg-section":"2.2"},"about":{"$ref":"#/$defs/about","x-hsvg-section":"2.5, A9.3"},"drawing":{"type":"string","x-hsvg-section":"4.2, 2"},"layouts":{"$ref":"#/$defs/layouts","x-hsvg-section":"7.4"},"inputs":{"$ref":"#/$defs/inputs","x-hsvg-section":"5.3"},"rules":{"$ref":"#/$defs/rules","x-hsvg-section":"8.1"},"waivers":{"$ref":"#/$defs/waivers","x-hsvg-section":"8.5"},"outputs":{"$ref":"#/$defs/outputs","x-hsvg-section":"5.4, 5.12, 5.16"},"values":{"$ref":"#/$defs/values","x-hsvg-section":"5.1"},"computed":{"type":"object","additionalProperties":{"type":["string","number","boolean"]},"x-hsvg-section":"5.2"},"on":{"$ref":"#/$defs/reactions","x-hsvg-section":"5.13"},"entry":{"$ref":"#/$defs/action-list","x-hsvg-section":"5.13"},"exit":{"$ref":"#/$defs/action-list","x-hsvg-section":"5.13"},"machines":{"$ref":"#/$defs/machines","x-hsvg-section":"5.14"},"clips":{"$ref":"#/$defs/clips","x-hsvg-section":"6.7"},"bindings":{"$ref":"#/$defs/bindings","x-hsvg-section":"6.8"},"mouth":{"$ref":"#/$defs/mouth","x-hsvg-section":"6.11"},"controls":{"$ref":"#/$defs/controls","x-hsvg-section":"5.11"},"uses":{"$ref":"#/$defs/uses","x-hsvg-section":"4.3"},"slots":{"$ref":"#/$defs/slots","x-hsvg-section":"10.1, A6.1","description":"at least one stage slot (10.1)"},"music":{"$ref":"#/$defs/music","x-hsvg-section":"6.10","description":"the shell music {sound, fadeMs, gain} (6.10)"},"seal":{"type":"string","x-hsvg-section":"4.6"},"promote":{"$ref":"#/$defs/promote","x-hsvg-section":"4.7"},"needs":{"type":"array","x-hsvg-section":"10.11"},"addons":{"type":"object","x-hsvg-section":"12","description":"the settings of capabilities, by name: a built-in's under its bare name (physics), checked against the addons schema of its manifest (spec/2.0/capabilities/\u003cname>.json); an outside add-on's under its id (owner.name), checked against the keys its manifest declares (chapter 12)","properties":{"widgets":{"x-hsvg-owner":"widgets","x-hsvg-fill":"widgets:addons:widgets"},"page":{"x-hsvg-owner":"page","x-hsvg-fill":"page:addons:page"},"seats":{"x-hsvg-owner":"seats","x-hsvg-fill":"seats:addons:seats"},"ai":{"x-hsvg-owner":"ai","x-hsvg-fill":"ai:addons:ai"},"rich-text":{"x-hsvg-owner":"rich-text","x-hsvg-fill":"rich-text:addons:rich-text"},"lines":{"x-hsvg-owner":"lines","x-hsvg-fill":"lines:addons:lines"},"physics":{"x-hsvg-owner":"physics","x-hsvg-fill":"physics:addons:physics"},"synth":{"x-hsvg-owner":"synth","x-hsvg-fill":"synth:addons:synth"},"effects":{"x-hsvg-owner":"effects","x-hsvg-fill":"effects:addons:effects"},"live-data":{"x-hsvg-owner":"live-data","x-hsvg-fill":"live-data:addons:live-data"},"snapshot":{"x-hsvg-owner":"snapshot","x-hsvg-fill":"snapshot:addons:snapshot"}}},"resources":{"$ref":"#/$defs/resources","x-hsvg-section":"2.6"},"language":{"type":"string","x-hsvg-section":"2.7","description":"the default language: of the drawn text, initial content and default words (2.7)"},"data":{"$ref":"#/$defs/data-tables","x-hsvg-section":"2.8"}},"required":["format","kind","id","slots"],"additionalProperties":false,"x-hsvg-idFromFile":"flat-file","allOf":[{"anyOf":[{"required":["drawing"]},{"required":["layouts"]}],"x-hsvg-code":"E-KEY-REQUIRED","description":"one of drawing, layouts is required (4.2)"}],"$defs":{"about":{"type":"object","properties":{"title":{"type":"string","maxLength":1024},"description":{"type":"string"},"author":{"type":"string"},"credits":{"type":"array","items":{"type":"string"}},"license":{"type":"string","minLength":1},"category":{"type":"string"},"tags":{"type":"array","items":{"type":"string","pattern":"^\\P{Lu}+$"}},"preset":{"enum":["static-banner","animated-ad","interactive-ad","slide-video","interactive-video","data-story","lesson","game","website-mascot","tour"]},"ages":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"integer"}},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"derivedFrom":{"$ref":"#/$defs/derived-from"},"template":{"type":"boolean"},"level":{"enum":["import-ready","library-ready"]},"trust":{"$ref":"#/$defs/trust-record"}},"additionalProperties":false,"x-hsvg-section":"2.5, A9.3","description":"Defined in 2.5, A9.3."},"action":{"type":"object","oneOf":[{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"set":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"to":{"type":["string","number","boolean"],"maxLength":4096}},"required":["set","to"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"if":{"type":["string","number","boolean"],"maxLength":4096},"then":{"$ref":"#/$defs/action-list"},"else":{"$ref":"#/$defs/action-list"}},"required":["if","then"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"emit":{"type":"string","pattern":"^([a-z][a-z0-9]*(-[a-z0-9]+)*\\.)?[a-z][a-zA-Z0-9]*$","maxLength":97},"with":{"type":"object","additionalProperties":{"type":["string","number","boolean"],"maxLength":4096}},"as":{"enum":["event","record","trigger"]},"itemKey":{"type":["string","number","boolean"],"maxLength":4096}},"required":["emit"],"additionalProperties":false,"allOf":[{"if":{"required":["itemKey"]},"then":{"required":["as"],"properties":{"as":{"const":"trigger"}}}}]},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"play":{"type":"string","maxLength":4096},"as":{"enum":["clip","sound"]},"volume":{"type":"number","minimum":0,"maximum":1},"group":{"enum":["sounds","voice"]}},"required":["play"],"additionalProperties":false,"allOf":[{"if":{"not":{"required":["as"],"properties":{"as":{"const":"sound"}}}},"then":{"properties":{"play":{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"volume":false,"group":false}}}]},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"stop":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"keep":{"type":"boolean"}},"required":["stop"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"open":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"required":["open"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"close":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"required":["close"],"additionalProperties":false},{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"call":{"type":"string","minLength":1},"with":{"type":"object","additionalProperties":{"type":["string","number","boolean"],"maxLength":4096}},"to":{"type":"object","additionalProperties":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}}},"required":["call"],"additionalProperties":false}],"x-hsvg-section":"5.15","description":"Defined in 5.15."},"action-list":{"type":"array","items":{"$ref":"#/$defs/action"},"x-hsvg-section":"5.13","description":"Defined in 5.13."},"bindings":{"type":"array","items":{"type":"object","required":["target"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"text":{"type":"string"},"case":{"enum":["upper","lower"]},"fit":{"anyOf":[{"$ref":"#/$defs/g3-fit"},{"enum":["contain","cover"]}]},"label":{"type":"string"},"visible":{"type":["string","number","boolean"]},"variant":{"type":["string","number","boolean"]},"color":{"type":["string","number","boolean"]},"role":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"move":{"type":["string","number","boolean"]},"rotate":{"type":["string","number","boolean"]},"scale":{"type":["string","number","boolean"],"maxLength":4096},"opacity":{"type":["string","number","boolean"]},"draw":{"type":["string","number","boolean"]},"motion.morph":{"type":["string","number"],"x-hsvg-owner":"motion"},"as":{"enum":["drawn","picture","icon","marked","fill","stroke","spin","lean","stretch","line","box","wipe","points"]},"axis":{"enum":["x","y","route","both"]},"glide":{"type":"object","required":["durationMs"],"properties":{"durationMs":{"type":"number","minimum":1,"maximum":10000},"easing":{"$ref":"#/$defs/g3-easing"}},"additionalProperties":false},"route":{"type":"string","maxLength":48},"to":{"type":"string","maxLength":48,"x-hsvg-owner":"motion"},"start":{"type":["number","string"]},"area":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"range":{"type":"object","properties":{"x":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"y":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false},"anchor":{"type":"array","minItems":2,"maxItems":2,"items":{"enum":["start","middle","end"]}},"rich-text":{"x-hsvg-owner":"rich-text","x-hsvg-fill":"rich-text:draws:rich-text"},"media":{"x-hsvg-owner":"media","x-hsvg-fill":"media:draws:media"}},"additionalProperties":false,"allOf":[{"oneOf":[{"required":["text"]},{"required":["label"]},{"required":["visible"]},{"required":["variant"]},{"required":["color"]},{"required":["move"]},{"required":["rotate"]},{"required":["scale"]},{"required":["opacity"]},{"required":["draw"]},{"required":["motion.morph"]},{"required":["rich-text"]},{"not":{"propertyNames":{"not":{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$"}}},"description":"a binding an add-on draws (a key that is its owner.name, door 2) or an add-on's channel (\u003cid>.\u003cchannel>, D39)"}]},{"if":{"required":["variant"]},"then":{"properties":{"as":{"enum":["drawn","picture","icon"]}}}},{"if":{"required":["color"]},"then":{"properties":{"as":{"enum":["marked","fill","stroke"]}}}},{"if":{"required":["rotate"]},"then":{"properties":{"as":{"enum":["spin","lean"]}}}},{"if":{"required":["scale"]},"then":{"properties":{"as":{"enum":["stretch","line","box"]}}}},{"if":{"required":["draw"]},"then":{"properties":{"as":{"enum":["line","wipe","points"]}}}},{"if":{"anyOf":[{"required":["text"]},{"required":["label"]},{"required":["visible"]},{"required":["move"]},{"required":["opacity"]},{"required":["motion.morph"]}]},"then":{"not":{"required":["as"]}}},{"if":{"required":["move"]},"then":{"required":["axis"],"properties":{"axis":{"enum":["x","y","route"]}}}},{"if":{"required":["axis"]},"then":{"anyOf":[{"required":["move"]},{"required":["scale"],"not":{"required":["as"],"properties":{"as":{"enum":["line","box"]}}},"properties":{"axis":{"enum":["both","x","y"]}}}]}},{"if":{"required":["role"]},"then":{"required":["color"]}},{"if":{"anyOf":[{"required":["fit"]},{"required":["case"]}]},"then":{"anyOf":[{"required":["text"]},{"required":["rich-text"]}]}},{"if":{"required":["route"]},"then":{"required":["move"],"properties":{"axis":{"const":"route"}}}},{"if":{"required":["draw","as"],"properties":{"as":{"const":"points"}}},"then":{"required":["area"]}},{"if":{"anyOf":[{"required":["area"]},{"required":["range"]}]},"then":{"required":["draw","as"],"properties":{"as":{"const":"points"}}}},{"if":{"required":["anchor"]},"then":{"required":["scale","as"],"properties":{"as":{"const":"box"}}}},{"if":{"required":["to"]},"then":{"required":["motion.morph"]}}],"patternProperties":{"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$":{"type":["object","string","number"],"description":"an add-on's key: an object is a binding the outside add-on owner.name draws (door 2, D31.5; its manifest's draws.binding says what fits); a formula is a built-in add-on's channel \u003cname>.\u003cchannel> (D39; its manifest's paints)"},"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$":{"type":["string","number"],"description":"an outside add-on's channel \u003cowner.name>.\u003cchannel> (D39): a formula inside its manifest's paints.\u003cchannel>.value"}}},"x-hsvg-section":"6.8","description":"Defined in 6.8."},"clips":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","required":["durationMs","tracks"],"properties":{"durationMs":{"type":"number","minimum":1,"maximum":3600000},"loop":{"anyOf":[{"type":"boolean"},{"type":"integer","minimum":1,"maximum":1000000}]},"loopMode":{"enum":["repeat","ping-pong","hold"]},"speed":{"type":["string","number"],"minimum":0.01,"maximum":100},"lane":{"type":"string","minLength":1,"maxLength":48},"reducedMotion":{"enum":["finish","rest","keep"]},"tracks":{"type":"array","minItems":1,"maxItems":1024,"items":{"type":"object","required":["target","channel","keys"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"channel":{"type":"string","allOf":[{"if":{"enum":["motion.morph"]},"then":{"x-hsvg-owner":"motion"}}],"anyOf":[{"enum":["move","rotate","scale","opacity","color","draw","variant","motion.morph"]},{"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$","description":"an add-on's channel \u003cid>.\u003cchannel> (D39): its manifest's paints"}]},"keys":{"type":"array","minItems":1,"maxItems":4096,"items":{"type":"array","minItems":2,"maxItems":3,"prefixItems":[{"type":"number","minimum":0},{"type":["string","number","boolean"]},{"$ref":"#/$defs/g3-easing"}]},"x-hsvg-limit":"trackKeys"},"stagger":{"type":"object","required":["targets","eachMs"],"properties":{"targets":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"eachMs":{"type":"number","minimum":0,"maximum":10000}},"additionalProperties":false},"route":{"type":"string","maxLength":48},"to":{"type":"string","maxLength":48,"x-hsvg-owner":"motion"},"start":{"type":["number","string"]},"as":{"enum":["spin","lean","stretch","line","fill","stroke","wipe"]},"axis":{"enum":["x","y","route","both"]}},"additionalProperties":false,"allOf":[{"if":{"properties":{"channel":{"const":"move"}}},"then":{"required":["axis"],"properties":{"axis":{"enum":["x","y","route"]},"as":false}}},{"if":{"properties":{"channel":{"const":"rotate"}}},"then":{"properties":{"as":{"enum":["spin","lean"]},"axis":false}}},{"if":{"properties":{"channel":{"const":"scale"}}},"then":{"properties":{"as":{"enum":["stretch","line"]},"axis":{"enum":["both","x","y"]}}}},{"if":{"properties":{"channel":{"const":"color"}}},"then":{"required":["as"],"properties":{"as":{"enum":["fill","stroke"]},"axis":false}}},{"if":{"properties":{"channel":{"const":"draw"}}},"then":{"properties":{"as":{"enum":["line","wipe"]},"axis":false}}},{"if":{"properties":{"channel":{"enum":["opacity","variant","motion.morph"]}}},"then":{"properties":{"as":false,"axis":false}}},{"if":{"properties":{"channel":{"pattern":"\\."}}},"then":{"properties":{"as":false,"axis":false}}}]},"x-hsvg-limit":"clipTracks"},"markers":{"type":"array","maxItems":256,"items":{"type":"object","required":["id","atMs","event"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"atMs":{"type":"number","minimum":0},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"additionalProperties":false},"x-hsvg-limit":"markers"}},"additionalProperties":false},"x-hsvg-section":"6.7","description":"Defined in 6.7."},"clock":{"type":"object","properties":{"speed":{"type":["string","number"],"maxLength":4096,"if":{"type":"number"},"then":{"minimum":0.01,"maximum":100,"x-hsvg-code":"E-CLOCK-SPEED"}},"paused":{"type":["string","boolean"],"maxLength":4096},"source":{"enum":["scroll"]},"spanMs":{"type":"integer","minimum":1,"maximum":3600000}},"required":[],"additionalProperties":false,"x-hsvg-section":"3.10","description":"Defined in 3.10."},"column-type":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"}},"required":["type","minimum","maximum"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"}},"required":["type"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"word":{"type":"boolean"},"text":{"type":"boolean"}},"required":["type","maxLength"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"}},"required":["type","items","maxItems"],"additionalProperties":false},{"$ref":"#/$defs/object-type"}],"x-hsvg-section":"2.8","description":"Defined in 2.8."},"controls":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"oneOf":[{"type":"object","properties":{"kind":{"const":"button"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"toggle"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target","value"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"choice"},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"options":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"object","properties":{"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"value":{"type":["string","number","boolean"],"maxLength":4096},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"label":{"type":"string"},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}}},"required":["target","value"],"additionalProperties":false}}},"required":["kind","options"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"slider"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"axis":{"enum":["x","y"]},"range":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"positions":{"type":["integer","string"],"minimum":2,"maximum":1000,"maxLength":4096},"valueText":{"type":"string"},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"dial"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"range":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"positions":{"type":["integer","string"],"minimum":2,"maximum":1000,"maxLength":4096},"valueText":{"type":"string"},"held":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"drag"},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"drops":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"accept":{"type":["string","number","boolean"],"maxLength":4096},"missEvent":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"picked":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"snap":{"type":"boolean"}},"required":["kind","target"],"additionalProperties":false},{"type":"object","description":"an add-on's control kind \u003cid>.\u003cname> (D39): the add-on's manifest declares it under controls","properties":{"kind":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*(\\.[a-z][a-z0-9]*(-[a-z0-9]+)*)?\\.[a-z][a-z0-9]*(-[a-z0-9]+)*$","not":{"enum":["button","toggle","choice","slider","dial","drag"]}},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"},"disabledLabel":{"type":"string"},"enabled":{"type":["string","number","boolean"],"maxLength":4096},"event":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"keys":{"type":"array","items":{"type":"string","pattern":"^(Key[A-Z]|Digit[0-9]|Space|Enter|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$"}},"value":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48}},"required":["kind","target"],"additionalProperties":false}]},"x-hsvg-section":"5.11","description":"Defined in 5.11."},"data-tables":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"type":"object","properties":{"resource":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"key":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"columns":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"$ref":"#/$defs/column-type"}},"maxRows":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"dataTableRows"}},"required":["key","maxRows"],"additionalProperties":false},"x-hsvg-section":"2.8","description":"Defined in 2.8."},"derived-from":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"version":{"type":"string","pattern":"^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)(-[0-9A-Za-z-]+(\\.[0-9A-Za-z-]+)*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"required":["id","version","digest"],"additionalProperties":false,"x-hsvg-section":"4.10, 4.4","description":"Defined in 4.10, 4.4."},"g3-easing":{"anyOf":[{"type":"string","pattern":"^(linear|ease|ease-in|ease-out|ease-in-out|hold|theme|cubic-bezier\\(\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*,\\s*-?[0-9]*\\.?[0-9]+\\s*\\))$"},{"type":"array","minItems":4,"maxItems":4,"prefixItems":[{"type":"number","minimum":0,"maximum":1},{"type":"number","minimum":-4,"maximum":4},{"type":"number","minimum":0,"maximum":1},{"type":"number","minimum":-4,"maximum":4}]}],"x-hsvg-section":"6.7","description":"Defined in 6.7."},"g3-fit":{"type":"object","properties":{"box":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"fontPx":{"type":"number","minimum":1,"maximum":1000},"minFontPx":{"type":"number","minimum":1,"maximum":1000},"maxLines":{"type":"integer","minimum":1,"maximum":32},"wrap":{"enum":["words","none"]},"lineHeight":{"type":"number","minimum":0.5,"maximum":4},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","column","crop","minimum-share","mark-only","simplify","remove"]}}},"if":{"type":"object","required":["box"]},"then":{"required":["minFontPx"]},"additionalProperties":false,"required":["box","minFontPx"],"x-hsvg-section":"7.6","description":"Defined in 7.6."},"g3-layout-plan":{"type":"object","required":["place","kind"],"properties":{"place":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"kind":{"enum":["free","row","column","grid"]},"gap":{"type":["number","string"]},"padding":{"type":["number","string"]},"scale":{"type":"object","required":["reference","minimum","maximum"],"properties":{"reference":{"type":"number","exclusiveMinimum":0},"minimum":{"type":"number"},"maximum":{"type":"number"}},"additionalProperties":false},"columns":{"type":"integer","minimum":1},"children":{"type":"array","items":{"$ref":"#/$defs/g3-plan-child"}},"repeat":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"}},"additionalProperties":false,"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-plan-child":{"type":"object","required":["node"],"properties":{"size":{"type":"number"},"share":{"type":"object","required":["id","minimum","initial","maximum"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"minimum":{"type":"number"},"initial":{"type":"number"},"maximum":{"type":"number"},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}}},"additionalProperties":false},"weight":{"type":"number","exclusiveMinimum":0},"box":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number","minimum":0,"maximum":1}},"node":{"$ref":"#/$defs/g3-plan-node"},"label":{"type":"string"}},"additionalProperties":false,"allOf":[{"not":{"required":["size","share"]}},{"not":{"required":["size","weight"]}},{"not":{"required":["size","box"]}},{"not":{"required":["share","weight"]}},{"not":{"required":["share","box"]}},{"not":{"required":["weight","box"]}}],"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-plan-node":{"oneOf":[{"type":"object","required":["item"],"properties":{"item":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},"fit":{"enum":["contain","cover","stretch"]},"align":{"anyOf":[{"enum":["start","middle","end"]},{"type":"array","minItems":2,"maxItems":2,"items":{"enum":["start","middle","end"]}}]},"focal":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}},"maxSize":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}},"crop":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}},"label":{"type":"string"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"enum":["free","row","column","grid"]},"gap":{"type":["number","string"]},"padding":{"type":["number","string"]},"columns":{"type":"integer","minimum":1},"children":{"type":"array","items":{"$ref":"#/$defs/g3-plan-child"}},"repeat":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"label":{"type":"string"}},"additionalProperties":false}],"x-hsvg-section":"7.5","description":"Defined in 7.5."},"g3-shape-range":{"type":"object","properties":{"minAspect":{"type":"number"},"maxAspect":{"type":"number"},"minWidth":{"type":"number"},"maxWidth":{"type":"number"},"minHeight":{"type":"number"},"maxHeight":{"type":"number"},"minPixels":{"type":"number"},"maxPixels":{"type":"number"},"direction":{"enum":["ltr","rtl"]}},"additionalProperties":false,"x-hsvg-section":"7.2","description":"Defined in 7.2."},"grants":{"type":"object","properties":{"storage":{"type":"array","items":{"enum":["session","saved","site"]}},"network":{"type":"array"},"ai":{"type":"object","additionalProperties":{"enum":["none","ask","guided","open"]}},"fillers":{"type":"array","items":{"type":"string"}},"signals":{"type":"array","items":{"type":"string"}},"pageActions":{"type":"array","items":{"type":"string","pattern":"^[^:\\s]+:[^:\\s]+$"}},"hooks":{"type":"array","items":{"type":"string"}},"widgets":{"type":"object","additionalProperties":{"type":"object","properties":{"set":{"type":"array","items":{"type":"string"}},"emit":{"type":"array","items":{"type":"string"}},"read":{"type":"array","items":{"type":"string"}},"listen":{"type":"array","items":{"type":"string"}}},"additionalProperties":false}},"openUrl":{"type":"boolean"},"optional":{"type":"array","items":{"enum":["storage","network","ai","fillers","signals","pageActions","hooks","widgets","openUrl"]}}},"additionalProperties":false,"x-hsvg-section":"10.5","description":"Defined in 10.5."},"inputs":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$","x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"type":"object","required":["kind"],"properties":{"kind":{"enum":["content","knob","trigger"]},"type":{"enum":["number","boolean","string","array","object"]},"minimum":{"type":"number"},"maximum":{"type":"number"},"step":{"type":"number","exclusiveMinimum":0},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":["boolean","array"]},"additionalProperties":{"const":false},"initial":{},"lifetime":{"enum":["run","session","saved"]},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"contentType":{"anyOf":[{"enum":["text","number","flag","choice","picture","icon","hook","color","time","point","rows","row","line","url","freeText","richText"]},{"type":"string","maxLength":97,"pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-z0-9]*(-[a-z0-9]+)*\\.[a-z][a-zA-Z0-9]*$","description":"an outside add-on's content type, \u003cowner.name>.\u003ctype> (door 2): its manifest's contentTypes declares it"}]},"tier":{"enum":["short","medium","rich"]},"table":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48},"payload":{"$ref":"#/$defs/object-type"},"styles":{"type":"array","minItems":1,"maxItems":16,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"x-hsvg-limit":"fieldStyles"}},"additionalProperties":false,"oneOf":[{"required":["kind","type"],"properties":{"kind":{"const":"content"},"step":false,"lifetime":false,"payload":false},"allOf":[{"if":{"properties":{"type":{"const":"number"}},"required":["type"]},"then":{"required":["minimum","maximum"],"properties":{"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"number"}}}},{"if":{"properties":{"type":{"const":"boolean"}},"required":["type"]},"then":{"required":[],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"boolean"}}}},{"if":{"properties":{"type":{"const":"string"}},"required":["type"]},"then":{"required":["maxLength"],"properties":{"minimum":false,"maximum":false,"step":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":["string","object"]}}}},{"if":{"properties":{"type":{"const":"array"}},"required":["type"]},"then":{"required":["items","maxItems"],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"properties":false,"additionalProperties":false,"required":{"type":"boolean"},"initial":{"type":"array"}}}},{"if":{"properties":{"type":{"const":"object"}},"required":["type"]},"then":{"required":["properties","required","additionalProperties"],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"required":{"type":"array","items":{"type":"string"}},"initial":{"type":"object"}}}},{"if":{"properties":{"contentType":{"const":"text"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"number"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"number","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"flag"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"boolean","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"choice"}},"required":["contentType"]},"then":{"required":["type","enum"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"picture"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"icon"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"hook"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"color"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"time"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"number","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"point"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"array","x-hsvg-code":"E-TYPE"},"initial":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}}}}},{"if":{"properties":{"contentType":{"const":"rows"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"array","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"line"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"url"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"}}}},{"if":{"properties":{"contentType":{"const":"freeText"}},"required":["contentType"]},"then":{"required":["type"],"properties":{"type":{"const":"string","x-hsvg-code":"E-TYPE"},"maxLength":{"minimum":1,"maximum":500,"x-hsvg-codes":{"maximum":"E-TYPE"}}}}}]},{"required":["kind","type"],"properties":{"kind":{"const":"knob"},"type":{"enum":["number","boolean","string"]},"contentType":false,"tier":false,"table":false,"payload":false,"required":false},"allOf":[{"if":{"properties":{"type":{"const":"number"}},"required":["type"]},"then":{"required":["minimum","maximum"],"properties":{"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"number"}}}},{"if":{"properties":{"type":{"const":"boolean"}},"required":["type"]},"then":{"required":[],"properties":{"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"boolean"}}}},{"if":{"properties":{"type":{"const":"string"}},"required":["type"]},"then":{"required":["maxLength","enum"],"properties":{"minimum":false,"maximum":false,"step":false,"items":false,"maxItems":false,"properties":false,"additionalProperties":false,"initial":{"type":"string"}}}}]},{"required":["kind"],"properties":{"kind":{"const":"trigger"},"type":false,"minimum":false,"maximum":false,"step":false,"maxLength":false,"enum":false,"items":false,"maxItems":false,"properties":false,"required":false,"additionalProperties":false,"initial":false,"lifetime":false,"contentType":false,"tier":false,"table":false,"editableBy":{"not":{},"x-hsvg-code":"E-TYPE"}}}]},"x-hsvg-section":"5.3","description":"Defined in 5.3."},"layouts":{"type":"array","maxItems":12,"items":{"type":"object","required":["id"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"size":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"shape":{"anyOf":[{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},{"$ref":"#/$defs/g3-shape-range"}]},"drawing":{"type":"string","minLength":1},"layoutPlan":{"$ref":"#/$defs/g3-layout-plan"},"resize":{"$ref":"#/$defs/resize"},"fit":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/g3-fit"}},"label":{"type":"string"}},"additionalProperties":false,"allOf":[{"not":{"required":["size","shape"]},"x-hsvg-code":"E-KEY-CONFLICT"},{"anyOf":[{"required":["size"]},{"required":["shape"]}],"x-hsvg-code":"E-KEY-REQUIRED"},{"anyOf":[{"required":["drawing"]},{"required":["layoutPlan"]}],"x-hsvg-code":"E-KEY-REQUIRED"}]},"x-hsvg-limit":"layoutsPerBlock","x-hsvg-section":"7.4","description":"Defined in 7.4."},"machine-node":{"type":"object","properties":{"initial":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"states":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/machine-node"}},"on":{"type":"object","additionalProperties":{"type":"array","items":{"$ref":"#/$defs/machine-transition"}}},"after":{"type":"array","items":{"$ref":"#/$defs/machine-timer"}},"entry":{"$ref":"#/$defs/action-list"},"exit":{"$ref":"#/$defs/action-list"}},"additionalProperties":false,"if":{"type":"object","required":["states"]},"then":{"required":["initial"],"x-hsvg-codes":{"required":"E-MACHINE-INITIAL"}},"else":{"not":{"required":["initial"]},"x-hsvg-code":"E-MACHINE-INITIAL"},"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machine-timer":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"delayMs":{"type":["string","number"],"maxLength":4096,"if":{"type":"number"},"then":{"minimum":1,"maximum":3600000}},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"actions":{"$ref":"#/$defs/action-list"}},"required":["delayMs"],"additionalProperties":false,"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machine-transition":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"actions":{"$ref":"#/$defs/action-list"}},"required":["id"],"additionalProperties":false,"x-hsvg-section":"5.14","description":"Defined in 5.14."},"machines":{"type":"array","items":{"type":"object","required":["id"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"initial":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"states":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"$ref":"#/$defs/machine-node"}},"on":{"type":"object","additionalProperties":{"type":"array","items":{"$ref":"#/$defs/machine-transition"}}},"after":{"type":"array","items":{"$ref":"#/$defs/machine-timer"}},"entry":{"$ref":"#/$defs/action-list"},"exit":{"$ref":"#/$defs/action-list"}},"additionalProperties":false},"x-hsvg-section":"5.14","description":"Defined in 5.14."},"mouth":{"type":"object","required":["target"],"properties":{"target":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"leadMs":{"type":"number","minimum":0,"maximum":1000},"blendMs":{"type":"number","minimum":0,"maximum":1000},"cues":{"type":"object","required":["A","B","C","D","E","F","G","H","X"],"properties":{"A":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"B":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"C":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"D":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"E":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"F":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"G":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"H":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"X":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"additionalProperties":false}},"additionalProperties":false,"x-hsvg-section":"6.11","description":"Defined in 6.11."},"music":{"type":"object","required":["sound"],"properties":{"sound":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"fadeMs":{"type":"number","minimum":0,"maximum":10000},"gain":{"type":"number","minimum":0,"maximum":1},"whilePaused":{"enum":["play","pause"]}},"additionalProperties":false,"x-hsvg-section":"6.10","description":"Defined in 6.10."},"object-type":{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false}},"required":["type","properties","required","additionalProperties"],"additionalProperties":false,"x-hsvg-section":"5.1.1","description":"Defined in 5.1.1."},"outputs":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","minimum","maximum","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","maxLength","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","items","maxItems","kind","value"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false},"kind":{"const":"result"},"value":{"type":["string","number","boolean"]}},"required":["type","properties","required","additionalProperties","kind","value"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"event"},"payload":{"$ref":"#/$defs/object-type"}},"required":["kind"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"record"},"maxRows":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"dataTableRows"},"row":{"allOf":[{"$ref":"#/$defs/object-type"},{"properties":{"properties":{"propertyNames":{"not":{"enum":["atMs","seat","filler"]},"x-hsvg-code":"E-NAME-RESERVED"}}}}]}},"required":["kind","maxRows","row"],"additionalProperties":false}]},"x-hsvg-section":"5.4, 5.12, 5.16","description":"Defined in 5.4, 5.12, 5.16."},"promote":{"type":"array","items":{"type":"object","properties":{"from":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*/[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"as":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"editableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"initial":{}},"required":["from"],"additionalProperties":false},"x-hsvg-section":"4.7","description":"Defined in 4.7."},"reactions":{"type":"object","additionalProperties":{"type":"array","items":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"guard":{"type":["string","number","boolean"],"maxLength":4096},"actions":{"$ref":"#/$defs/action-list"}},"required":["actions"],"additionalProperties":false}},"x-hsvg-section":"5.13","description":"Defined in 5.13."},"resize":{"oneOf":[{"type":"string","enum":["fixed-aspect","fixed","stretch-x","stretch-y","nine-slice","hug","fill","cover","tile"]},{"oneOf":[{"type":"object","required":["kind"],"properties":{"kind":{"const":"fixed-aspect"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"fixed"}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"enum":["stretch-x","stretch-y"]},"ends":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"nine-slice"},"insets":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"hug"},"padding":{"type":["string","number"]}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"fill"},"align":{"enum":["start","middle","end"]}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"cover"},"safe":{"type":"array","minItems":4,"maxItems":4,"items":{"type":"number"}},"focal":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number","minimum":0,"maximum":1}}},"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"tile"},"tile":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false}]}],"x-hsvg-section":"7.4","description":"Defined in 7.4."},"resources":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"oneOf":[{"type":"object","properties":{"kind":{"const":"image"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"width":{"type":"number"},"height":{"type":"number"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"font"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"family":{"type":"string"},"weight":{"oneOf":[{"type":"number"},{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}]},"style":{"enum":["normal","italic"]}},"required":["kind","file","digest","family"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"sound"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"durationMs":{"type":"number"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"icon-set"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"data"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"}},"required":["kind","file","digest"],"additionalProperties":false},{"type":"object","properties":{"kind":{"const":"words"},"file":{"type":"string","minLength":1},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"license":{"type":"string"},"source":{"type":"string"},"language":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"}},"required":["kind","file","digest","language"],"additionalProperties":false},{"type":"object","required":["kind"],"properties":{"kind":{"const":"video"}},"description":"a video resource (2.6; D31: core, as the video box (`data-hsvg-fit=\"video\"`) describes the drawing); the media checks read its keys"},{"type":"object","required":["kind"],"properties":{"kind":{"const":"captions"}},"description":"a captions resource (2.6; D31: core, as the video box (`data-hsvg-fit=\"video\"`) describes the drawing); the media checks read its keys"}]},"x-hsvg-section":"2.6","description":"Defined in 2.6."},"rules":{"type":"array","items":{"type":"object","required":["id","kind"],"properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"kind":{"enum":["inside","clear","fits","intrinsic","relation","reading-order","limit","keep","protected","fonts","colors","readable","contrast","keyboard","hit-target","reduced-motion","focus","captions","timing","answers-spread","feedback","scoring","on-route","solvable","interlock","prompt-limit","pause-offscreen","dismissible","budget","no-copy","judgement"],"x-hsvg-code":"E-RULE"},"subject":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]},"strength":{"enum":["must","should","give-way"],"x-hsvg-code":"E-RULE"},"proof":{"type":["string","array"],"if":{"type":"string"},"then":{"enum":["files","playing","review"],"x-hsvg-code":"E-RULE"},"else":{"minItems":1,"items":{"enum":["files","playing","review"],"x-hsvg-code":"E-RULE"}}},"when":{"type":["string","number","boolean"]},"layouts":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"waivableBy":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"weight":{"type":"number","minimum":0,"maximum":10},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","column","crop","minimum-share","mark-only","simplify","remove"],"x-hsvg-code":"E-RULE"}},"priority":{"type":"number","minimum":0,"maximum":1},"floor":{"type":"object","minProperties":1,"properties":{"minTextPx":{"type":"number"},"minShare":{"type":"number"},"keep":{"const":true}},"additionalProperties":false},"reviewBy":{"const":"person"}},"allOf":[{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"inside"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["column","crop","minimum-share","shrink"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"of":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}},"additionalProperties":false,"required":["of"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"clear"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{},"of":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"fits"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","remove"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"intrinsic"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"relation"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["column","crop","minimum-share","shrink"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"is":{"enum":["beside","overlay"]},"to":{"anyOf":[{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}]}},"additionalProperties":false,"required":["is","to"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"reading-order"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","maxItems":0,"x-hsvg-code":"E-RULE"},"priority":{},"floor":{},"reviewBy":{},"order":{"type":"array","minItems":1,"items":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"}}},"additionalProperties":false,"required":["order"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"limit"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["short","wrap","one-line","shrink","ellipsis","remove"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"minimum":{"type":["number","string"]},"maximum":{"type":["number","string"]},"minLength":{"type":["number","string"]},"maxLength":{"anyOf":[{"type":["number","string"]},{"type":"object","propertyNames":{"type":"string","pattern":"^(default|[a-z]{2,3}(-[a-z0-9]{2,8})*)$"},"additionalProperties":{"type":["number","string"]}}]},"maxLines":{"type":["number","string"]},"case":{"enum":["upper","lower","title"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"keep"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{"type":"array","items":{"enum":["shrink","mark-only","simplify"],"x-hsvg-code":"E-RULE"}},"priority":{},"floor":{},"reviewBy":{},"minSize":{"type":"array","minItems":2,"maxItems":2,"items":{"type":"number"}}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"protected"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"fonts"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"families":{"type":"array","items":{"type":"string"}}},"additionalProperties":false,"required":["families"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"colors"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"roles":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"array","items":{"type":"string","pattern":"^#[0-9a-fA-F]{6}$"}}},"exhaustive":{"type":["boolean","string"]}},"additionalProperties":false,"required":["roles"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"readable"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minTextPx":{"type":["number","string"]},"byRole":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":["number","string"]}}},"additionalProperties":false,"required":["minTextPx"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"contrast"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"ratio":{"type":["number","string"]},"largeRatio":{"type":["number","string"]},"against":{"type":"string"}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"keyboard"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"hit-target"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minPx":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"reduced-motion"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"focus"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"captions"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"timing"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minMs":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"answers-spread"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"positions":{"type":["number","string"]},"column":{"type":"string"}},"additionalProperties":false,"required":["positions"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"feedback"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"answer":{"type":"string"},"shows":{"type":"string"},"withinMs":{"type":["number","string"]},"minShowMs":{"type":["number","string"]}},"additionalProperties":false,"required":["answer","shows","withinMs","minShowMs"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"scoring"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minimum":{"type":["number","string"]},"maximum":{"type":["number","string"]},"once":{"type":["boolean","string"]},"per":{"type":"string"}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"on-route"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"route":{"type":"string"},"tolerance":{"type":["number","string"]}},"additionalProperties":false,"required":["route"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"solvable"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"goal":{"type":"string"},"searchBudget":{"type":["integer","string"],"minimum":1,"maximum":1000000}},"additionalProperties":false,"required":["goal"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"interlock"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"states":{"type":"array","minItems":2,"uniqueItems":true,"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}}},"additionalProperties":false,"required":["states"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"prompt-limit"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"count":{"type":["number","string"]},"windowMs":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"pause-offscreen"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"dismissible"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"budget"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"measure":{"enum":["archiveBytes","unpackedBytes","files","fontBytes","soundBytes","videoBytes","lengthMs","tableRows","repeatItems","pathsRewritten","suspendChars"],"x-hsvg-code":"E-RULE"},"maximum":{"type":["number","string"]},"on":{"type":"string"}},"additionalProperties":false,"required":["measure","maximum"]}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"no-copy"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"minBytes":{"type":["number","string"]}},"additionalProperties":false}},{"if":{"type":"object","required":["kind"],"properties":{"kind":{"const":"judgement"}}},"then":{"properties":{"id":{},"kind":{},"subject":{},"strength":{},"proof":{},"when":{},"layouts":{},"waivableBy":{},"weight":{},"steps":{},"priority":{},"floor":{},"reviewBy":{},"ask":{"type":"string","minLength":1}},"additionalProperties":false,"required":["ask"]}},{"if":{"type":"object","required":["strength"],"properties":{"strength":{"const":"give-way"}}},"then":{"required":["steps","floor"]},"else":{"not":{"anyOf":[{"required":["steps"]},{"required":["priority"]},{"required":["floor"]}]}}},{"if":{"required":["strength"],"properties":{"strength":{"const":"give-way"}}},"then":{"properties":{"kind":{"enum":["inside","clear","fits","intrinsic","relation","reading-order","limit","keep"],"x-hsvg-code":"E-RULE"}}}}]},"x-hsvg-section":"8.1","description":"Defined in 8.1."},"slots":{"type":"object","maxProperties":16,"additionalProperties":{"type":"object","properties":{"kind":{"enum":["stage","widget","overlay","dialog"]},"label":{"type":"string","maxLength":200},"landmark":{"enum":["navigation","complementary","region"]},"hideable":{"type":"boolean"},"passThrough":{"type":"boolean"},"openValue":{"type":"string","maxLength":48},"pauses":{"type":"boolean"},"gate":{"enum":["long-press"]},"clock":{"$ref":"#/$defs/clock"}},"required":["kind"],"additionalProperties":false},"x-hsvg-limit":"shellSlots","x-hsvg-section":"10.1, A6.1","description":"Defined in 10.1, A6.1."},"trust-record":{"type":"object","properties":{"provenance":{"type":"object","properties":{"madeWith":{"type":"array","items":{"type":"string"}},"madeBy":{"type":"array","items":{"type":"string","pattern":"^(person|agent):.+$"}},"sources":{"type":"array","items":{"type":"string"}},"inferred":{"type":"array","items":{"type":"string"}},"substitutions":{"type":"array","items":{"type":"object","properties":{"resource":{"type":"string"},"with":{"type":"string"},"reason":{"type":"string"}}}},"upgradedFrom":{"type":"object"},"notes":{"type":"string","maxLength":4000}},"additionalProperties":false},"review":{"type":"array","items":{"type":"object","properties":{"status":{"enum":["draft","candidate","accepted","blocked"]},"by":{"type":"string","pattern":"^(person|agent):.+$"},"date":{"type":"string","pattern":"^[0-9]{4}-[0-9]{2}-[0-9]{2}([T ].*)?$"},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"note":{"type":"string","maxLength":2000},"of":{"type":"string"},"signature":{"type":"object","properties":{"key":{"type":"string"},"alg":{"const":"ed25519"},"value":{"type":"string"}},"required":["key","alg","value"],"additionalProperties":false}},"required":["status","by","date","digest"],"additionalProperties":false,"allOf":[{"if":{"properties":{"status":{"const":"blocked"}},"required":["status"]},"then":{"required":["note"]}},{"if":{"properties":{"status":{"const":"accepted"}},"required":["status"]},"then":{"properties":{"by":{"not":{"pattern":"^agent:"},"x-hsvg-code":"E-TRUST-REVIEW"}}}}]}},"digest":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"pins":{"type":"object","propertyNames":{"type":"string","pattern":"^([a-z][a-z0-9]*(-[a-z0-9]+)*\\.)?[a-z][a-z0-9]*(-[a-z0-9]+)*@.+$"},"additionalProperties":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"}},"signature":{"type":"object","properties":{"by":{"type":"string"},"key":{"type":"string"},"alg":{"const":"ed25519"},"over":{"type":"string","pattern":"^sha256:[0-9a-f]{64}$"},"value":{"type":"string"}},"required":["by","key","alg","over","value"],"additionalProperties":false}},"additionalProperties":false,"x-hsvg-section":"A9.3","description":"Defined in A9.3."},"uses":{"type":"array","items":{"type":"object","properties":{"id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"use":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"into":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"with":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"},"additionalProperties":{"anyOf":[{"type":["string","number","boolean"],"maxLength":4096},{"type":"object","description":"a tier object or a language object, for a text content field (5.3.1)"},{"type":"array","items":{"type":"object"},"maxItems":1024,"x-hsvg-limit":"dataTableRows","description":"literal rows, for a rows content field (5.6.1)"}]}},"items":{"anyOf":[{"type":["string","number","boolean"],"maxLength":4096,"description":"a repeat formula (4.5)"},{"type":"array","maxItems":64,"items":{"type":"string","maxLength":48},"x-hsvg-limit":"formEntries","description":"a declared widget's input names (A6.1)"}]},"key":{"type":["string","number","boolean"],"maxLength":4096},"clock":{"$ref":"#/$defs/clock"},"grants":{"$ref":"#/$defs/grants"},"layout":{"type":"object","propertyNames":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"additionalProperties":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"locks":{"type":"array","items":{"type":"string","maxLength":48}},"choices":{"type":"array","items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48}},"pick":{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$"}},"required":["id"],"allOf":[{"anyOf":[{"required":["use"]},{"required":["declared"]},{"required":["custom"]}],"x-hsvg-code":"E-KEY-REQUIRED"}],"if":{"anyOf":[{"required":["declared"]},{"required":["custom"]}]},"else":{"propertyNames":{"enum":["id","use","into","with","items","key","clock","grants","layout","locks","choices","pick"],"x-hsvg-code":"E-KEY-UNKNOWN"}}},"x-hsvg-section":"4.3","description":"Defined in 4.3."},"value-type":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"}},"required":["type","minimum","maximum"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"}},"required":["type"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}}},"required":["type","maxLength"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"}},"required":["type","items","maxItems"],"additionalProperties":false},{"$ref":"#/$defs/object-type"}],"x-hsvg-section":"5.1.1","description":"Defined in 5.1.1."},"values":{"type":"object","propertyNames":{"allOf":[{"type":"string","pattern":"^[a-z][a-zA-Z0-9]*$","maxLength":48,"x-hsvg-code":"E-NAME-SHAPE"},{"not":{"enum":["true","false","null","and","or","not","hsvg","data","words","uses","event","entered","ended","openUrl","hookHealth","firstInput","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}]},"additionalProperties":{"oneOf":[{"type":"object","properties":{"type":{"const":"number"},"minimum":{"type":"number"},"maximum":{"type":"number"},"initial":{"type":"number"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","minimum","maximum","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"boolean"},"initial":{"type":"boolean"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"string"},"maxLength":{"type":"integer"},"enum":{"type":"array","items":{"type":"string"}},"initial":{"type":"string"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","maxLength","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"array"},"items":{"$ref":"#/$defs/value-type"},"maxItems":{"type":"integer","minimum":1,"maximum":1024,"x-hsvg-limit":"listItems"},"initial":{"type":"array"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","items","maxItems","initial"],"additionalProperties":false},{"type":"object","properties":{"type":{"const":"object"},"properties":{"type":"object","additionalProperties":{"$ref":"#/$defs/value-type"},"propertyNames":{"not":{"enum":["true","false","null","and","or","not","__proto__","prototype","constructor"]},"x-hsvg-code":"E-NAME-RESERVED"}},"required":{"type":"array","items":{"type":"string"}},"additionalProperties":{"const":false},"initial":{"type":"object"},"lifetime":{"enum":["moment","run","session","saved"]}},"required":["type","properties","required","additionalProperties","initial"],"additionalProperties":false}]},"x-hsvg-section":"5.1","description":"Defined in 5.1."},"waivers":{"type":"array","items":{"type":"object","required":["rule","by"],"properties":{"rule":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*/[a-z][a-z0-9]*(-[a-z0-9]+)*$"},"subject":{"type":"string","pattern":"^((part|place|field|input|value|use|scene|document|role|resource|color|data|play-test):[^\\s]+|controls|graph|resources)$"},"size":{"type":"string","pattern":"^[0-9]+x[0-9]+$"},"language":{"type":"string","pattern":"^[a-z]{2,3}(-[a-z0-9]{2,8})*$"},"theme":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"reason":{"type":"string","minLength":1,"x-hsvg-codes":{"minLength":"E-WAIVER-REASON"}},"by":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48},"until":{"type":"string","pattern":"^[0-9]+\\.[0-9]+\\.[0-9]+(-[0-9A-Za-z.-]+)?$"}},"additionalProperties":false,"allOf":[{"required":["reason"],"x-hsvg-code":"E-WAIVER-REASON"}]},"x-hsvg-section":"8.5","description":"Defined in 8.5."}}}},"document":{"$schema":"https://json-schema.org/draft/2020-12/schema","$id":"urn:hsvg:2.0:schema:core:document","title":"HyperSVG 2.0 document","description":"Any 2.0 JSON document: the header, then the schema of its kind (2.2, 2.3).","$comment":"Generated by docs/spec-2.0-work/tools/schema/make-schemas.mjs from the spec/2.0 machine files. Do not edit.","type":"object","required":["format","kind","id"],"x-hsvg-codes":{"required":"E-HEADER"},"properties":{"format":{"const":"hsvg/2.0","x-hsvg-code":"E-HEADER"},"kind":{"enum":["experience","scene","shell","component","kit","rule-pack","receipt","change","play-test","package","host-profile","capability"],"x-hsvg-code":"E-HEADER"},"id":{"type":"string"}},"allOf":[{"if":{"required":["kind"],"properties":{"kind":{"const":"experience"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:experience"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"scene"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:scene"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"shell"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:shell"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"component"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:component"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"kit"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:kit"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"rule-pack"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:rule-pack"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"receipt"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:receipt"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"change"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:change"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"play-test"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:play-test"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"package"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:package"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"host-profile"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:host-profile"}},{"if":{"required":["kind"],"properties":{"kind":{"const":"capability"}}},"then":{"$ref":"urn:hsvg:2.0:schema:core:capability"}}]},"drawing":{"$id":"urn:hsvg:2.0:schema:core:drawing","title":"HyperSVG 2.0 drawing rules","description":"The closed SVG subset (2.11), the marks (6.1), the mark tiers, the id grammar (2.12) and the limits, for drawing-check.mjs. Drawings are XML, so these rules are not JSON Schema.","$comment":"Generated by docs/spec-2.0-work/tools/schema/make-schemas.mjs from the spec/2.0 machine files. Do not edit.","version":["2.0"],"drawingKinds":["part","component","screen"],"elements":{"allowed":["svg","g","defs","symbol","use","title","desc","metadata","path","rect","circle","ellipse","line","polyline","polygon","text","tspan","textPath","image","linearGradient","radialGradient","stop","pattern","marker","clipPath","mask","filter","feBlend","feColorMatrix","feComponentTransfer","feFuncR","feFuncG","feFuncB","feFuncA","feComposite","feDropShadow","feFlood","feGaussianBlur","feMerge","feMergeNode","feMorphology","feOffset","feTurbulence","feDisplacementMap"],"groups":{"structure":["svg","g","defs","symbol","use","title","desc","metadata"],"shapes":["path","rect","circle","ellipse","line","polyline","polygon"],"text":["text","tspan","textPath"],"pictures":["image"],"paint":["linearGradient","radialGradient","stop","pattern","marker"],"clipping":["clipPath","mask"],"filters":["filter","feBlend","feColorMatrix","feComponentTransfer","feFuncR","feFuncG","feFuncB","feFuncA","feComposite","feDropShadow","feFlood","feGaussianBlur","feMerge","feMergeNode","feMorphology","feOffset","feTurbulence","feDisplacementMap"]},"refused":["script","foreignObject","style","a","animate","animateTransform","animateMotion","set","mpath","feImage","switch","view","font","font-face","font-face-format","font-face-name","font-face-src","font-face-uri","glyph","glyphRef","hkern","missing-glyph","vkern"],"rule":"any element not in svgElements.all is refused; HTML elements included"},"attributes":{"common":["id","class","href","style","xmlns","xmlns:xlink"],"aliases":{"xlink:href":"href"},"presentation":["alignment-baseline","baseline-shift","clip-path","clip-rule","color","color-interpolation","color-interpolation-filters","direction","display","dominant-baseline","fill","fill-opacity","fill-rule","filter","flood-color","flood-opacity","font-family","font-size","font-size-adjust","font-stretch","font-style","font-variant","font-weight","image-rendering","letter-spacing","marker-end","marker-mid","marker-start","mask","opacity","overflow","paint-order","pathLength","pointer-events","preserveAspectRatio","shape-rendering","stop-color","stop-opacity","stroke","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-opacity","stroke-width","text-anchor","text-decoration","text-rendering","transform","unicode-bidi","vector-effect","visibility","word-spacing","writing-mode"],"styleOnly":["mix-blend-mode","isolation","touch-action"],"styleRootOnly":["background-color"],"byElement":{"svg":["x","y","width","height","viewBox","preserveAspectRatio"],"g":[],"defs":[],"title":[],"desc":[],"symbol":["viewBox","preserveAspectRatio"],"use":["x","y","width","height"],"path":["d","pathLength"],"rect":["x","y","width","height","rx","ry","pathLength"],"circle":["cx","cy","r","pathLength"],"ellipse":["cx","cy","rx","ry","pathLength"],"line":["x1","y1","x2","y2","pathLength"],"polyline":["points","pathLength"],"polygon":["points","pathLength"],"text":["x","y","dx","dy","rotate","textLength","lengthAdjust"],"tspan":["x","y","dx","dy","rotate","textLength","lengthAdjust"],"textPath":["startOffset","method","spacing","textLength","lengthAdjust"],"image":["x","y","width","height","preserveAspectRatio"],"linearGradient":["x1","y1","x2","y2","gradientUnits","gradientTransform","spreadMethod"],"radialGradient":["cx","cy","r","fx","fy","fr","gradientUnits","gradientTransform","spreadMethod"],"stop":["offset"],"pattern":["x","y","width","height","patternUnits","patternContentUnits","patternTransform","viewBox","preserveAspectRatio"],"marker":["markerWidth","markerHeight","refX","refY","orient","markerUnits","viewBox","preserveAspectRatio"],"clipPath":["clipPathUnits"],"mask":["x","y","width","height","maskUnits","maskContentUnits"],"filter":["x","y","width","height","filterUnits","primitiveUnits"],"feBlend":["x","y","width","height","result","in","in2","mode"],"feColorMatrix":["x","y","width","height","result","in","type","values"],"feComponentTransfer":["x","y","width","height","result","in"],"feFuncR":["type","tableValues","slope","intercept","amplitude","exponent","offset"],"feFuncG":["type","tableValues","slope","intercept","amplitude","exponent","offset"],"feFuncB":["type","tableValues","slope","intercept","amplitude","exponent","offset"],"feFuncA":["type","tableValues","slope","intercept","amplitude","exponent","offset"],"feComposite":["x","y","width","height","result","in","in2","operator","k1","k2","k3","k4"],"feDropShadow":["x","y","width","height","result","in","dx","dy","stdDeviation"],"feFlood":["x","y","width","height","result"],"feGaussianBlur":["x","y","width","height","result","in","stdDeviation","edgeMode"],"feMerge":["x","y","width","height","result"],"feMergeNode":["in"],"feMorphology":["x","y","width","height","result","in","operator","radius"],"feOffset":["x","y","width","height","result","in","dx","dy"],"feTurbulence":["x","y","width","height","result","baseFrequency","numOctaves","seed","stitchTiles","type"],"feDisplacementMap":["x","y","width","height","result","in","in2","scale","xChannelSelector","yChannelSelector"]},"toolData":"^data-(?!hsvg-)[a-z][a-z0-9-]*$","refusedPatterns":{"events":"^on","playerOwned":"^(role|tabindex|aria-.+)$"},"refusedCodes":{"events":"E-SVG-UNSAFE","playerOwned":"E-A11Y-OWNED"},"otherRefused":["DOCTYPE","entity declarations","processing instructions (the XML declaration is allowed)","other XML namespaces"],"rule":"an attribute that is in none of these lists, the marks or toolData is refused (E-SVG-UNSAFE); styleOnly and styleRootOnly name style properties, not attributes: they count only inside a style attribute (styleRootOnly on the root only)"},"marks":{"data-hsvg-version":{"section":"2.10","on":{"kinds":["root"],"elements":["svg"]},"value":{"type":"enum","values":["2.0"]},"codes":["E-SVG-ROOT"]},"data-hsvg-kind":{"section":"4.1","on":{"kinds":["part","component","screen"],"elements":["*"]},"value":{"type":"enum","values":["part","component","screen"]},"placement":{"part":"an element or \u003cg> inside a component or a screen drawing","component":"the top-level \u003cg> of a component drawing, or a \u003cg> in a screen drawing","screen":"the root \u003csvg> of a screen drawing"},"codes":["E-KIND","W-KIND-MISSING"]},"data-hsvg-role":{"section":"6.3","on":{"kinds":["part","component"],"elements":["*"]},"value":{"type":"role-words","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*( [a-z][a-z0-9]*(-[a-z0-9]+)*){0,3}$","maxLength":96,"registry":"roles","sides":["left","right","near","far"],"keeps":["keep-inside","keep-clear","keep-empty"],"keepPairs":["keep-inside keep-clear"],"keepOn":"rect","note":"one role word, then a side (left, right as the viewer sees it; near, far); or protected-area words on an unpainted \u003crect>: keep-inside, keep-clear, keep-empty, or keep-inside with keep-clear; decoration is ornament screen readers skip (D35)"},"codes":["E-MARK-VALUE","W-ROLE-UNKNOWN"]},"data-hsvg-label":{"section":"6.5","on":{"kinds":["part"],"elements":["*"]},"value":{"type":"text","minLength":1,"note":"plain text, the part's name for people"},"codes":["E-MARK-VALUE"]},"data-hsvg-pivot":{"section":"6.2.1","on":{"kinds":["part","component"],"elements":["*"]},"value":{"type":"point","pattern":"^-?(?:[0-9]+\\.?[0-9]*|\\.[0-9]+) -?(?:[0-9]+\\.?[0-9]*|\\.[0-9]+)$","note":"x y, two finite decimal numbers"},"codes":["E-MARK-VALUE","E-PIVOT"]},"data-hsvg-motion":{"section":"6.2.1","on":{"kinds":["part"],"elements":["*"]},"value":{"type":"channel-ranges","separator":"semicolon","atMostOnePerChannel":true,"scaleExcludes":["scale-x","scale-y"],"channels":{"move-x":{"forms":["move-x min..max"],"unit":"drawing coordinates","contains":0},"move-y":{"forms":["move-y min..max"],"unit":"drawing coordinates","contains":0},"rotate":{"forms":["rotate min..max","rotate *"],"unit":"degrees","contains":0,"needsPivot":true,"note":"rotate * turns without limit"},"lean":{"forms":["lean min..max"],"unit":"degrees","minimum":-85,"maximum":85,"contains":0,"needsPivot":true},"scale":{"forms":["scale min..max"],"unit":"factor","contains":1,"needsPivot":true,"minimum":0,"note":"covers both axes"},"scale-x":{"forms":["scale-x min..max"],"unit":"factor","contains":1,"needsPivot":true,"minimum":0},"scale-y":{"forms":["scale-y min..max"],"unit":"factor","contains":1,"needsPivot":true,"minimum":0},"opacity":{"forms":["opacity min..max"],"minimum":0,"maximum":1,"contains":"drawn"},"draw":{"forms":["draw min..max"],"minimum":0,"maximum":1,"requires":"pathLength=\"1\" on the element, a stroked \u003cpath>, \u003ccircle>, \u003cellipse>, \u003cline>, \u003cpolyline>, \u003cpolygon> or \u003crect>","note":"the drawn share of the line's length (the binding word draw, 6.8)"},"line":{"forms":["line min..max"],"unit":"drawing coordinates","minimum":0,"maximum":1000,"contains":"drawn","note":"the line thickness (stroke-width)"},"wipe":{"forms":["wipe min..max"],"minimum":0,"maximum":1,"contains":"drawn","note":"the share of the part shown, from the left (6.7)"}}},"codes":["E-MARK-VALUE","E-PIVOT","E-MOTION-RANGE","E-MOVER-TRANSFORM"]},"data-hsvg-follow":{"section":"6.2.1","on":{"kinds":["part"],"elements":["*"]},"value":{"type":"id","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48,"note":"the local id of its leader part"},"codes":["E-MARK-VALUE","E-FOLLOWS"]},"data-hsvg-color":{"section":"6.2.3","on":{"kinds":["group","shape","text"],"elements":["g","path","rect","circle","ellipse","line","polyline","polygon","text","tspan","use"]},"value":{"type":"color-role","paints":["fill","stroke"],"bareMeans":"fill","eachPaintAtMostOnce":true,"mixBareAndQualified":false,"roles":{"core":"colorRoles.core","kit":"any other id-grammar word a kit theme defines"},"pattern":"^[ \\t\\r\\n]*(?:R|fill:R(?:[ \\t\\r\\n]+stroke:R)?|stroke:R(?:[ \\t\\r\\n]+fill:R)?)[ \\t\\r\\n]*$","patternWhere":{"R":"[a-z][a-z0-9]*(?:-[a-z0-9]+)*"}},"codes":["E-COLOR-ROLE","W-COLOR-ROLE-THEME"]},"data-hsvg-text-style":{"section":"6.2.3","on":{"kinds":["group","text"],"elements":["g","text","tspan"]},"value":{"type":"type-role","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48,"roles":{"core":"typeRoles.core","kit":"any other id-grammar word a kit theme defines"},"note":"a theme text style for a text (heading, body, caption, or a kit's own, D37); a \u003cg> passes it down"},"codes":["E-MARK-VALUE","E-THEME-ROLES","W-COLOR-ROLE-THEME"]},"data-hsvg-slot":{"section":"5.10","on":{"kinds":["part"],"elements":["g","rect"]},"value":{"type":"id","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48,"unique":"in the drawing","note":"the slot's name; an empty \u003cg> or an unpainted \u003crect>"},"codes":["E-PLACE","E-MARK-VALUE"]},"data-hsvg-fit":{"section":"5.10","on":{"kinds":["part"],"elements":["rect"]},"value":{"type":"enum","values":["","text","items","video"],"note":"the box a text stays inside: no value or text; items: a layout plan's box (the layout add-on); video: a video's box. The box may be painted (D38)."},"codes":["E-PLACE","E-MARK-VALUE"]},"data-hsvg-repeat":{"section":"5.10","on":{"kinds":["part"],"elements":["g"]},"value":{"type":"text","note":"any value, or none: a group whose child slots hold one item each"},"codes":["E-PLACE"]},"data-hsvg-route":{"section":"5.10","on":{"kinds":["part"],"elements":["path","line","polyline"]},"value":{"type":"enum","values":["track","surface"]},"codes":["E-PLACE","E-MARK-VALUE"]},"data-hsvg-variant":{"section":"6.2.4","on":{"kinds":["variant-child"],"elements":["g"],"note":"each variant: a direct child \u003cg> of a part with variants"},"value":{"type":"id","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","maxLength":48,"unique":"in the part","note":"the variant name; the rest variant is the one shown (no display=\"none\")"},"codes":["E-LOOK"]},"data-hsvg-layer":{"section":"6.4","on":{"kinds":["group","part","component"],"elements":["*"]},"value":{"type":"enum","values":["content","backdrop","overlay","decoration"]},"default":"content","codes":["E-PAINT","E-MARK-VALUE"]}},"markTiers":{"section":"6.1","rootSvg":{"required":["viewBox","data-hsvg-version"],"recommended":["\u003ctitle>"],"optional":["\u003cdesc>","\u003cmetadata> (the tool record, 6.6)"]},"componentRoot":{"required":["data-hsvg-kind","id (the namespace)"],"recommended":["data-hsvg-role"],"optional":["data-hsvg-pivot","data-hsvg-layer"]},"part":{"required":["data-hsvg-kind=part","id"],"recommended":["data-hsvg-role","data-hsvg-label","data-hsvg-pivot (if it turns or scales)"],"optional":["data-hsvg-motion","data-hsvg-follow","data-hsvg-color","data-hsvg-layer"]},"screenDrawingRoot":{"required":["data-hsvg-kind=screen"],"recommended":["layers (6.4)"],"optional":["width and height for an exact size"]},"place":{"required":["its place mark"],"recommended":["data-hsvg-role on slots"],"optional":[]},"variants":{"required":["data-hsvg-variant on every variant"],"recommended":[],"optional":[]}},"toolRecord":{"section":"6.6","element":"metadata","on":"a direct child of the root \u003csvg>; at most one","value":"one JSON object","keys":{"derived":{"enum":["derived","edited"]},"steps":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*:[a-z]+(-[a-z]+)*( [a-z][a-z0-9]*(-[a-z0-9]+)*:[a-z]+(-[a-z]+)*)*$","maxLength":4096,"note":"the give-way steps a bake took for this derived frame, in the order taken: \u003crule id>:\u003cstep>, once per time, space-separated; written by the packer"},"asset":{"type":"object","note":"a HyperSVG's record (D45, 2.13, 10.14): format, id, drawing, members and files; written by pack --asset, read by unpack and the asset player, which check it (src/asset.mjs)"}},"codes":["E-MARK-VALUE"]},"colorRoles":{"section":"6.2.3","core":["surface","ink","accent","accent-2","muted","success","warning","danger"],"focus":"accent-2","paints":["fill","stroke"],"bareMeans":"fill","kitRoles":"other roles a kit theme defines (7.7): id grammar, never a core name","contrast":{"section":"7.7","inkOnSurface":4.5,"mutedOnSurface":4.5,"successOnSurface":4.5,"warningOnSurface":4.5,"dangerOnSurface":4.5,"focusOnSurface":3,"kitOnRoleOnRole":4.5}},"typeRoles":{"section":"6.2.3, 7.7","core":["heading","body","caption"],"kitRoles":"other type roles a kit theme defines (7.7): id grammar, never a core name"},"clipChannels":{"section":"6.7","core":["move","rotate","scale","opacity","color","draw","variant"],"addedBy":{"motion":["motion.morph"]}},"limits":{"section":"2.11","elementsPerDrawing":30000,"charactersPerDrawing":4000000,"useNesting":8,"expandedElements":100000,"filterPrimitives":32,"filterOrMaskApplications":64,"stdDeviationRange":[0,32],"morphologyRadiusRange":[0,32],"numOctavesRange":[0,4],"styleUnits":65536,"dataUriDepth":4,"imageDataTypes":["image/png","image/jpeg","image/gif","image/webp","image/svg+xml"],"code":"E-SVG-LIMIT","overLimit":"refused, never clamped","addresses":"href on \u003cuse> and every url(...) is a local #id; href on \u003cimage> is a data: URI of an image type or the relative path of a declared image resource; no other scheme","css":{"only":"style attributes with plain declarations of the presentation properties, svgAttributes.styleOnly and, on the root, svgAttributes.styleRootOnly","refused":["@import","comments","url() except a local url(#id)","position","z-index","inset","top","left","right","bottom","custom properties (--name)"]}},"idGrammar":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","idMaxLength":48,"namespaceSeparator":"__","pageMarksRefused":["data-hsvg-hook","data-hsvg-target","data-hsvg-spot","data-hsvg-grab","data-hsvg-action"]},"capabilities":{},"addons":{}};
const ADDONS_BASE = new URL('./addons/', __hsvgHere);
const FULL_PLAYER = null;

exp.SCHEMAS_BASE = SCHEMAS_BASE; exp.SCHEMAS = SCHEMAS; exp.ADDONS_BASE = ADDONS_BASE; exp.FULL_PLAYER = FULL_PLAYER;
};
defs[45] = function (exp) { 'use strict'; // engine/v2/src/host-words.mjs
exp.applyHostWords = applyHostWords;
const WORD_MAX = 400;
const WORD_MIN = 24;
const TAG = /^[a-z]{2,3}(-[A-Za-z0-9]{1,8}){0,3}$/;
const CONTROL = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u2028\u2029]/;
const no = (message) => { const e = new Error(`host words: ${message}`); e.code = 'E-WORDS'; throw e; };
function applyHostWords(experience, hostWords) {
if (hostWords == null) return null;
const { language, words } = hostWords;
if (typeof language !== 'string' || !TAG.test(language)) no(`${JSON.stringify(language)} is not a language tag such as "fr" or "pt-BR"`);
if (!words || typeof words !== 'object' || Array.isArray(words)) no('words maps a word id to its text');
const base = experience.doc.language || 'en';
const owners = [experience, experience.shell, ...Object.values(experience.scenes || {}), ...Object.values(experience.blocks || {})].filter(o => o?.words);
const has = (o, lang) => Object.hasOwn(o.words, lang);
if (language === base || owners.some(o => has(o, language))) no(`the package has its own words for ${language}`);
const known = {};
for (const o of owners) if (has(o, base)) for (const [id, t] of Object.entries(o.words[base])) known[id] = Math.max(known[id] ?? 0, String(t).length);
const given = Object.create(null);
for (const [id, text] of Object.entries(words)) {
if (!Object.hasOwn(known, id)) no(`${id} is not a word of the package's ${base} words`);
if (typeof text !== 'string') no(`${id} is not text`);
if (CONTROL.test(text)) no(`${id} holds a control character`);
const max = Math.min(WORD_MAX, Math.max(WORD_MIN, 2 * known[id]));
if (text.length > max) no(`${id} is ${text.length} characters, more than ${max} (twice its ${base} word, at least ${WORD_MIN}, at most ${WORD_MAX})`);
given[id] = text;
}
for (const o of owners) {
if (!has(o, base)) continue;
const mine = Object.assign(Object.create(null), o.words[base]);
for (const id of Object.keys(mine)) if (Object.hasOwn(given, id)) mine[id] = given[id];
o.words = { ...o.words, [language]: mine };
}
return language;
}


};
defs[46] = function (exp) { 'use strict'; // engine/v2/src/host-colors.mjs
exp.contrast = contrast; exp.themeRoles = themeRoles; exp.textRoles = textRoles; exp.hostColors = hostColors; exp.onlyColours = onlyColours; exp.recolorDrawing = recolorDrawing;
const { parseXml } = req(32);
const { drawStill, describeDoc, startDrawing } = req(47);
const HEX = /^#[0-9a-fA-F]{6}$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const own = (o, k) => isObj(o) && Object.hasOwn(o, k);
const BASE = [['ink', 'surface', 4.5], ['muted', 'surface', 4.5], ['success', 'surface', 4.5], ['warning', 'surface', 4.5], ['danger', 'surface', 4.5]];
const TEXT_TAGS = new Set(['text', 'tspan', 'textPath']);
function contrast(a, b) {
const lum = (hex) => {
if (!HEX.test(String(hex))) return null;
const c = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const x = lum(a); const y = lum(b);
return x === null || y === null ? null : (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function themeRoles(doc, name) {
const t = doc?.themes?.[name];
if (!isObj(t)) return null;
const base = t.extends && isObj(doc.themes[t.extends]) ? doc.themes[t.extends].colorRoles : null;
return isObj(t.colorRoles) || isObj(base) ? { ...(isObj(base) ? base : {}), ...(isObj(t.colorRoles) ? t.colorRoles : {}) } : null;
}
const docsOf = (exp) => [exp?.doc, ...Object.values(exp?.scenes || {}).map(s => s?.doc), ...Object.values(exp?.blocks || {}).map(b => b?.doc), exp?.shell?.doc];
const ownersOf = (exp) => [...Object.values(exp?.scenes || {}), ...Object.values(exp?.blocks || {}), exp?.shell].filter(isObj);
const richText = (exp) => own(exp?.doc?.addons, 'rich-text');
const textStyles = (exp) => ({ strong: {}, emphasis: {}, ...(isObj(exp?.doc?.addons?.['rich-text']?.styles) ? exp.doc.addons['rich-text'].styles : {}) });
function textRoles(exp) {
const roles = new Set(); let all = false;
const styles = textStyles(exp);
const styleRole = (s) => (typeof s?.colorRole === 'string' ? s.colorRole : 'ink');
const marks = (n) => String(n.attrs?.['data-hsvg-color'] || '').trim().split(/\s+/).filter(Boolean).map(p => (p.includes(':') ? p.slice(p.indexOf(':') + 1) : p));
for (const o of ownersOf(exp)) {
const markedText = new Set();
const ns = o.doc?.kind === 'component' && typeof o.doc.id === 'string' ? o.doc.id + '__' : null;
for (const d of Object.values(isObj(o.drawings) ? o.drawings : {})) {
if (typeof d?.text !== 'string') continue;
let root;
try { root = parseXml(d.text); } catch { all = true; continue; }
const walk = (n) => {
if (!n?.name) return [false, false];
let text = TEXT_TAGS.has(n.name); let marked = false;
for (const c of n.children || []) { const [t, m] = walk(c); text ||= t; marked ||= m; }
const named = marks(n);
if (text && named.length) { for (const r of named) roles.add(r); marked = true; }
const ts = n.attrs?.['data-hsvg-text-style'];
if (TEXT_TAGS.has(n.name) && typeof ts === 'string' && own(styles, ts)) roles.add(styleRole(styles[ts]));
const id = n.attrs?.id;
if (marked && typeof id === 'string') markedText.add(ns && id.startsWith(ns) ? id.slice(ns.length) : id);
return [text, marked];
};
walk(root);
}
for (const bd of Array.isArray(o.doc?.bindings) ? o.doc.bindings : []) {
if (isObj(bd) && 'color' in bd && (bd.as ?? 'marked') === 'marked' && markedText.has(bd.target)) all = true;
}
}
const docs = docsOf(exp);
if (richText(exp)) for (const s of Object.values(styles)) roles.add(styleRole(s));
const widgets = isObj(exp?.doc?.addons?.widgets) && Object.keys(exp.doc.addons.widgets).length > 0;
if (widgets) for (const r of ['ink', 'muted', 'on-accent']) roles.add(r);
if (docs.some(d => Array.isArray(d?.needs) && d.needs.some(n => n === 'lines' || (typeof n === 'string' && n.startsWith('lines@'))))) roles.add('ink');
const focus = widgets || docs.some(d => isObj(d?.controls) && Object.keys(d.controls).length > 0);
return { roles, all, focus };
}
function pairsOf(exp, roles, painted = new Set()) {
const rules = docsOf(exp).flatMap(d => (Array.isArray(d?.rules) ? d.rules : [])).filter(r => r?.kind === 'contrast' && typeof r.ratio === 'number' && r.ratio > 0);
const text = Math.max(4.5, ...rules.filter(r => r.against === undefined).map(r => r.ratio));
const out = BASE.map(p => [...p, 'text']);
for (const r of Object.keys(roles)) if (r.startsWith('on-') && own(roles, r.slice(3))) out.push([r, r.slice(3), 4.5, 'text']);
for (const r of painted) if (own(roles, r) && r !== 'surface' && !(r.startsWith('on-') && own(roles, r.slice(3)))) out.push([r, 'surface', 4.5, 'text']);
if (richText(exp)) {
for (const s of Object.values(textStyles(exp))) {
const ink = typeof s?.colorRole === 'string' ? s.colorRole : 'ink';
out.push([ink, 'surface', text, 'text']);
if (typeof s?.highlightRole === 'string') out.push([ink, s.highlightRole, text, 'text']);
}
}
out.push([own(roles, 'accent-2') ? 'accent-2' : 'accent', 'surface', 3, 'focus']);
for (const r of rules) {
const m = /^color:(.+)$/.exec(typeof r.subject === 'string' ? r.subject : '');
if (m && typeof r.against === 'string') out.push([m[1], r.against.replace(/^color:/, ''), r.ratio, 'rule']);
}
const most = new Map();
for (const [a, b, n, why] of out) { const k = `${a}\n${b}\n${why}`; most.set(k, Math.max(n, most.get(k) ?? 0)); }
return [...most].map(([k, n]) => { const [a, b, why] = k.split('\n'); return [a, b, n, why]; });
}
function hostColors(exp, colors, theme) {
const doc = exp?.doc || {};
const warn = (code, message, extra = {}) => ({ roles: null, dropped: [], refused: true, warnings: [{ code, message, source: 'host', ...extra }] });
if (!isObj(colors)) return warn('W-HOST-COLOR-VALUE', `colors is an object of colour roles, such as {accent: '#d84315'}; it is ${colors === null ? 'null' : Array.isArray(colors) ? 'a list' : typeof colors}. The author's colours stay.`);
const names = theme !== undefined && theme !== null ? [theme] : Object.keys(isObj(doc.themes) ? doc.themes : {});
const themes = names.map(n => [n, themeRoles(doc, n)]).filter(([, r]) => r);
const known = new Set(themes.flatMap(([, r]) => Object.keys(r)));
for (const [role, value] of Object.entries(colors)) {
if (!known.has(role)) return warn('W-HOST-COLOR-VALUE', `${JSON.stringify(role)} is not one of the experience's colour roles (${[...known].join(', ') || 'it has none'}). The author's colours stay.`, { role });
if (typeof value !== 'string' || !HEX.test(value)) return warn('W-HOST-COLOR-VALUE', `${role}: ${JSON.stringify(value)} is not a six-digit hex colour such as #d84315. The author's colours stay.`, { role, value });
}
const paints = textRoles(exp);
const counts = ([a, , , why]) => why === 'rule' || (why === 'focus' ? paints.focus : paints.all || paints.roles.has(a));
const firstFail = (kept) => {
for (const [name, roles] of themes) {
const merged = { ...roles, ...kept };
for (const p of pairsOf(exp, merged, paints.roles)) {
const [a, b, need] = p;
if ((!own(kept, a) && !own(kept, b)) || !counts(p)) continue;
const ratio = contrast(merged[a], merged[b]);
if (ratio !== null && ratio < need) return { pair: `${a} on ${b}`, role: own(kept, a) ? a : b, theme: name, ratio: Math.floor(ratio * 100) / 100, need };
}
}
return null;
};
const kept = { ...colors }; const warnings = [];
for (let f = firstFail(kept); f; f = firstFail(kept)) {
delete kept[f.role];
warnings.push({ code: 'W-HOST-COLOR-CONTRAST', message: `${f.role} is not used: ${f.pair} is ${f.ratio.toFixed(2)}:1 in theme ${f.theme}, under ${f.need}:1 (7.7). The other host colours apply.`, source: 'host', ...f });
}
return { roles: Object.keys(kept).length ? kept : null, dropped: warnings.map(w => w.role), warnings };
}
const PAINTS = { fill: 'fill', stroke: 'stroke' };
const stable = (v) => (Array.isArray(v) ? `[${v.map(stable).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${stable(v[k])}`).join(',')}}` : JSON.stringify(v));
function onlyColours(a, b) {
const rest = (t) => { const { colorRoles, extends: from, ...o } = t && typeof t === 'object' ? t : {}; return stable(o); };
return rest(a) === rest(b);
}
function recolorDrawing(d, { theme, colors = null }) {
const was = { theme: d.opts.theme, colors: d.opts.colors };
d.opts.theme = theme; d.opts.colors = colors;
const next = d.themeOf();
if (!onlyColours(d.theme, next)) { d.opts.theme = was.theme; d.opts.colors = was.colors; return false; }
d.theme = next;
const roles = next.colorRoles || {};
const seen = new Set();
const walk = (n) => {
if (!n?.name || seen.has(n)) return;
seen.add(n);
const r = n.attrs['data-hsvg-color'];
if (r && n.base) for (const part of r.trim().split(/\s+/)) {
const [paint, role] = part.includes(':') ? part.split(':') : ['fill', part];
const attr = PAINTS[paint];
if (!attr) continue;
const v = typeof role === 'string' && Object.hasOwn(roles, role) && roles[role] ? roles[role] : n.base[attr];
d.set(n, attr, v);
if (n.motionBase && attr in n.motionBase) { n.motionBase[attr] = v; n.touched = false; }
}
n.children.forEach(walk);
if (n.iconDrawn?.kids && n.iconDrawn.kids !== n.children) n.iconDrawn.kids.forEach(walk);
};
for (const f of Object.values(d.frames)) walk(f.root);
walk(d.root);
return true;
}
function attach({ state, exp, theme, checked, paint, relayout, box, experience, options, language, modules, capabilities }) {
const noTheme = (p) => JSON.stringify(p, (k, v) => (k === 'theme' ? undefined : v));
const recolour = () => {
const d = state.drawing;
if (!d || !recolorDrawing(d, { theme: state.picks.experience.theme, colors: state.colors || null })) return false;
d.opts.picks = state.picks;
paint();
state.input?.sync();
state.widgets?.sync();
state.captions?.sync?.();
return true;
};
state.recolour = (was, next) => noTheme(was) === noTheme(next) && recolour();
const host = state.host;
const off = () => state.destroyed || state.stopped;
host.colors = (set) => {
if (off()) return null;
let hc = { roles: null, dropped: [] };
if (set === null || set === undefined) state.colors = state.colorCheck = null;
else if ((hc = checked(set)).refused) return { roles: state.colors ? { ...state.colors } : null, dropped: [], refused: true };
if (!recolour()) relayout(true, true);
return { roles: hc.roles ? { ...hc.roles } : null, dropped: [...hc.dropped] };
};
host.still = ({ inputs = null, colors: set, size = null } = {}) => {
if (off()) return null;
const none = { roles: null, dropped: [], warnings: [] };
const hc = set === undefined ? { ...(state.colorCheck || none), roles: state.colors || null } : set === null ? none : hostColors(exp, set, theme);
const b = size || box();
const { svg } = drawStill(experience, { inputs, theme: theme ?? null, colors: hc.roles, size: b.width > 0 && b.height > 0 ? b : null, options, language, modules, capabilities });
return { svg, roles: hc.roles ? { ...hc.roles } : null, dropped: [...hc.dropped], warnings: hc.warnings };
};
host.describe = () => describeDoc(exp.doc.id, exp.doc, startDrawing(exp));
}
hostColors.attach = attach;


};
defs[47] = function (exp) { 'use strict'; // engine/v2/src/still.mjs
exp.withStartValues = withStartValues; exp.drawStill = drawStill; exp.colorRoleNames = colorRoleNames; exp.describeDoc = describeDoc; exp.startDrawing = startDrawing;
const { Player } = req(5);
const { Drawing, narrowLayouts } = req(31);
const { checkValue, checkContent } = req(6);
const { chooseLayout, activeShape, shapeMapsOf, aspectsOf, directionOf, inputPicks, picksFor, pickedLayout } = req(17);
const { parseXml } = req(32);
const { moveControls } = req(25);
const fault = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const num = (s) => (NUMBER.test(s) ? Number(s) : null);
function withStartValues(exp, inputs) {
const names = Object.keys(inputs || {});
if (!names.length) return exp;
const decls = isObj(exp.doc.inputs) ? exp.doc.inputs : {};
const doc = { ...exp.doc, inputs: { ...decls } };
for (const name of names) {
const d = Object.hasOwn(decls, name) ? decls[name] : null;
if (!isObj(d) || d.kind === 'trigger') throw fault('E-REF-UNKNOWN', `${name} is not a knob or content field (${Object.keys(decls).join(', ') || 'none is declared'})`);
const v = inputs[name];
const wrong = d.kind === 'content' ? checkContent(d, v) : checkValue(d, v);
if (wrong) throw fault(wrong[0], `${name}: ${wrong[1]}`);
doc.inputs[name] = { ...d, initial: structuredClone(v) };
}
return { ...exp, doc };
}
function drawStill(exp, { inputs = null, theme = null, colors = null, size = null, options = {}, language = null, modules = null, capabilities = {} } = {}) {
const e = withStartValues(exp, inputs);
if (theme != null && !Object.hasOwn(e.doc.themes || {}, theme)) throw fault('E-AXIS-INPUT', `theme ${JSON.stringify(theme)} is not one of the experience's themes (${Object.keys(e.doc.themes || {}).join(', ') || 'it declares none'})`);
const space = size && Number(size.width) > 0 && Number(size.height) > 0 ? { width: Number(size.width), height: Number(size.height) } : null;
let player;
try { player = new Player(e, { capabilities, modules, options, wallClock: () => Date.now() }); } catch (err) { throw fault(err?.code || 'E-HOST-ERROR', err?.message || String(err)); }
if (language) player.state.ambient.language = language;
const hostSet = theme != null ? { theme } : {}; const hostDefault = {};
for (const a of player.exp.doc.axes || []) {
const id = a?.id ?? a?.axis;
if ((a?.axis !== 'language' && a?.axis !== 'theme') || player.options?.[id] === undefined) continue;
(Object.hasOwn(options || {}, id) ? hostSet : hostDefault)[a.axis] ??= player.options[id];
}
if (language) { delete hostSet.language; delete hostDefault.language; }
const hostLanguage = hostSet.language ?? hostDefault.language;
if (hostLanguage !== undefined) player.state.ambient.language = hostLanguage;
if (space) player.setSize({ ...space, shape: activeShape({ ...space, direction: directionOf(player.exp.doc, player.state.ambient?.language) }, shapeMapsOf(null, player.exp.doc)) });
const started = player.start();
if (!started.ok || !player.scene) throw fault(started.fault?.code || 'E-HOST-ERROR', started.fault?.message || 'the experience did not start', { address: started.fault?.address ?? null });
const readPicks = () => {
const blocks = Object.keys(player.state.blocks).map(a => [a, player.def(a)]).filter(([, d]) => d?.axes);
const p = inputPicks(blocks, (a, n) => player.read(a, n));
p.experience = { ...hostDefault, ...p.experience, ...hostSet };
for (const axis of Object.keys(hostSet)) for (const b of Object.values(p.blocks)) delete b[axis];
return p;
};
let picks = readPicks();
if (picks.bad.length) { const b = picks.bad[0]; throw fault('E-AXIS-INPUT', `axis ${b.id}: ${JSON.stringify(b.value)} is not one of its options (${b.options.join(', ')})`, { address: b.address }); }
const lang = picks.experience.language;
if (lang && lang !== player.state.ambient.language) {
const r = player.setLanguage(lang);
if (!r.ok) throw fault(r.fault?.code || 'E-HOST-ERROR', r.fault?.message || 'the language did not apply');
picks = readPicks();
}
const memory = {};
const choose = (address, block, sp) => {
const maps = shapeMapsOf(block?.doc, player.exp.doc);
const layouts = narrowLayouts(block?.doc?.layouts, player.exp.doc, block?.doc);
const input = pickedLayout(layouts, picksFor(picks, address), maps);
const c = chooseLayout(layouts, sp && { ...sp, direction: directionOf(player.exp.doc, player.state.ambient?.language) }, { input, aspectOf: aspectsOf(block), maps });
if (c.id != null) memory[address] = c.id;
return c.id;
};
const d = new Drawing(player, { layouts: memory, picks, theme: picks.experience.theme, colors: colors || null, mover: moveControls });
const shellId = player.shellId;
if (shellId) {
d.mountShell(shellId, choose(shellId, player.exp.shell, space), space);
const st = d.stageSpace();
d.mountStage(player.scene, choose(player.scene, player.exp.scenes[player.scene], st || space), null, st);
} else d.mountScene(player.scene, choose(player.scene, player.exp.scenes[player.scene], space), space);
if (!d.root) throw fault('E-HOST-ERROR', `the scene ${player.scene} has no drawing`);
player.takeDirty?.();
player.bindingPhase(() => d.paint());
const v = d.layoutValue();
if (JSON.stringify(v) !== JSON.stringify(player.state.ambient.layout ?? null)) {
player.state.ambient.layout = Object.freeze(v);
player.bindingPhase(() => d.paint());
}
const bad = d.faults.find(f => f.code === 'E-EVENT-LOOP');
if (bad) throw fault(bad.code, bad.message, { address: bad.address ?? null });
startLooks(player, d);
return { svg: plainSvg(d, space), scene: player.scene, layout: memory[player.scene] ?? null };
}
const LOOKS = ['disabled', 'pressed', 'selected', 'focus', 'hover', 'idle'];
function startLooks(player, d) {
for (const [addr, f] of Object.entries(d.frames)) {
for (const [cid, c] of Object.entries(player.def(addr)?.controls || {})) {
const targets = c?.kind === 'choice' ? Object.entries(c.options || {}).map(([o, x]) => [x?.target, o]) : [[c?.target]];
for (const [t, option] of targets) {
const lk = (f.byLocal.get(t)?.children || []).filter(n => n.name && LOOKS.includes(n.attrs['data-hsvg-variant']));
if (!lk.length) continue;
let selected = false;
try { selected = c.kind === 'toggle' ? player.read(addr, c.value) === true : c.kind === 'choice' && JSON.stringify(player.optionValue(addr, c, c.options[option])) === JSON.stringify(player.controlValue(addr, cid)); } catch { selected = false; }
const want = { disabled: !player.controlEnabled(addr, cid, option), selected, idle: true };
const has = new Set(lk.map(n => n.attrs['data-hsvg-variant']));
const pick = LOOKS.find(l => want[l] && has.has(l)) || 'idle';
for (const n of lk) d.set(n, 'display', n.attrs['data-hsvg-variant'] === pick ? undefined : 'none');
}
}
}
}
function plainSvg(d, space) {
const strip = (n) => {
if (!n.name) return { text: n.text };
const attrs = {}; const order = [];
for (const k of n.attrOrder) if (k in n.attrs && !/^data-(hsvg|player)-/.test(k)) { attrs[k] = n.attrs[k]; order.push(k); }
return { name: n.name, attrs, attrOrder: order, children: n.children.map(strip) };
};
const root = strip(d.root);
const put = (k, v) => { if (!(k in root.attrs)) root.attrOrder.push(k); root.attrs[k] = v; };
if (!('xmlns' in root.attrs)) { root.attrOrder.unshift('xmlns'); root.attrs.xmlns = 'http://www.w3.org/2000/svg'; }
if (space) { put('width', String(space.width)); put('height', String(space.height)); }
return d.serialize(root);
}
const viewBoxOf = (v) => {
if (typeof v !== 'string') return null;
const parts = v.trim().split(/[\s,]+/);
if (parts.length !== 4) return null;
const out = parts.map(num);
return out.every(x => x !== null) ? out : null;
};
const lengthOf = (v) => (typeof v === 'string' ? num(v.trim().replace(/px$/, '')) : null);
function colorRoleNames(doc) {
const out = []; const seen = new Set();
const themes = isObj(doc?.themes) ? doc.themes : {};
for (const t of Object.values(themes)) {
if (!isObj(t)) continue;
const base = typeof t.extends === 'string' && isObj(themes[t.extends]) && isObj(themes[t.extends].colorRoles) ? themes[t.extends].colorRoles : null;
const own = isObj(t.colorRoles) ? t.colorRoles : null;
if (!base && !own) continue;
for (const k of Object.keys({ ...(base || {}), ...(own || {}) })) if (!seen.has(k)) { seen.add(k); out.push(k); }
}
return out;
}
function describeDoc(name, doc, drawingText, minPlayer = null) {
const out = { name, version: typeof doc?.about?.version === 'string' ? doc.about.version : null };
if (typeof minPlayer === 'string') out.minPlayer = minPlayer;
let attrs = {};
try { attrs = typeof drawingText === 'string' ? parseXml(drawingText).attrs : {}; } catch { attrs = {}; }
const box = viewBoxOf(attrs.viewBox);
const w = lengthOf(attrs.width); const h = lengthOf(attrs.height);
out.viewBox = box;
out.size = w !== null && h !== null ? { width: w, height: h } : box ? { width: box[2], height: box[3] } : null;
const decls = isObj(doc?.inputs) ? doc.inputs : {};
out.inputs = Object.entries(decls).filter(([, d]) => isObj(d) && d.kind !== 'trigger').map(([n, d]) => ({
name: n,
type: typeof d.type === 'string' ? d.type : null,
start: d.initial === undefined ? null : structuredClone(d.initial),
min: typeof d.minimum === 'number' ? d.minimum : null,
max: typeof d.maximum === 'number' ? d.maximum : null,
}));
out.outputs = Object.entries(isObj(doc?.outputs) ? doc.outputs : {}).filter(([, o]) => o?.kind === 'event' || o?.kind === 'record').map(([n]) => n);
out.roles = colorRoleNames(doc);
return out;
}
function startDrawing(exp) {
const sc = exp?.scenes?.[exp?.doc?.story?.start];
const ds = sc?.drawings || {};
return (ds.main || Object.values(ds)[0])?.text ?? null;
}


};
defs[48] = function (exp) { 'use strict'; // engine/v2/src/on-demand.mjs
exp.assetNeeds = assetNeeds; exp.assetAddons = assetAddons; exp.usesSound = usesSound; exp.usesIdleLoops = usesIdleLoops; exp.usesDrags = usesDrags;
const { channelOf } = req(7);
const ON_DEMAND = Object.freeze(['effects', 'physics']);
const addonFile = (id, version) => `${id}-${version}.mjs`;
const DIGEST = /^sha256:[0-9a-f]{64}$/;
const VERSION = /^\d+\.\d+\.\d+$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fault = (code, message) => Object.assign(new Error(message), { code });
function assetNeeds(files) {
const out = new Set();
for (const [p, text] of Object.entries(files)) {
if (!p.endsWith('.json')) continue;
let doc; try { doc = JSON.parse(text); } catch { continue; }
if (isObj(doc) && Array.isArray(doc.needs)) for (const n of doc.needs) out.add(n);
}
return [...out];
}
function assetAddons(needs, doc) {
const pins = isObj(doc?.about?.trust?.pins) ? doc.about.trust.pins : {};
const out = [];
for (const n of [...new Set(needs)].sort()) {
if (typeof n !== 'string' || !ON_DEMAND.includes(n)) {
throw fault('E-ASSET', `an asset names in needs only a capability that loads on demand (${ON_DEMAND.join(', ')}); ${JSON.stringify(n)} is not one: it is a module, an outside add-on, or a capability that needs a host port, a grant or code in the core. Pack it as an experience`);
}
const named = Object.keys(pins).filter(k => k.startsWith(`${n}@`));
if (named.length !== 1) throw fault('E-ASSET', named.length ? `about.trust.pins pins ${n} ${named.length} times (${named.join(', ')}): pin one version` : `needs names ${n}, but about.trust.pins does not pin it: pack --asset writes "${n}@<version>": "sha256:..."`);
const version = named[0].slice(n.length + 1);
const digest = pins[named[0]];
if (!VERSION.test(version)) throw fault('E-ASSET', `the pin ${named[0]} has no version major.minor.patch`);
if (typeof digest !== 'string' || !DIGEST.test(digest)) throw fault('E-ASSET', `the pin ${named[0]} is not "sha256:" and 64 lower-case hex digits`);
out.push({ id: n, version, pinned: named[0], digest });
}
return out;
}
function usesSound(docs) {
for (const doc of docs) {
if (!isObj(doc)) continue;
if (isObj(doc.audioSynths) && Object.keys(doc.audioSynths).length) return true;
if (isObj(doc.resources) && Object.values(doc.resources).some(r => r?.kind === 'sound')) return true;
}
return false;
}
const docsOf = (files) => Object.entries(files).filter(([p]) => p.endsWith('.json')).flatMap(([, text]) => { try { return [JSON.parse(text)]; } catch { return []; } });
const assetUsesSound = (files) => usesSound(docsOf(files));
const IDLE_CHANNEL = /^(translate-[xy]|rotate|skew|scale(-[xy])?|opacity)$/;
const idleTrack = (t) => IDLE_CHANNEL.test(channelOf(t) || '') && Array.isArray(t.keys) && t.keys.length > 0 && t.keys.every(k => typeof k?.[1] === 'number');
function usesIdleLoops(docs) {
for (const doc of docs) {
for (const c of isObj(doc) && isObj(doc.clips) ? Object.values(doc.clips) : []) {
if (isObj(c) && c.durationMs > 0 && (c.loop === true || c.loop >= 2) && !c.markers?.length && Array.isArray(c.tracks) && c.tracks.length && c.tracks.every(idleTrack)) return true;
}
}
return false;
}
const assetUsesIdleLoops = (files) => usesIdleLoops(docsOf(files));
const turns = (d) => isObj(d) && isObj(d.controls) && Object.values(d.controls).some(c => c?.kind === 'slider' || c?.kind === 'dial');
const usesMotionPart = (docs) => usesIdleLoops(docs) || docs.some(turns);
const assetUsesMotionPart = (files) => usesMotionPart(docsOf(files));
const DRAGGED = ['slider', 'dial', 'drag'];
function usesDrags(docs) {
return docs.some(doc => isObj(doc) && isObj(doc.controls) && Object.values(doc.controls).some(c => DRAGGED.includes(c?.kind)));
}
const assetUsesDrags = (files) => usesDrags(docsOf(files));

exp.ON_DEMAND = ON_DEMAND; exp.addonFile = addonFile; exp.assetUsesSound = assetUsesSound; exp.assetUsesIdleLoops = assetUsesIdleLoops; exp.usesMotionPart = usesMotionPart; exp.assetUsesMotionPart = assetUsesMotionPart; exp.assetUsesDrags = assetUsesDrags;
};
defs[49] = function (exp) { 'use strict'; // engine/v2/web/on-demand-web.mjs
exp.loadAddons = loadAddons;
const { sha256 } = req(22);
const { addonFile } = req(48);
const fault = (code, message) => Object.assign(new Error(message), { code });
const loaded = new Map();
const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function digestOf(bytes) {
const subtle = globalThis.crypto?.subtle;
return subtle ? `sha256:${hex(await subtle.digest('SHA-256', bytes))}` : sha256(bytes);
}
async function importBytes(bytes) {
const blob = typeof Blob === 'function' && typeof URL.createObjectURL === 'function' && typeof document !== 'undefined';
let url;
if (blob) url = URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }));
else { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); url = `data:text/javascript;base64,${btoa(s)}`; }
try { return await import(url); } finally { if (blob) URL.revokeObjectURL(url); }
}
async function loadOne({ id, version, pinned, digest }, base) {
let url;
try { url = new URL(addonFile(id, version), base); } catch { throw fault('E-ADDON-MISSING', `the add-on address ${String(base)} is not an address`); }
let bytes;
try {
const r = await fetch(url);
if (!r.ok) throw new Error(`${r.status}`);
bytes = new Uint8Array(await r.arrayBuffer());
} catch (e) {
throw fault('E-ADDON-MISSING', `the HyperSVG needs ${pinned}, but its module cannot be loaded from ${url.href} (${e.message}): serve ${addonFile(id, version)} at the add-on address`);
}
const got = await digestOf(bytes);
if (got !== digest) throw fault('E-ADDON-DIGEST', `the module ${url.href} is ${got}, not the pinned ${pinned} ${digest}: serve the reviewed file, or pack the HyperSVG again against the module the page serves`);
let rec;
try { rec = (await importBytes(bytes)).default; } catch (e) { throw fault('E-ADDON-MISSING', `the module of ${pinned} matched its pin, but the page does not let it run (${e.message}): a page with a Content Security Policy allows blob: in script-src`); }
if (!rec || rec.id !== id || typeof rec.install !== 'function' || rec.attach !== undefined) throw fault('E-ADDON-DIGEST', `the module of ${pinned} is not the ${id} capability (a capability loaded on demand has an install and no page part)`);
return rec;
}
function loadAddons(list, base) {
return Promise.all(list.map((a) => {
const key = `${String(base)}\n${a.pinned}\n${a.digest}`;
if (!loaded.has(key)) loaded.set(key, loadOne(a, base).catch((e) => { loaded.delete(key); throw e; }));
return loaded.get(key);
}));
}


};
defs[50] = function (exp) { 'use strict'; // engine/v2/web/aspect-web.mjs
exp.viewBoxSize = viewBoxSize; exp.fitToViewBox = fitToViewBox; exp.fitted = fitted;
function viewBoxSize(svgText) {
const m = /\bviewBox\s*=\s*["']\s*[-\d.eE+]+[\s,]+[-\d.eE+]+[\s,]+([\d.eE+]+)[\s,]+([\d.eE+]+)\s*["']/.exec(String(svgText ?? ''));
if (!m) return null;
const w = Number(m[1]); const h = Number(m[2]);
return w > 0 && h > 0 && Number.isFinite(w) && Number.isFinite(h) ? [w, h] : null;
}
function fitToViewBox(element, asset) {
if (!element?.style) return null;
const { style } = element;
const was = { display: style.display, aspectRatio: style.aspectRatio, minHeight: style.minHeight };
const css = globalThis.getComputedStyle?.(element);
if (css?.display === 'inline') style.display = 'block';
const size = viewBoxSize(asset?.files?.[asset.drawing]);
if (size && !element.clientHeight && !style.aspectRatio) style.aspectRatio = `${size[0]} / ${size[1]}`;
if (css && !style.minHeight && !parseFloat(css.minHeight) && (style.aspectRatio || css.aspectRatio !== 'auto')) style.minHeight = '0';
if (Object.keys(was).every(k => style[k] === was[k])) return null;
return () => Object.assign(style, was);
}
function fitted(element, asset, mountIt) {
const undo = fitToViewBox(element, asset);
try { return mountIt(); } catch (e) { undo?.(); throw e; }
}


};
defs[51] = function (exp) { 'use strict'; // engine/v2/web/lazy-web.mjs
exp.whenSeen = whenSeen; exp.isLazy = isLazy;
const NEAR = '200px';
function whenSeen(element, go) {
const IO = globalThis.IntersectionObserver;
if (typeof IO !== 'function') { go(); return () => {}; }
let watch = new IO((entries) => {
if (!watch || !entries.some(e => e.isIntersecting)) return;
stop(); go();
}, { rootMargin: NEAR });
const stop = () => { watch?.disconnect(); watch = null; };
watch.observe(element);
return stop;
}
function isLazy(loading) {
if (loading === null || loading === undefined || loading === 'eager') return false;
if (loading === 'lazy') return true;
throw Object.assign(new TypeError(`loading is 'lazy' or 'eager', not ${JSON.stringify(loading)}`), { code: 'E-TYPE' });
}

exp.NEAR = NEAR;
};
defs[52] = function (exp) { 'use strict'; // engine/v2/web/controls-web.mjs
exp.pointerOnly = pointerOnly;
function pointerOnly(controls) {
if (controls === null || controls === undefined || controls === 'all') return false;
if (controls === 'pointer-only') return true;
throw Object.assign(new TypeError(`controls is 'pointer-only' or 'all', not ${JSON.stringify(controls)}`), { code: 'E-TYPE' });
}


};
defs[53] = function (exp) { 'use strict'; // engine/v2/src/repack.mjs
exp.repack = repack;
const { makeAsset } = req(23);
const { FORMAT } = req(9);
const no = (message) => { const e = new Error(`repack: ${message}`); e.code = 'E-ASSET'; throw e; };
const normal = (p) => { const out = []; for (const s of p.split('/')) { if (s === '..') out.pop(); else if (s && s !== '.') out.push(s); } return out.join('/'); };
function repack(files) {
if (!files || typeof files !== 'object' || Array.isArray(files)) no('files maps each member path to its text');
for (const [p, t] of Object.entries(files)) if (typeof t !== 'string') no(`${p} is not text`);
let doc;
try { doc = JSON.parse(files['experience.json']); } catch { no('there is no experience.json, or it is not JSON'); }
const id = doc?.id;
if (typeof id !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id)) no(`the experience id ${JSON.stringify(id)} cannot name a file`);
const sceneFile = doc.story?.scenes?.[doc.story?.start];
let scene = null;
try { scene = typeof sceneFile === 'string' ? JSON.parse(files[normal(sceneFile)]) : null; } catch {   }
if (typeof scene?.drawing !== 'string') no('its start scene has no drawing to show');
const dir = normal(sceneFile).split('/').slice(0, -1).join('/');
const drawing = normal(dir ? `${dir}/${scene.drawing}` : scene.drawing);
const sorted = Object.fromEntries(Object.keys(files).sort().map(p => [p, files[p]]));
const svg = makeAsset({ id, drawing, files: sorted });
const bytes = new TextEncoder().encode(svg).length;
if (bytes > FORMAT.dataBytesEach) no(`the HyperSVG would be ${bytes} bytes, more than dataBytesEach (${FORMAT.dataBytesEach})`);
return svg;
}


};
defs[54] = function (exp) { 'use strict'; // engine/v2/src/still-asset.mjs
exp.describe = describe; exp.stillOf = stillOf;
const { readAsset } = req(23);
const { readExperience } = req(26);
const { loadAsset } = req(55);
const { withUsedGrants } = req(28);
const { assetSafety } = req(40);
const { hostColors } = req(46);
const { FORMAT } = req(9);
const { drawStill, describeDoc } = req(47);
const fault = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
const TEXT = /\.(json|svg|csv|txt|vtt)$/;
const textOf = (asset) => (typeof asset === 'string' ? asset : asset instanceof ArrayBuffer ? new TextDecoder().decode(new Uint8Array(asset)) : asset instanceof Uint8Array ? new TextDecoder().decode(asset) : null);
const read = (asset) => {
const text = textOf(asset);
if (text === null) throw fault('E-ASSET', 'a HyperSVG is text or its bytes');
return readAsset(text, { maxBytes: FORMAT.dataBytesEach });
};
function describe(asset) {
const a = read(asset);
let doc;
try { doc = JSON.parse(a.files['experience.json']); } catch { throw fault('E-ASSET', 'the asset has no experience.json'); }
return describeDoc(a.id, doc, a.files[a.drawing], a.minPlayer ?? null);
}
function stillOf(asset, { inputs = {}, colors = null, theme = null, size = null, options = {}, language = null, schemas = null, modules = null } = {}) {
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


};
defs[55] = function (exp) { 'use strict'; // engine/v2/src/load-asset.mjs
exp.loadAsset = loadAsset;
const { withUsedGrants } = req(28);
const { parseStrict } = req(27);
const { raisedLimits } = req(9);
const { CHECKERS, raiseSchemas, undeclaredImages } = req(56);
const { readExperience } = req(26);
const OUTSIDE_PIN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*\.[a-z][a-z0-9]*(-[a-z0-9]+)*@/;
function loadAsset(source, schemas) {
let raised = {};
let top = null;
try { top = parseStrict(source.read('experience.json') ?? '{}'); raised = raisedLimits([top]); } catch {   }
const diags = [];
const pins = top?.about?.trust?.pins;
for (const pinned of Object.keys(pins && typeof pins === 'object' ? pins : {})) if (OUTSIDE_PIN.test(pinned)) diags.push({ file: 'experience.json', code: 'E-ASSET', path: `about.trust.pins.${pinned}`, message: 'an asset uses no add-on (2.13)' });
const presets = { expand(doc, file) { diags.push({ file, code: 'E-ASSET', path: 'presets', message: 'an asset uses no add-on preset (2.13)' }); return { doc, diags: [] }; } };
const r = readExperience(source, raiseSchemas(schemas, raised), { checkers: CHECKERS, presets });
diags.push(...r.diags, ...(schemas && r.experience ? undeclaredImages(r.experience) : []));
if (r.experience?.doc) { const g = withUsedGrants(r.experience); r.experience.derivedGrants = g.derived; if (Object.keys(g.derived).length) r.experience.doc.grants = g.grants; }
return { ...r, ok: !diags.some(d => d.code.startsWith('E-')), diags };
}


};
defs[56] = function (exp) { 'use strict'; // engine/v2/src/load-checks.mjs
exp.raiseSchemas = raiseSchemas; exp.undeclaredImages = undeclaredImages; exp.checkCells = checkCells;
const { makeDocumentChecker } = req(57);
const { checkDrawing } = req(60);
const { experienceResources } = req(12);
const { SVG_LIMIT } = req(61);
const { checkValue } = req(6);
const CHECKERS = Object.freeze({ makeDocumentChecker, checkDrawing, checkCells });
const LIMIT_KEYWORDS = ['maxItems', 'maxLength', 'maxProperties', 'maximum'];
function raiseSchemas(schemas, raised) {
if (!schemas || !Object.keys(raised).length) return schemas;
const out = structuredClone(schemas);
(function walk(node) {
if (Array.isArray(node)) { node.forEach(walk); return; }
if (!node || typeof node !== 'object') return;
const id = node['x-hsvg-limit'];
if (id in raised) for (const k of LIMIT_KEYWORDS) if (typeof node[k] === 'number') node[k] = raised[id];
Object.values(node).forEach(walk);
})(out);
for (const [id, v] of Object.entries(raised)) if (SVG_LIMIT[id] && out.drawing?.limits) out.drawing.limits[SVG_LIMIT[id]] = v;
return out;
}
const IMAGE_HREF = /<image\b[^>]*?\s(?:xlink:)?href\s*=\s*(["'])([^"']*)\1/g;
function undeclaredImages(e) {
const declared = new Set(experienceResources(e).filter(r => r.kind === 'image').map(r => r.path));
const out = [];
const seen = new Set();
for (const owner of [e.shell, ...Object.values(e.scenes || {}), ...Object.values(e.blocks || {})]) {
for (const d of Object.values(owner?.drawings || {})) {
if (!d?.text || seen.has(d.file)) continue;
seen.add(d.file);
const dir = String(d.file || '').split('/').slice(0, -1);
for (const [, , href] of d.text.matchAll(IMAGE_HREF)) {
if (/^data:/i.test(href.trim()) || href.startsWith('#')) continue;
const parts = [...dir];
for (const p of href.split('/')) { if (p === '..') parts.pop(); else if (p && p !== '.') parts.push(p); }
if (!declared.has(parts.join('/'))) out.push({ code: 'E-REF-UNKNOWN', file: d.file, path: `<image href="${href}">`, message: `the image ${href} is not a declared image resource: declare it in resources ({"kind": "image", "file": "..."}) or embed it as a data: URI` });
}
}
}
return out;
}
function checkCells(rows, columns, json = true) {
if (!Array.isArray(rows)) throw new Error('a data table is an array of rows');
const names = Object.keys(columns);
rows.forEach((row, ri) => {
const where = `row ${ri + 1}`;
if (row === null || typeof row !== 'object' || Array.isArray(row)) throw new Error(`${where}: a row is an object`);
if (json) {
const extra = Object.keys(row).filter(k => !(k in columns));
const missing = names.filter(k => !(k in row));
if (extra.length || missing.length) throw new Error(`${where}: a row has exactly the declared columns${missing.length ? `; missing ${missing.join(', ')}` : ''}${extra.length ? `; not declared ${extra.join(', ')}` : ''}`);
}
for (const c of names) {
const bad = checkValue(columns[c], row[c]);
if (bad) throw new Error(`${where}, column ${c}: ${bad[1]} (${bad[0]})`);
}
});
return rows;
}

exp.CHECKERS = CHECKERS;
};
defs[57] = function (exp) { 'use strict'; // engine/v2/schema/check-document.mjs
exp.makeDocumentChecker = makeDocumentChecker;
const { parseStrict } = req(27);
const { Validator } = req(58);
const { DRAFT_KINDS, draftUses, withoutCovered } = req(59);
const clone = (o) => JSON.parse(JSON.stringify(o));
const composed = new WeakMap();
function presetInNeeds(n, name) {
return `${n} is a preset: a preset goes in presets, not needs. Remove it from needs and use it as {"presets": [{"use": "${name}@<version>", "as": "<id>", "with": {...}}]} (12.3)`;
}
function clipTimes(doc) {
const out = [];
const clips = doc.clips && typeof doc.clips === 'object' && !Array.isArray(doc.clips) ? doc.clips : {};
for (const [id, c] of Object.entries(clips)) {
if (!c || typeof c !== 'object' || typeof c.durationMs !== 'number') continue;
const at = `/clips/${id}`;
(Array.isArray(c.tracks) ? c.tracks : []).forEach((t, i) => {
let last = -Infinity;
(Array.isArray(t?.keys) ? t.keys : []).forEach((k, j) => {
const ms = Array.isArray(k) ? k[0] : undefined;
if (typeof ms !== 'number') return;
const where = `${at}/tracks/${i}/keys/${j}/0`; const name = `clip ${id}, track ${t.id ?? `#${i}`}`;
if (ms < last) out.push({ code: 'E-RANGE', path: where, message: `${name}: key time ${ms} comes after ${last}; key times rise (6.7)` });
else if (ms > c.durationMs) out.push({ code: 'E-RANGE', path: where, message: `${name}: key time ${ms} is past the clip's durationMs ${c.durationMs} (6.7)` });
last = Math.max(last, ms);
});
});
(Array.isArray(c.markers) ? c.markers : []).forEach((m, j) => {
if (typeof m?.atMs === 'number' && m.atMs > c.durationMs) out.push({ code: 'E-RANGE', path: `${at}/markers/${j}/atMs`, message: `clip ${id}: marker ${m.id ?? `#${j}`} at ${m.atMs} ms is past the clip's durationMs ${c.durationMs} (6.7)` });
});
}
return out;
}
function makeDocumentChecker(schemas) {
const capNames = new Set(Object.keys(schemas.capabilities));
const presetNames = new Set(schemas.presetAddons || []);
const headerKinds = new Set(Object.entries(schemas.kinds).filter(([, s]) => !s['x-hsvg-headerKind']).map(([k]) => k));
function compose(kindName, needs) {
const base = schemas.kinds[kindName];
const used = [...needs].map(c => schemas.capabilities[c]?.['x-hsvg-fills']).filter(Boolean);
const kept = base && typeof base === 'object' ? (composed.get(base) ?? composed.set(base, []).get(base)) : null;
const hit = kept?.find(e => e.used.length === used.length && e.used.every((f, k) => f === used[k]));
if (hit) return hit.schema;
const s = clone(base);
const fills = {};
for (const f of used) Object.assign(fills, f);
const walk = (node) => {
if (!node || typeof node !== 'object') return;
if (Array.isArray(node)) { node.forEach(walk); return; }
const f = node['x-hsvg-fill'];
if (f && fills[f]) {
const keep = { 'x-hsvg-owner': node['x-hsvg-owner'], 'x-hsvg-section': node['x-hsvg-section'] };
for (const k of Object.keys(node)) delete node[k];
Object.assign(node, clone(fills[f]));
for (const [k, v] of Object.entries(keep)) if (v !== undefined) node[k] = v;
return;
}
for (const v of Object.values(node)) walk(v);
};
walk(s);
if (kept && kept.length < 32) kept.push({ used, schema: s });
return s;
}
function needsOf(list, out) {
const unknown = [];
for (const n of Array.isArray(list) ? list : []) {
if (typeof n !== 'string') continue;
if (n.startsWith('font:')) continue;
const name = n.includes('@') ? n.slice(0, n.indexOf('@')) : n;
const kind = schemas.capabilities[name]?.['x-hsvg-kind'];
if (n.includes('@') && capNames.has(name) && kind !== 'module' && kind !== 'addon') unknown.push(n);
else if (!n.includes('@') && kind === 'addon') unknown.push(n);
else if (capNames.has(name)) out.add(name); else unknown.push(n);
}
return unknown;
}
function check(input, ctx = {}) {
const diags = [];
let doc = input;
if (typeof input === 'string') {
try { doc = parseStrict(input); } catch (e) { return { doc: null, diags: [{ code: 'E-JSON', path: '(file)', message: e.message }] }; }
}
if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return { doc, diags: [{ code: 'E-JSON', path: '(file)', message: 'a document is one JSON object' }] };
const minor = /^hsvg\/2\.([1-9][0-9]*)$/.exec(typeof doc.format === 'string' ? doc.format : '');
if (minor) return { doc, diags: [{ code: 'E-VERSION-NEWER', path: 'format', message: `this file is ${doc.format}, newer than this engine (hsvg/2.0): play it with an engine of that version` }] };
if (doc.format !== 'hsvg/2.0') return { doc, diags: [{ code: 'E-HEADER', path: 'format', message: `format must be hsvg/2.0, found ${JSON.stringify(doc.format)}` }] };
if (DRAFT_KINDS[doc.kind]) return { doc, diags: [{ code: 'E-DRAFT', path: 'kind', message: `kind ${doc.kind} is not in 2.0; a 2.1 draft (spec/2.0/drafts/${DRAFT_KINDS[doc.kind]})` }] };
if (!headerKinds.has(doc.kind)) return { doc, diags: [{ code: 'E-HEADER', path: 'kind', message: `kind ${JSON.stringify(doc.kind)} is not a document kind` }] };
const needs = new Set((typeof ctx.needs === 'function' ? ctx.needs(doc.kind) : ctx.needs) || []);
const unknownWhy = (n) => {
const name = n.includes('@') ? n.slice(0, n.indexOf('@')) : n;
if (n.includes('@') && capNames.has(name)) return `${n}: only a module carries a version; write ${name} (10.11)`;
if (capNames.has(name)) return `${n}: an outside add-on is named with its version; write ${name}@<version>, the version your about.trust.pins gives (12)`;
if (presetNames.has(name)) return presetInNeeds(n, name);
if (/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(name)) return `${n} names no add-on this experience pins: pin it in about.trust.pins as ${name}@<version> with its digest, and put its folder at addons/${name}/ (12)`;
return `${n} names no capability`;
};
for (const n of needsOf(doc.needs, needs)) diags.push({ code: 'E-NEEDS-UNKNOWN', path: 'needs', message: unknownWhy(n) });
for (const c of needs) for (const d of schemas.capabilities[c]?.['x-hsvg-dependsOn'] || []) {
if (!needs.has(d)) diags.push({ code: 'E-NEEDS-MISSING', path: 'needs', message: `${c} depends on ${d}, which needs does not name` });
}
const schema = compose(doc.kind, needs);
const drafts = draftUses(doc);
diags.push(...drafts, ...withoutCovered(new Validator().validate(schema, doc, { needs }), drafts), ...clipTimes(doc));
if (ctx.file && typeof doc.id === 'string') {
const parts = ctx.file.split('/');
const base = parts[parts.length - 1].replace(/\.json$/, '');
const folder = parts.length > 1 ? parts[parts.length - 2] : null;
const how = schema['x-hsvg-idFromFile'];
const ok = how === 'folder' ? (folder === doc.id || parts.length === 1)
: how === 'flat-file' ? base === doc.id
: how === 'folder-or-flat-file' ? (base === doc.id || folder === doc.id)
: true;
if (!ok) diags.push({ code: 'E-ID-FILE', path: 'id', message: `id ${doc.id} does not match ${ctx.file} (${how})` });
}
return { doc, diags, needs };
}
return { check, compose, needsOf };
}


};
defs[58] = function (exp) { 'use strict'; // engine/v2/schema/validate.mjs
exp.defaultCode = defaultCode;
const RANGE = new Set(['minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'minLength', 'maxLength',
'minItems', 'maxItems', 'minProperties', 'maxProperties']);
function defaultCode(keyword) {
if (RANGE.has(keyword)) return 'E-RANGE';
if (keyword === 'required') return 'E-KEY-REQUIRED';
if (keyword === 'additionalProperties') return 'E-KEY-UNKNOWN';
return 'E-TYPE';
}
function typeOf(v) {
if (v === null) return 'null';
if (Array.isArray(v)) return 'array';
if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number';
return typeof v;
}
function typeMatches(t, v) {
const a = typeOf(v);
return t === a || (t === 'number' && a === 'integer');
}
function equal(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function length(s) { return [...s].length; }
const PATTERN_WORDS = Object.freeze({
'^[a-z][a-z0-9]*(-[a-z0-9]+)*$': 'a name of lower-case letters and digits with dashes between words, as pick-a (ids, control and scene names)',
'^[a-z][a-zA-Z0-9]*$': 'a camelCase name with no dashes, as pickA (event, value and input names)',
'^[a-z][a-zA-Z0-9]*(\\.[a-z][a-zA-Z0-9]*)?$': 'the name of an input or value, camelCase, as clickUrl (or owner.name)',
'^[a-z]{2,3}(-[a-z0-9]{2,8})*$': 'a language tag, as en or pt-br',
'^#[0-9a-fA-F]{6}$': 'a colour written #rrggbb',
'^sha256:[0-9a-f]{64}$': 'a digest written sha256: and 64 hex digits',
'^[0-9]+x[0-9]+$': 'a size written <width>x<height>, as 300x250',
});
class Validator {
constructor() { this.byId = new Map(); }
add(schema) { if (schema && schema.$id) this.byId.set(schema.$id, schema); return this; }
validate(schema, value, ctx = {}) {
const out = [];
const needs = ctx.needs instanceof Set ? ctx.needs : new Set(ctx.needs || []);
this.#node(schema, value, '', schema, out, needs);
return out;
}
#resolve(ref, root) {
if (ref.startsWith('#/')) {
let s = root;
for (const part of ref.slice(2).split('/')) s = s?.[part.replace(/~1/g, '/').replace(/~0/g, '~')];
if (!s) throw new Error(`unresolved $ref ${ref}`);
return [s, root];
}
const [id, frag] = ref.split('#');
const r = this.byId.get(id);
if (!r) throw new Error(`unknown schema ${id}`);
return frag ? this.#resolve('#' + frag, r) : [r, r];
}
#fail(out, s, keyword, path, message) {
const code = s['x-hsvg-codes']?.[keyword] || s['x-hsvg-code'] || defaultCode(keyword);
out.push({ code, path: path || '(document)', message });
}
#node(s, v, path, root, out, needs) {
if (s === true || s === undefined) return;
if (s === false) { out.push({ code: 'E-KEY-UNKNOWN', path, message: 'not allowed here' }); return; }
if (s['x-hsvg-owner'] && s['x-hsvg-owner'] !== 'core' && !needs.has(s['x-hsvg-owner'])) {
out.push({ code: 'E-NEEDS-MISSING', path, message: `${path} belongs to the capability ${s['x-hsvg-owner']}, which needs does not name` });
return;
}
if (s.$ref) { const [t, r] = this.#resolve(s.$ref, root); this.#node(t, v, path, r, out, needs); }
if (s.type !== undefined) {
const ts = Array.isArray(s.type) ? s.type : [s.type];
if (!ts.some(t => typeMatches(t, v))) {
this.#fail(out, s, 'type', path, `expected ${ts.join(' or ')}, found ${typeOf(v)}`);
return;
}
}
if (s.const !== undefined && !equal(s.const, v)) this.#fail(out, s, 'const', path, `must be ${JSON.stringify(s.const)}`);
if (s.enum && !s.enum.some(e => equal(e, v))) this.#fail(out, s, 'enum', path, `${JSON.stringify(v)} is not one of ${s.enum.map(e => JSON.stringify(e)).join(', ')}`);
const t = typeOf(v);
if (t === 'integer' || t === 'number') {
if (s.minimum !== undefined && v < s.minimum) this.#fail(out, s, 'minimum', path, `${v} is below ${s.minimum}`);
if (s.maximum !== undefined && v > s.maximum) this.#fail(out, s, 'maximum', path, `${v} is above ${s.maximum}`);
if (s.exclusiveMinimum !== undefined && v <= s.exclusiveMinimum) this.#fail(out, s, 'exclusiveMinimum', path, `${v} must be above ${s.exclusiveMinimum}`);
if (s.exclusiveMaximum !== undefined && v >= s.exclusiveMaximum) this.#fail(out, s, 'exclusiveMaximum', path, `${v} must be below ${s.exclusiveMaximum}`);
}
if (t === 'string') {
if (s.minLength !== undefined && length(v) < s.minLength) this.#fail(out, s, 'minLength', path, `shorter than ${s.minLength}`);
if (s.maxLength !== undefined && length(v) > s.maxLength) this.#fail(out, s, 'maxLength', path, `longer than ${s.maxLength}`);
if (s.pattern !== undefined && !new RegExp(s.pattern, 'u').test(v)) this.#fail(out, s, 'pattern', path, `${JSON.stringify(v)} is not ${PATTERN_WORDS[s.pattern] ?? `of the form ${s.pattern}`}`);
}
if (t === 'array') {
if (s.minItems !== undefined && v.length < s.minItems) this.#fail(out, s, 'minItems', path, `fewer than ${s.minItems} items`);
if (s.maxItems !== undefined && v.length > s.maxItems) this.#fail(out, s, 'maxItems', path, `more than ${s.maxItems} items`);
const pre = s.prefixItems || [];
v.forEach((x, n) => {
const sub = n < pre.length ? pre[n] : s.items;
if (sub !== undefined) this.#node(sub, x, `${path}[${n}]`, root, out, needs);
});
}
if (t === 'object') {
const keys = Object.keys(v);
if (s.minProperties !== undefined && keys.length < s.minProperties) this.#fail(out, s, 'minProperties', path, `fewer than ${s.minProperties} entries`);
if (s.maxProperties !== undefined && keys.length > s.maxProperties) this.#fail(out, s, 'maxProperties', path, `more than ${s.maxProperties} entries`);
for (const r of s.required || []) if (!(r in v)) this.#fail(out, s, 'required', path, `the key ${r} is required`);
const props = s.properties || {};
const pats = Object.entries(s.patternProperties || {}).map(([p, sch]) => [new RegExp(p, 'u'), sch]);
for (const k of keys) {
const kp = path ? `${path}.${k}` : k;
if (s.propertyNames) this.#node(s.propertyNames, k, kp, root, out, needs);
let matched = false;
if (Object.prototype.hasOwnProperty.call(props, k)) { matched = true; this.#node(props[k], v[k], kp, root, out, needs); }
for (const [re, sch] of pats) if (re.test(k)) { matched = true; this.#node(sch, v[k], kp, root, out, needs); }
if (!matched && s.additionalProperties !== undefined) {
if (s.additionalProperties === false) this.#fail(out, s, 'additionalProperties', kp, `the key ${k} is not defined here`);
else this.#node(s.additionalProperties, v[k], kp, root, out, needs);
}
}
}
if (s.allOf) for (const sub of s.allOf) this.#node(sub, v, path, root, out, needs);
if (s.anyOf && !s.anyOf.some(sub => this.#quiet(sub, v, root, needs))) this.#fail(out, s, 'anyOf', path, 'matches none of the allowed forms');
if (s.oneOf) {
const ok = s.oneOf.filter(sub => this.#quiet(sub, v, root, needs)).length;
if (ok !== 1) {
const tries = s.oneOf.map(sub => { const o = []; this.#node(sub, v, path, root, o, needs); return { o, miss: this.#discriminatorMiss(sub, v, root) }; });
const best = ok === 0 ? tries.reduce((a, b) => (b.miss < a.miss || (b.miss === a.miss && b.o.length < a.o.length) ? b : a)).o : [];
if (best.length && !s['x-hsvg-code']) out.push(...best);
else this.#fail(out, s, 'oneOf', path, ok === 0 ? 'matches none of the allowed forms' : 'matches more than one form');
}
}
if (s.not && this.#quiet(s.not, v, root, needs)) this.#fail(out, s, 'not', path, 'matches a refused form');
if (s.if !== undefined) {
const branch = this.#quiet(s.if, v, root, needs) ? s.then : s.else;
if (branch !== undefined) this.#node(branch, v, path, root, out, needs);
}
}
#discriminatorMiss(s, v, root) {
if (s && s.$ref) { try { [s] = this.#resolve(s.$ref, root); } catch { return 0; } }
if (!s || typeof v !== 'object' || v === null || Array.isArray(v)) return 0;
for (const [k, p] of Object.entries(s.properties || {})) {
if (p && p.const !== undefined && k in v && !equal(p.const, v[k])) return 1;
}
const req = (s.required || []).filter(k => k !== 'id');
if (req.length === 1 && !(req[0] in v) && !Object.values(s.properties || {}).some(p => p && p.const !== undefined)) return 1;
return 0;
}
#quiet(s, v, root, needs) { const o = []; this.#node(s, v, '', root, o, needs); return o.length === 0; }
}

exp.Validator = Validator;
};
defs[59] = function (exp) { 'use strict'; // engine/v2/schema/drafts.mjs
exp.draftUses = draftUses; exp.withoutCovered = withoutCovered;
const DIR = 'spec/2.0/drafts/';
const B1C = 'spec/2.0/drafts/';
const LATER_EFFECTS = new Set(['spring', 'aim', 'follow', 'limit', 'dynamics']);
const LATER_ACTIONS = ['goSpot', 'grab', 'carryTo', 'giveBack'];
const DRAFT_KINDS = Object.freeze({ 'logical-block': 'structure-2.1.md' });
const at = (p, k) => (p ? `${p}.${k}` : k);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function draftUses(doc) {
const out = [];
const add = (path, what, file) => out.push({ code: 'E-DRAFT', path, message: `${what} is not in 2.0; a 2.1 draft (${file.startsWith('b1c/') ? `${B1C}${file.slice(4)}` : `${DIR}${file}`})` });
if (!isObj(doc)) return out;
if (doc.kind === 'experience' && own(doc, 'experiences')) add('experiences', 'nested experiences (experiences)', 'structure-2.1.md');
if (isObj(doc.grants)) {
const g = doc.grants;
if (own(g, 'network')) add('grants.network', 'the network grant', 'delivery-2.1.md');
if (own(g, 'widgets')) add('grants.widgets', 'the widgets grant (custom HTML widgets)', 'custom-widgets-2.1.md');
(Array.isArray(g.storage) ? g.storage : []).forEach((x, i) => { if (x === 'site') add(`grants.storage[${i}]`, 'the site storage scope', 'delivery-2.1.md'); });
(Array.isArray(g.optional) ? g.optional : []).forEach((x, i) => {
if (x === 'network') add(`grants.optional[${i}]`, 'the network grant', 'delivery-2.1.md');
if (x === 'widgets') add(`grants.optional[${i}]`, 'the widgets grant (custom HTML widgets)', 'custom-widgets-2.1.md');
});
}
if (doc.kind === 'shell' && isObj(doc.slots) && Object.values(doc.slots).filter(x => isObj(x) && x.kind === 'stage').length > 1) add('slots', 'split screen (two or more stage slots)', 'structure-2.1.md');
(Array.isArray(doc.uses) ? doc.uses : []).forEach((u, i) => { if (isObj(u) && own(u, 'places')) add(`uses[${i}].places`, 'a use of a logical block (places on a use)', 'structure-2.1.md'); });
const story = doc.story;
if (isObj(story)) {
if (isObj(story.start)) add('story.start', 'split screen (a start per stage slot)', 'structure-2.1.md');
(Array.isArray(story.links) ? story.links : []).forEach((l, i) => { if (isObj(l) && own(l, 'slot')) add(`story.links[${i}].slot`, 'split screen (a link into another stage slot)', 'structure-2.1.md'); });
}
(Array.isArray(doc.axes) ? doc.axes : []).forEach((a, i) => { if (isObj(a) && a.select === 'seed') add(`axes[${i}].select`, 'the seed selector', 'content-options-2.1.md'); });
if (isObj(doc.effects)) for (const [id, e] of Object.entries(doc.effects)) if (isObj(e) && LATER_EFFECTS.has(e.kind)) add(at('effects', id), `the effect kind ${e.kind}`, 'effect-kinds-2.1.json');
const optionValue = (v, path) => { if (isObj(v) && isObj(v.options)) add(path, 'content options', 'content-options-2.1.md'); };
if (isObj(doc.inputs)) for (const [n, d] of Object.entries(doc.inputs)) if (isObj(d)) optionValue(d.initial, at(at('inputs', n), 'initial'));
const withMaps = [[doc.with, 'with'], ...(Array.isArray(doc.uses) ? doc.uses.map((u, i) => [u?.with, `uses[${i}].with`]) : []),
...(isObj(story?.scenes) ? Object.entries(story.scenes).map(([id, sc]) => [isObj(sc) ? sc.with : undefined, `story.scenes.${id}.with`]) : []),
[isObj(doc.shell) ? doc.shell.with : undefined, 'shell.with']];
for (const [w, path] of withMaps) if (isObj(w)) for (const [n, v] of Object.entries(w)) optionValue(v, at(path, n));
const list = (arr, path) => {
if (!Array.isArray(arr)) return;
arr.forEach((a, i) => {
if (!isObj(a)) return;
const p = `${path}[${i}]`;
for (const k of LATER_ACTIONS) if (own(a, k)) add(p, `the page action ${k}`, 'page-actions-2.1.json');
list(a.then, `${p}.then`);
list(a.else, `${p}.else`);
});
};
const reactions = (on, path) => {
if (isObj(on)) for (const [ev, rs] of Object.entries(on)) if (Array.isArray(rs)) rs.forEach((r, i) => { if (isObj(r)) list(r.actions, `${path}.${ev}[${i}].actions`); });
};
const node = (n, path) => {
list(n.entry, at(path, 'entry'));
list(n.exit, at(path, 'exit'));
reactions(n.on, at(path, 'on'));
(Array.isArray(n.after) ? n.after : []).forEach((t, i) => { if (isObj(t)) list(t.actions, `${at(path, 'after')}[${i}].actions`); });
if (isObj(n.states)) for (const [k, st] of Object.entries(n.states)) if (isObj(st)) node(st, at(at(path, 'states'), k));
};
node({ entry: doc.entry, exit: doc.exit, on: doc.on }, '');
if (isObj(doc.machines)) for (const [k, m] of Object.entries(doc.machines)) if (isObj(m)) node(m, at('machines', k));
if (doc.kind === 'experience') for (const k of ['report', 'clickArea']) if (own(doc, k)) add(k, `${k} (an export adapter's word)`, 'b1c/delivery-2.1.json');
if (doc.kind === 'scene') {
if (own(doc, 'endHoldMs')) add('endHoldMs', 'endHoldMs (an export adapter\'s word)', 'b1c/delivery-2.1.json');
for (const k of ['choiceRegion', 'choicesAtMs']) if (own(doc, k)) add(k, k, 'b1c/choices-2.1.json');
}
const clock = (c, path) => { if (isObj(c)) for (const k of ['source', 'spanMs']) if (own(c, k)) add(`${path}.${k}`, `the scroll clock source (clock ${k})`, 'scroll-clock-2.1.json'); };
clock(doc.clock, 'clock');
(Array.isArray(doc.uses) ? doc.uses : []).forEach((u, i) => { if (isObj(u)) clock(u.clock, `uses[${i}].clock`); });
if (doc.kind === 'shell' && isObj(doc.slots)) for (const [k, sl] of Object.entries(doc.slots)) if (isObj(sl)) clock(sl.clock, `slots.${k}.clock`);
if (isObj(doc.clips)) for (const [id, c] of Object.entries(doc.clips)) {
if (!isObj(c)) continue;
for (const k of CLIP_EXTRAS) if (own(c, k)) add(`clips.${id}.${k}`, `the clip word ${k}`, 'b1c/clip-extras-2.1.json');
(Array.isArray(c.tracks) ? c.tracks : []).forEach((t, i) => { if (isObj(t)) for (const k of TRACK_EXTRAS) if (own(t, k)) add(`clips.${id}.tracks[${i}].${k}`, `the track word ${k}`, 'b1c/clip-extras-2.1.json'); });
}
return out;
}
const CLIP_EXTRAS = ['timeRemap', 'frameRate', 'holdFrames', 'blendMs'];
const TRACK_EXTRAS = ['wiggle', 'composite'];
function withoutCovered(diags, drafts) {
if (!drafts.length) return diags;
const roots = drafts.map(d => d.path);
return diags.filter(d => !roots.some(r => d.path === r || d.path.startsWith(`${r}.`) || d.path.startsWith(`${r}[`)));
}

exp.DRAFT_KINDS = DRAFT_KINDS;
};
defs[60] = function (exp) { 'use strict'; // engine/v2/schema/drawing-check.mjs
exp.checkDrawing = checkDrawing;
const { parseXml } = req(32);
const { motionEntries, motionDots } = req(33);
const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';
const NUM = /^[+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/;
const M = 'data-hsvg-';
const FIT = { fit: '', 'layout-plan': '="items"', video: '="video"' };
const OLD_MARKS = {
look: () => `${M}variant`, follows: () => `${M}follow`, 'color-role': () => `${M}color`,
'type-role': (v) => `${M}text-style="${{ display: 'heading', text: 'body' }[v] ?? v}"`, paint: (v) => `${M}layer="${v}"`,
region: (v) => (v === 'repeat' ? `${M}repeat` : `${M}fit${FIT[v] ?? ''}`), side: (v) => `the side as a role word, as ${M}role="hand ${v}"`,
'safe-area': (v) => `${M}role="${v}" on the unpainted <rect>`, icon: () => `${M}role="icon": an icon is a <symbol> named by its id; an icon place is a part with role icon`,
anchor: () => `an empty <g ${M}slot="<name>"> inside the part, placed at the point (player.attach names the slot)`,
derived: () => 'the tool record in <metadata>, as <metadata>{"derived": "derived"}</metadata>', steps: () => 'the tool record in <metadata>, as <metadata>{"derived": "derived", "steps": "<rule>:<step>"}</metadata>',
part: () => `${M}kind="part"`, name: () => `${M}label`, type: () => `${M}kind`, place: () => `${M}slot, ${M}fit or ${M}route`,
};
const OLD_CHANNELS = { 'translate-x': 'move-x', 'translate-y': 'move-y', translate: 'move-x and move-y, each with its range', skew: 'lean', dash: 'draw', 'stroke-width': 'line' };
function checkDrawing(text, rules, opts = {}) {
const diags = [];
const add = (code, el, message) => diags.push({ code, path: el ? `<${el.name}${el.attrs?.id ? ` id="${el.attrs.id}"` : ''}> line ${el.line}` : '(file)', message });
const L = rules.limits;
if (text.length > L.charactersPerDrawing) { add('E-SVG-LIMIT', null, `more than ${L.charactersPerDrawing} characters`); return { diags }; }
let root;
try { root = parseXml(text); } catch (e) { add('E-SVG-PARSE', null, e.message); return { diags }; }
const aliases = opts.addons?.[13] ? (opts.markAliases || null) : null;
const allowed = new Set(rules.elements.allowed);
const refused = new Set(rules.elements.refused);
const A = rules.attributes;
const common = new Set(A.common);
const pres = new Set(A.presentation);
const styleOnly = new Set(A.styleOnly);
const styleRootOnly = new Set(A.styleRootOnly);
const toolData = new RegExp(A.toolData);
const events = new RegExp(A.refusedPatterns.events);
const owned = new RegExp(A.refusedPatterns.playerOwned);
const idRe = new RegExp(rules.idGrammar);
const pageMarks = new Set(rules.pageMarksRefused);
if (root.name !== 'svg') { add('E-SVG-ROOT', root, 'the root is not <svg>'); return { diags, root }; }
if (root.attrs.xmlns !== SVG_NS) add('E-SVG-ROOT', root, 'the root is not in the SVG namespace');
const vb = (root.attrs.viewBox || '').trim().split(/[\s,]+/).map(Number);
if (vb.length !== 4 || !vb.every(Number.isFinite) || !(vb[2] > 0) || !(vb[3] > 0)) add('E-SVG-ROOT', root, 'the root has no finite viewBox with positive width and height');
const ver = root.attrs['data-hsvg-version'];
if (/^2\.[1-9][0-9]*$/.test(String(ver ?? '')) && !rules.version.includes(ver)) add('E-VERSION-NEWER', root, `this drawing is version ${ver}, newer than this engine (2.0): play it with an engine of that version`);
else if (!rules.version.includes(ver)) add('E-SVG-ROOT', root, `data-hsvg-version must be ${rules.version.join(' or ')}, found ${JSON.stringify(ver)}`);
if (/\bslice\b/.test(root.attrs.preserveAspectRatio || '')) add('E-SVG-ROOT', root, 'the root uses preserveAspectRatio with slice');
if ((root.attrs.width !== undefined) !== (root.attrs.height !== undefined)) add('E-SVG-ROOT', root, 'width and height go together');
if (root.attrs.width !== undefined && vb.length === 4 && (Number(root.attrs.width) !== vb[2] || Number(root.attrs.height) !== vb[3])) add('E-SVG-ROOT', root, 'an exact-size frame sets width and height equal to its viewBox size (6.6)');
const all = [];
const byId = new Map();
let styleUnits = 0;
let applications = 0;
const walk = (el, parent, depth, ctx) => {
el.parent = parent;
all.push(el);
const isRoot = el === root;
if (el.name.includes(':')) add('E-SVG-UNSAFE', el, `element ${el.name} is in another namespace`);
else if (refused.has(el.name) || !allowed.has(el.name)) add('E-SVG-UNSAFE', el, `element <${el.name}> is not in the allowed subset`);
const by = new Set(A.byElement[el.name] || []);
for (const a of el.attrOrder) {
const v = el.attrs[a];
if (a === 'xmlns') { if (v !== SVG_NS) add('E-SVG-UNSAFE', el, `xmlns ${v} is not the SVG namespace`); continue; }
if (a.startsWith('xmlns:')) { if (a !== 'xmlns:xlink' || v !== XLINK_NS) add('E-SVG-UNSAFE', el, `namespace ${a} is refused`); continue; }
if (events.test(a)) { add(A.refusedCodes.events, el, `event attribute ${a}`); continue; }
if (owned.test(a)) { add(A.refusedCodes.playerOwned, el, `${a} is owned by the player`); continue; }
if (a.startsWith('data-hsvg-')) { mark(el, a, v, isRoot); continue; }
if (toolData.test(a)) continue;
if (common.has(a) || a in A.aliases || pres.has(a) || by.has(a)) continue;
add('E-SVG-UNSAFE', el, `attribute ${a} is not allowed on <${el.name}>`);
}
if (el.attrs.id !== undefined) {
if (byId.has(el.attrs.id)) add('E-ID-DUPLICATE', el, `id ${el.attrs.id} is used twice`);
else byId.set(el.attrs.id, el);
}
if (el.attrs.style !== undefined) { styleUnits += el.attrs.style.length; style(el, el.attrs.style, isRoot); }
if (el.attrs.filter !== undefined || el.attrs.mask !== undefined) applications++;
for (const c of el.children) if (c.name) walk(c, el, depth + 1, ctx);
};
const motionCodes = (el, v) => {
const spec = rules.marks['data-hsvg-motion'].value;
const entries = motionEntries(v);
if (!entries) {
const dots = motionDots(v)?.split('; ').flatMap(e => { const [c, r] = e.split(' '); return c === 'translate' ? [`move-x ${r}`, `move-y ${r}`] : [`${OLD_CHANNELS[c] ?? c} ${r}`]; }).join('; ') ?? null;
add('E-MARK-VALUE', el, dots !== null
? `data-hsvg-motion ${JSON.stringify(v)} is the old spelling; write "${dots}": each channel, then its range with two dots, split by semicolons (6.2.1)`
: `data-hsvg-motion ${JSON.stringify(v)} is not a list of channel ranges, as "scale 1..1.2; rotate -6..6; move-y -60..0" (6.2.1)`);
return;
}
const seen = new Set();
for (const e of entries) {
const ch = e.channel;
const t = e.free ? `${ch} *` : `${ch} ${e.lo}..${e.hi}`;
const c = spec.channels[ch];
if (!c && OLD_CHANNELS[ch]) { add('E-WORD-RENAMED', el, `the motion channel ${ch} is now ${OLD_CHANNELS[ch]} (D33)`); continue; }
if (!c) { add('E-MARK-VALUE', el, `unknown motion channel ${ch}; the channels are ${Object.keys(spec.channels).join(', ')} (6.2.1)`); continue; }
if (seen.has(ch)) add('E-MARK-VALUE', el, `channel ${ch} given twice`);
seen.add(ch);
if (e.free) {
if (!c.forms.some(f => / \*$/.test(f))) { add('E-MARK-VALUE', el, `${t} is not ${c.forms.join(' or ')}`); continue; }
if (c.needsPivot && el.attrs['data-hsvg-pivot'] === undefined) add('E-PIVOT', el, `${ch} needs a pivot`);
continue;
}
if (e.lo > e.hi) add('E-MOTION-RANGE', el, `${t}: min is above max`);
if (c.minimum !== undefined && e.lo < c.minimum) add('E-MOTION-RANGE', el, `${t}: below ${c.minimum}`);
if (c.maximum !== undefined && e.hi > c.maximum) add('E-MOTION-RANGE', el, `${t}: above ${c.maximum}`);
if (typeof c.contains === 'number' && !(e.lo <= c.contains && c.contains <= e.hi)) add('E-MOTION-RANGE', el, `${t}: the range must contain ${c.contains}, the drawn value`);
if (c.needsPivot && el.attrs['data-hsvg-pivot'] === undefined) add('E-PIVOT', el, `${ch} needs a pivot`);
if (c.requires && /pathLength/.test(c.requires) && el.attrs.pathLength !== '1') add('E-MARK-VALUE', el, `${ch} requires pathLength="1"`);
}
if (el.attrs.transform !== undefined) add('E-MOVER-TRANSFORM', el, 'a part with data-hsvg-motion carries no transform (6.2.1)');
for (const x of spec.scaleExcludes || []) if (seen.has('scale') && seen.has(x)) add('E-MARK-VALUE', el, `scale and ${x} together`);
};
const mark = (el, a, v, isRoot) => {
const m = rules.marks[a];
if (!m) {
if (aliases && aliases[a]) { add(aliases.code || 'W-MARK-ALIAS', el, `${a} is an earlier mark read as an alias (A13)`); return; }
const old = OLD_MARKS[a.slice(M.length)];
if (old) { add('E-WORD-RENAMED', el, `${a} is now ${old(v)} (D33)`); return; }
add('E-MARK-UNKNOWN', el, pageMarks.has(a) ? `${a} is a page hook mark, never a drawing mark` : `${a} is not a 2.0 mark`);
return;
}
const code0 = m.codes[0];
const valueCode = m.codes.includes('E-MARK-VALUE') ? 'E-MARK-VALUE' : code0;
const kinds = m.on.kinds;
const elOk = m.on.elements.includes('*') || m.on.elements.includes(el.name);
if (kinds.includes('root') && !isRoot) add(code0, el, `${a} belongs on the root <svg>`);
else if (!elOk) add(code0, el, `${a} is not allowed on <${el.name}>`);
const val = m.value;
switch (val.type) {
case 'enum': if (!val.values.includes(v)) add(valueCode, el, a === 'data-hsvg-kind' && v === 'compound' ? 'data-hsvg-kind="compound" is now component (D31): write data-hsvg-kind="component"; its top-level parts are its members, as before' : `${a}=${JSON.stringify(v)} is not one of ${val.values.map(x => (x === '' ? '(no value)' : x)).join(', ')}`); break;
case 'text': if (v.trim().length < (val.minLength || 0)) add(valueCode, el, `${a} is empty`); break;
case 'channel-ranges': motionCodes(el, v); break;
case 'role-words': {
if (!new RegExp(val.pattern).test(v) || v.length > val.maxLength) { add(valueCode, el, `${a}=${JSON.stringify(v)} is not well formed: one role word, then a side (${val.sides.join(', ')}) or protected-area words`); break; }
const w = v.split(' '); const sides = w.filter(x => val.sides.includes(x)); const keeps = val.keeps.filter(x => w.includes(x));
const roles = w.filter(x => !val.sides.includes(x) && !val.keeps.includes(x));
if (roles.length > 1) add(valueCode, el, `${a}="${v}": one role word, not ${roles.join(' and ')}; a side (${val.sides.join(', ')}) or protected-area words may follow`);
if (sides.length > 1) add(valueCode, el, `${a}="${v}": one side word, not ${sides.join(' and ')}`);
if (keeps.length > 1 && !val.keepPairs.includes(keeps.join(' '))) add(valueCode, el, `${a}="${v}": a protected area is keep-inside, keep-clear, keep-empty, or keep-inside with keep-clear`);
if (keeps.length && (el.name !== val.keepOn || (el.attrs.fill !== 'none' && !/(^|;)\s*fill\s*:\s*none/.test(el.attrs.style || '')))) add('E-PLACE', el, `a protected area (${keeps.join(' ')}) is an unpainted <rect> (fill="none")`);
break;
}
case 'color-role': {
const re = new RegExp(val.pattern.replace(/R/g, `(?:${val.patternWhere.R})`));
if (!re.test(v)) add(code0, el, `${a}=${JSON.stringify(v)} is not a colour role, or fill:/stroke: roles`);
break;
}
default:
if (val.pattern && !new RegExp(val.pattern).test(v)) add(valueCode, el, `${a}=${JSON.stringify(v)} is not well formed`);
if (val.maxLength && v.length > val.maxLength) add(valueCode, el, `${a} is longer than ${val.maxLength}`);
}
if (m.elementByValue && m.elementByValue[v] && m.elementByValue[v] !== el.name) add(code0, el, `${a}="${v}" goes on <${m.elementByValue[v]}>`);
};
const POS = new Set(['position', 'z-index', 'inset', 'top', 'left', 'right', 'bottom']);
const style = (el, s, isRoot) => {
if (/@import/i.test(s) || s.includes('/*')) { add('E-SVG-UNSAFE', el, 'style holds @import or a comment'); return; }
if (!cssPlain(el, 'style', s)) return;
for (const decl of s.split(';')) {
if (!decl.trim()) continue;
const k = decl.indexOf(':');
if (k < 0) { add('E-SVG-UNSAFE', el, `style declaration ${JSON.stringify(decl.trim())} is not plain`); continue; }
const prop = decl.slice(0, k).trim().toLowerCase();
const val = decl.slice(k + 1).trim();
if (prop.startsWith('--')) add('E-SVG-UNSAFE', el, `custom property ${prop} is refused`);
else if (POS.has(prop)) add('E-SVG-UNSAFE', el, `positioning property ${prop} is refused`);
else if (!(pres.has(prop) || styleOnly.has(prop) || (isRoot && styleRootOnly.has(prop)))) add('E-SVG-UNSAFE', el, `style property ${prop} is not allowed`);
urls(el, val);
}
};
const LOCAL_URL = /^url\(\s*(?:#[^\s'"()\\]+|'#[^\s'"()\\]+'|"#[^\s'"()\\]+")\s*\)/i;
const urls = (el, v) => {
for (const m of v.matchAll(/url\(/gi)) {
if (LOCAL_URL.test(v.slice(m.index))) continue;
add('E-SVG-UNSAFE', el, `${JSON.stringify(v.slice(m.index, m.index + 60))} is not a local url(#id)`);
}
};
const IMAGE_FN = /(?:^|[^a-z0-9_-])(?:-webkit-|-moz-)?(?:image-set|image|cross-fade|element|src)\s*\(/i;
const cssPlain = (el, a, v) => {
if (v.includes('\\')) { add('E-SVG-UNSAFE', el, `${a} holds a backslash (a CSS escape)`); return false; }
if (IMAGE_FN.test(v)) { add('E-SVG-UNSAFE', el, `${a} holds an image function that can load an address`); return false; }
return true;
};
walk(root, null, 0, {});
for (const el of all) {
for (const a of el.attrOrder) {
const v = el.attrs[a];
if (a !== 'style' && pres.has(a) && !cssPlain(el, a, v)) continue;
if (a !== 'style' && /url\(/i.test(v)) urls(el, v);
if (a === 'href' || a === 'xlink:href') {
if (el.name === 'image') {
const v = urlAsRead(el.attrs[a]);
const dm = /^data:([a-z0-9.+/-]+)[;,]/i.exec(v);
if (dm) { if (!L.imageDataTypes.includes(dm[1].toLowerCase())) add('E-SVG-UNSAFE', el, `data: type ${dm[1]} is not an image type`); }
else if (/^[a-z][a-z0-9+.-]*:/i.test(v) || v.startsWith('/') || v.includes('\\') || v.startsWith('//')) add('E-SVG-UNSAFE', el, `image address ${v} is not a data: URI or a relative path`);
} else if (!/^#.+/.test(v)) add('E-SVG-UNSAFE', el, `${a} ${v} is not a local #id`);
else if (el.name === 'use' && !byId.has(v.slice(1))) add('E-SVG-UNSAFE', el, `${a} ${v} names no element`);
}
}
}
const metas = all.filter(el => el.name === 'metadata');
const TR = rules.toolRecord;
if (metas.length > 1) add('E-MARK-VALUE', metas[1], 'a drawing has one <metadata>');
for (const el of metas) {
if (el.parent !== root) { add('E-MARK-VALUE', el, '<metadata> is a direct child of the root <svg> (6.6)'); continue; }
if (el.children.some(c => c.name)) { add('E-MARK-VALUE', el, '<metadata> holds one JSON object, no elements (6.6)'); continue; }
let j = null; try { j = JSON.parse(el.children.map(c => c.text ?? '').join('')); } catch {   }
if (!j || typeof j !== 'object' || Array.isArray(j)) { add('E-MARK-VALUE', el, '<metadata> holds the tool record as one JSON object, as {"derived": "derived", "steps": "<rule>:<step>"} (6.6)'); continue; }
for (const [k, x] of Object.entries(j)) {
const spec = TR.keys[k];
if (!spec) add('E-MARK-VALUE', el, `the tool record holds ${Object.keys(TR.keys).join(' and ')}, not ${k} (6.6)`);
else if (spec.type === 'object' && (!x || typeof x !== 'object' || Array.isArray(x))) add('E-MARK-VALUE', el, `the tool record's ${k} is one JSON object`);
else if (spec.enum && !spec.enum.includes(x)) add('E-MARK-VALUE', el, `the tool record's ${k} is ${spec.enum.join(' or ')}, not ${JSON.stringify(x)}`);
else if (spec.pattern && (typeof x !== 'string' || !new RegExp(spec.pattern).test(x) || x.length > spec.maxLength)) add('E-MARK-VALUE', el, `the tool record's ${k} ${JSON.stringify(x)} is not well formed`);
}
}
if (all.length > L.elementsPerDrawing) add('E-SVG-LIMIT', root, `${all.length} elements, more than ${L.elementsPerDrawing}`);
if (styleUnits > L.styleUnits) add('E-SVG-LIMIT', root, `style text over ${L.styleUnits} units`);
if (applications > L.filterOrMaskApplications) add('E-SVG-LIMIT', root, `${applications} filter or mask applications, more than ${L.filterOrMaskApplications}`);
const sizeOf = new Map();
const expand = (el, stack) => {
if (sizeOf.has(el)) return sizeOf.get(el);
let n = 1;
if (el.name === 'use') {
const t = byId.get((el.attrs.href || el.attrs['xlink:href'] || '').slice(1));
if (t) {
if (stack.includes(t) || stack.length >= L.useNesting) { add('E-SVG-LIMIT', el, stack.includes(t) ? '<use> references form a cycle' : `more than ${L.useNesting} nested <use>`); return Infinity; }
n += expand(t, [...stack, t]);
}
}
for (const c of el.children) if (c.name) n += expand(c, stack);
sizeOf.set(el, n);
return n;
};
const total = expand(root, []);
if (Number.isFinite(total) && total > L.expandedElements) add('E-SVG-LIMIT', root, `${total} elements once <use> is expanded, more than ${L.expandedElements}`);
for (const el of all) {
if (el.name === 'filter') { const n = el.children.filter(c => c.name && c.name.startsWith('fe')).length; if (n > L.filterPrimitives) add('E-SVG-LIMIT', el, `${n} filter primitives, more than ${L.filterPrimitives}`); }
const range = (attr, [lo, hi]) => { if (el.attrs[attr] === undefined) return; for (const x of el.attrs[attr].trim().split(/[\s,]+/).map(Number)) if (!(x >= lo && x <= hi)) add('E-SVG-LIMIT', el, `${attr} ${el.attrs[attr]} is outside ${lo}..${hi}`); };
if (el.name === 'feGaussianBlur' || el.name === 'feDropShadow') range('stdDeviation', L.stdDeviationRange);
if (el.name === 'feMorphology') range('radius', L.morphologyRadiusRange);
if (el.name === 'feTurbulence') range('numOctaves', L.numOctavesRange);
}
if (opts.iconSet) {
for (const el of all) if (el.name === 'symbol' && /(^| )icon( |$)/.test(el.attrs['data-hsvg-role'] || '')) {
if (!idRe.test(el.attrs.id || '')) add('E-ID-SHAPE', el, 'an icon is named by its id, in the id grammar (clock, arrow-left)');
if (el.attrs.viewBox === undefined) add('E-PLACE', el, 'an icon <symbol> has a viewBox');
}
return { diags, root, form: 'icon-set' };
}
const rootKind = root.attrs['data-hsvg-kind'];
const form = rootKind === 'screen' ? 'screen' : 'component';
if (rootKind !== undefined && rootKind !== 'screen') add('E-KIND', root, `the root may carry only data-hsvg-kind="screen", found ${rootKind}`);
let namespace = null;
if (form === 'component') {
const drawn = root.children.filter(c => c.name && !['title', 'desc', 'defs', 'metadata'].includes(c.name));
const top = drawn[0];
if (drawn.length !== 1 || top.name !== 'g' || !['component', 'compound'].includes(top.attrs['data-hsvg-kind'])) {
add('E-KIND', root, 'a component drawing holds exactly one top-level <g> marked component, beside only <title>, <desc>, <metadata> and <defs>');
} else {
if (top.attrs.transform !== undefined) add('E-KIND', top, 'the component <g> carries no transform');
namespace = top.attrs.id;
if (!namespace || !idRe.test(namespace) || namespace.length > rules.idMaxLength) add('E-ID-SHAPE', top, 'the component root needs an id in the id grammar: its namespace');
}
for (const el of all) if (el !== top && el.parent && el.attrs['data-hsvg-kind'] === 'component' && insideOf(el, top)) add('E-KIND', el, 'a component inside another component');
}
for (const el of all) {
const id = el.attrs.id;
if (id === undefined) continue;
if (form === 'component' && namespace) {
if (id === namespace) continue;
const parts = id.split('__');
if (parts.length !== 2 || parts[0] !== namespace || !idRe.test(parts[1]) || parts[1].length > rules.idMaxLength) add('E-ID-SHAPE', el, `id ${id} is not ${namespace}__<local>`);
} else if (form === 'screen') {
const inCopy = ancestorSvg(el, root);
if (inCopy) continue;
if (!idRe.test(id) || id.length > rules.idMaxLength) add('E-ID-SHAPE', el, `id ${id} does not follow the id grammar`);
}
}
const JOBS = ['data-hsvg-motion', 'data-hsvg-follow', 'data-hsvg-slot', 'data-hsvg-fit', 'data-hsvg-repeat',
'data-hsvg-route', 'data-hsvg-role', 'data-hsvg-label', 'data-hsvg-text-style'];
for (const el of all) {
const k = el.attrs['data-hsvg-kind'];
if (k === 'part' && el.attrs.id === undefined) add('E-ID-SHAPE', el, 'a part has an id');
if (k !== undefined || el === root || el.attrs['data-hsvg-variant'] !== undefined) continue;
const job = JOBS.find(j => el.attrs[j] !== undefined) || (el.attrs['data-hsvg-pivot'] !== undefined ? 'data-hsvg-pivot' : null);
if (job && !(job === 'data-hsvg-role' && el.name === 'symbol')) add('W-KIND-MISSING', el, `${job} without data-hsvg-kind: read as a part`);
}
const slots = new Set();
for (const el of all) {
const s = el.attrs['data-hsvg-slot'];
if (s !== undefined) { if (slots.has(s)) add('E-PLACE', el, `slot ${s} is named twice`); slots.add(s); }
if (el.attrs['data-hsvg-variant'] !== undefined) {
const p = el.parent;
if (!p || p.attrs['data-hsvg-kind'] !== 'part') add('E-LOOK', el, 'a variant is a direct child <g> of a part');
for (const bad of ['data-hsvg-pivot', 'data-hsvg-motion', 'transform']) if (el.attrs[bad] !== undefined) add('E-LOOK', el, `a variant child carries no ${bad}`);
}
}
for (const el of all) {
const looks = el.children.filter(c => c.name && c.attrs['data-hsvg-variant'] !== undefined);
if (!looks.length) continue;
const names = looks.map(c => c.attrs['data-hsvg-variant']);
if (looks.length < 2) add('E-LOOK', el, 'a part with variants has at least two');
if (new Set(names).size !== names.length) add('E-LOOK', el, 'a variant name is repeated');
const shown = looks.filter(c => c.attrs.display !== 'none');
if (shown.length !== 1) add('E-LOOK', el, `exactly one variant (the rest variant) is shown without display="none"; found ${shown.length}`);
}
return { diags, root, form, namespace };
}
const urlAsRead = (v) => String(v).replace(/[\t\n\r]/g, '').replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, '');
function insideOf(el, top) { for (let p = el.parent; p; p = p.parent) if (p === top) return true; return false; }
function ancestorSvg(el, root) { for (let p = el.parent; p && p !== root; p = p.parent) if (p.name === 'svg') return true; return el !== root && el.name === 'svg'; }


};
defs[61] = function (exp) { 'use strict'; // engine/v2/src/svg-limits.mjs

const SVG_LIMIT = Object.freeze({
elementsPerDrawing: "elementsPerDrawing",
charactersPerDrawing: "charactersPerDrawing",
expandedElements: "expandedElements",
useNesting: "useNesting",
filterPrimitives: "filterPrimitives",
filterOrMaskApplications: "filterOrMaskApplications",
styleUnits: "styleUnits",
dataUriDepth: "dataUriDepth",
});

exp.SVG_LIMIT = SVG_LIMIT;
};
defs[62] = function (exp) { 'use strict'; // engine/v2/web/mount-checked.mjs
exp.checkPackage = checkPackage; exp.mountChecked = mountChecked;
const { play } = req(30);
const { memberFindings, sha256 } = req(22);
const { addPlace } = req(42);
const { applyHostWords } = req(45);
const { hostColors } = req(46);
const { pointerOnly } = req(52);
const { faceFor } = req(43);
const TEXT = /\.(json|svg|csv|txt|vtt)$/;
const copies = new WeakMap();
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
function checkPackage(pkg, schemas, loadExperience) {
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
checked = loadExperience({ read: (r) => (r in own ? own[r] : null) }, schemas);
const errors = checked.diags.filter(d => d.code.startsWith('E-'));
if (errors.length) {
const e = new Error(errors.map(d => `${d.code} ${d.file}${d.path ? ` ${d.path}` : ''}: ${d.message}`).join('; '));
e.code = errors[0].code; e.diagnostics = errors;
throw e;
}
if (key !== null) {
kept.set(key, { checked: structuredClone(checked), own: { ...own }, root, desc: structuredClone(desc) });
if (kept.size > 16) kept.delete(kept.keys().next().value);
}
}
return { desc, root, own, checked, warnings: checked.diags.filter(d => !d.code.startsWith('E-')) };
}
function mountChecked(container, pkg, { partition = 'device', onError = null, test = false, capabilities = {}, widgets = {}, host = null, options = {}, modules = null, schemas = null, timeLimits = null, faultBox = true, nonce = null, hostWords = null, clock = null, onMove = null, theme = null, colors = null, controls = null, facing = null, sleep, muted } = {}, loadExperience) {
if (!schemas || typeof schemas !== 'object' || !schemas.kinds) throw new TypeError('mount needs options.schemas (spec/2.0/schemas): a mounted package is checked before it plays');
const pointer = pointerOnly(controls);
const face = faceFor(facing);
const { root, own, checked } = checkPackage(pkg, schemas, loadExperience);
const rel = (p) => (root && p.startsWith(root + '/') ? p.slice(root.length + 1) : p);
const language = applyHostWords(checked.experience, hostWords);
const assets = (p) => { const b = pkg[root ? `${root}/${p}` : p]; if (!b) throw new Error(`no member ${p}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const members = Object.fromEntries(Object.entries(pkg).map(([p, b]) => [rel(p), b]));
const state = play(container, { files: own, schemas: null, assets, partition, capabilities, onError, test, widgets, host, options, members, modules, load: () => checked, timeLimits, faultBox, nonce, language, clock, onMove, theme, colors, checkColors: hostColors, pointerOnly: pointer, face, sleep, muted });
if (!state.player) { const e = new Error(state.stopped.message); e.code = state.stopped.code; e.address = state.stopped.address; throw e; }
return addPlace(state);
}


};
defs[63] = function (exp) { 'use strict'; // engine/v2/web/audio-web.mjs
exp.startSynth = startSynth; exp.synthNode = synthNode; exp.assetsBase = assetsBase; exp.attachAudio = attachAudio;
const { createMixer } = req(64);
const { useAudio } = req(30);
function startSynth(node, ctx, durationMs) { node.start(); node.stop(ctx.currentTime + durationMs / 1000); return node; }
function synthNode(ctx, s, env) {
const now = ctx.currentTime;
const len = s.durationMs / 1000;
let node;
if (s.wave === 'noise') {
const buf = ctx.createBuffer(1, Math.max(1, Math.ceil(len * ctx.sampleRate)), ctx.sampleRate);
const data = buf.getChannelData(0);
for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
node = ctx.createBufferSource();
node.buffer = buf;
} else {
node = ctx.createOscillator();
node.type = s.wave;
node.frequency.setValueAtTime(s.from, now);
node.frequency.linearRampToValueAtTime(s.to, now + len);
}
const attack = Math.min(len, (s.attackMs ?? 5) / 1000);
const release = Math.min(len - attack, (s.releaseMs ?? 20) / 1000);
env.gain.setValueAtTime(0, now);
env.gain.linearRampToValueAtTime(s.gain, now + attack);
env.gain.setValueAtTime(s.gain, now + len - release);
env.gain.linearRampToValueAtTime(0, now + len);
return node;
}
function assetsBase(assetsUrl, win) {
try { return new URL(assetsUrl || './', win.location.href); } catch { return null; }
}
function attachAudio(player, win, { assetsUrl, assets = null, onFail = null, muted = false }) {
let ctx = null;
let hostMuted = muted === true;
let gone = false;
let out = null;
let voiceBus = null;
let analyser = null;
let analyserData = null;
const buffers = new Map();
const log = [];
const failed = new Set();
const base = assetsBase(assetsUrl, win);
const extras = player.audioPage || null;
const decode = (path) => {
if (!buffers.has(path)) {
const bytes = assets ? Promise.resolve().then(() => assets(path)) : fetch(base ? new URL(path, base) : path).then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`))));
buffers.set(path, bytes
.then(b => ctx.decodeAudioData(b)).catch((err) => { failed.add(path); try { onFail?.(path, err); } catch {   } return null; }));
}
return buffers.get(path);
};
const start = (name, { loop, group, owner, source }) => {
const src = source || player.soundSource(player.scene, name);
const entry = { name, group, owner, started: false };
log.push(entry);
if (!ctx || win.document.hidden || !src) return null;
entry.started = true;
const local = ctx.createGain();
const env = ctx.createGain();
env.connect(local);
local.connect(group === 'voice' ? voiceBus : out);
local.gain.value = 0;
let node = null;
let finished = false;
let paused = false;
let ready = null;
let elapsed = 0;
let began = 0;
const drop = () => { if (!node) return; node.onended = null; try { node.stop(); } catch {   } try { node.disconnect(); } catch {   } node = null; };
const end = () => { finished = true; drop(); env.disconnect(); local.disconnect(); };
const play = () => {
if (finished || paused || !ready || node) return;
let n; let synth = null;
if (src.synth) {
const s = src.synth; const len = s.durationMs / 1000; const left = len - elapsed;
if (left < 0.001) { end(); return; }
synth = elapsed > 0 ? { ...s, from: s.from + (s.to - s.from) * (elapsed / len), durationMs: Math.max(1, Math.round(left * 1000)), attackMs: 0 } : s;
n = synthNode(ctx, synth, env);
} else {
n = ctx.createBufferSource();
n.buffer = ready;
n.loop = loop;
}
n.connect(env);
n.onended = () => { if (node === n && !loop) end(); };
node = n;
began = ctx.currentTime;
if (synth) startSynth(n, ctx, synth.durationMs); else n.start(0, ready.duration ? elapsed % ready.duration : 0);
};
const handle = {
gain(v, ms = 0) {
const p = local.gain; const t = ctx.currentTime;
p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + ms / 1000);
},
pause() { if (paused || finished) return; paused = true; if (node) { elapsed += ctx.currentTime - began; drop(); } },
resume() { if (!paused) return; paused = false; play(); },
stop: end,
done: () => finished,
};
(async () => {
try {
if (src.synth) ready = true;
else {
const buffer = await decode(src.path);
if (finished) return;
if (!buffer) { end(); return; }
ready = buffer;
}
play();
} catch { end(); }
})();
return handle;
};
const mixer = createMixer(start, player.limits);
const levels = () => (hostMuted ? { music: 0, sounds: 0, voice: 0 } : player.mix());
const voiced = new Map();
const lineLog = [];
const dropLine = (address, why) => {
const v = voiced.get(address);
if (!v) return;
voiced.delete(address);
if (v.node) { v.node.onended = null; try { v.node.stop(); } catch {   } try { v.node.disconnect(); } catch {   } }
try { v.gain?.disconnect(); } catch {   }
v.entry.state = why;
if (why !== 'ended' && why !== 'stopped') player.lines.silent(address, v.run);
};
const sayLine = (d) => {
dropLine(d.address, 'stopped');
if (!d.voiced || !d.source?.path) return;
const entry = { address: d.address, line: d.line, run: d.run, state: 'waiting' };
lineLog.push(entry);
const v = { run: d.run, entry, node: null, gain: null, began: 0, at: 0, waited: 0, stalled: 0, offset: 0 };
voiced.set(d.address, v);
if (!ctx || win.document.hidden || !(player.mix().voice > 0)) { dropLine(d.address, 'silent'); return; }
v.gain = ctx.createGain();
v.gain.gain.value = levels().voice;
v.gain.connect(voiceBus);
decode(d.source.path).then((buffer) => {
if (voiced.get(d.address) !== v) return;
if (!buffer) { dropLine(d.address, 'failed'); return; }
if (v.waited > 300) { dropLine(d.address, 'late'); return; }
v.buffer = buffer;
playFrom(d.address, v, 0);
entry.state = 'playing';
}).catch(() => dropLine(d.address, 'failed'));
};
const playFrom = (address, v, offset) => {
const n = ctx.createBufferSource(); n.buffer = v.buffer; n.connect(v.gain);
n.onended = () => { if (voiced.get(address) === v && v.node === n) { v.node = null; v.entry.state = 'ended'; voiced.delete(address); player.lines.align(address, v.run, v.buffer.duration * 1000, true); } };
v.node = n; v.began = ctx.currentTime; v.offset = offset; n.start(0, offset);
};
const stepLines = (ms) => {
const held = player.pausedStage?.();
for (const [address, v] of [...voiced]) {
const line = player.state.blocks[address]?.line;
if (!line || line.run !== v.run) { dropLine(address, 'stopped'); continue; }
if (!player.state.ambient.voice) { dropLine(address, 'silenced'); continue; }
if (v.gain) v.gain.gain.value = levels().voice;
const paused = player.clockHeld ? player.clockHeld(address) : !!held && (address === held || address.startsWith(held + '/'));
if (v.paused) { if (!paused) { v.paused = false; playFrom(address, v, v.offset); } continue; }
if (!v.node) { v.waited += ms; if (v.waited > 300) dropLine(address, 'late'); continue; }
if (paused) { v.paused = true; v.offset += ctx.currentTime - v.began; v.node.onended = null; try { v.node.stop(); } catch {   } v.node = null; continue; }
const pos = (v.offset + (ctx.currentTime - v.began)) * 1000;
if (pos === v.at) { v.stalled += ms; if (v.stalled > 1000) { dropLine(address, 'stalled'); continue; } } else v.stalled = 0;
v.at = pos;
player.lines.align(address, v.run, pos);
}
};
const syncHold = () => {
const stage = player.pausedStage?.();
const st = player.clockStates?.();
mixer.hold(st ? (o) => st.get(o)?.rate === 0 : stage ? (o) => o === stage || o.startsWith(stage + '/') : null);
};
const update = () => {
if (gone) return;
mixer.setLevels(levels());
syncHold();
mixer.prune((owner) => !owner.includes('/') || !!player.state.blocks[owner]);
if (ctx && !win.document.hidden) mixer.music(player.music());
};
const arm = (e) => {
if (!e.isTrusted || ctx || gone) return;
try {
ctx = new win.AudioContext();
out = ctx.createGain();
out.connect(ctx.destination);
voiceBus = ctx.createGain();
voiceBus.connect(out);
if (extras) {
analyser = ctx.createAnalyser();
analyser.fftSize = 1024;
analyserData = new Float32Array(analyser.fftSize);
voiceBus.connect(analyser);
}
ctx.resume().catch(() => {});
} catch { ctx = null; }
update();
};
for (const type of ['pointerdown', 'keydown']) win.addEventListener(type, arm, true);
const shown = () => {
if (gone) return;
if (win.document.hidden) ctx?.suspend().catch(() => {});
else { ctx?.resume().catch(() => {}); update(); }
};
win.document.addEventListener('visibilitychange', shown);
const delivered = ({ deliveries }) => {
if (gone) return;
for (const d of deliveries) {
if (d.kind === 'sound') mixer.play(d.sound, d.group, d.gain, d.address, d.source);
else if (d.kind === 'say') sayLine(d);
else if (d.kind === 'stopLine') dropLine(d.address, 'stopped');
}
update();
};
player.listeners.push(delivered);
const stats = async () => {
await Promise.all(buffers.values());
return { armed: !!ctx, requests: log.length, started: log.filter(e => e.started).length, decoded: buffers.size - failed.size, failed: [...failed], music: mixer.nowPlaying() };
};
const read = () => { analyser.getFloatTimeDomainData(analyserData); const v = levels().voice; return v > 0 ? extras.rms(analyserData) / v : 0; };
const heard = () => !!ctx && !!analyser && !win.document.hidden && levels().voice > 0 && (mixer.voicePlaying() || [...voiced.values()].some(v => v.node));
const mouth = extras ? extras.mouths(player, { read, heard }) : null;
const advance = (ms) => { if (gone) return; syncHold(); mixer.advance(ms); stepLines(ms); mouth?.(ms); };
player.hostMute = (on) => { hostMuted = on === true; if (!gone) update(); };
const destroy = () => {
if (gone) return;
gone = true;
try { mixer.silence(); } catch {   }
for (const address of [...voiced.keys()]) dropLine(address, 'stopped');
for (const type of ['pointerdown', 'keydown']) win.removeEventListener(type, arm, true);
win.document.removeEventListener('visibilitychange', shown);
const i = player.listeners.indexOf(delivered); if (i >= 0) player.listeners.splice(i, 1);
try { ctx?.close?.().catch?.(() => {}); } catch {   }
};
return { mixer, log, update, stats, advance, destroy, lines: lineLog, get armed() { return !!ctx; }, get gone() { return gone; }, get hostMuted() { return hostMuted; } };
}
useAudio(attachAudio);


};
defs[64] = function (exp) { 'use strict'; // engine/v2/src/mixer.mjs
exp.createMixer = createMixer;
function createMixer(start, limits = { soundCopies: 4, oneShotSounds: 16 }) {
const levels = { music: 1, sounds: 1, voice: 1 };
let tracks = [];
let current = null;
let isHeld = null;
const level = (t) => (levels[t.group] ?? 1) * t.fadeLevel * t.gain;
const apply = (t, ramp = 25) => t.handle.gain(Math.max(0, Math.min(1, level(t))), ramp);
const stop = (t) => { t.handle.stop(); tracks = tracks.filter(x => x !== t); if (current === t) current = null; };
const fadeTo = (t, to, ms) => {
if (!ms) { t.fade = null; t.fadeLevel = to; if (!to) stop(t); else apply(t); return; }
t.fade = { from: t.fadeLevel, to, ms, at: 0 };
};
const sync = (t) => {
const held = !!(t.owner && isHeld && isHeld(t.owner));
if (held === t.held) return;
t.held = held;
if (held) t.handle.pause?.(); else t.handle.resume?.();
};
const begin = (name, group, gain, owner, loop, fadeLevel, source) => {
const handle = start(name, { loop, group, owner, source });
if (!handle) return null;
const t = { name, group, gain, owner, loop, handle, fadeLevel, fade: null, held: false };
tracks.push(t);
apply(t, 0);
sync(t);
return t;
};
const oneShots = () => tracks.filter(t => t.group !== 'music');
return {
setLevels(next) {
for (const g of Object.keys(levels)) if (typeof next[g] === 'number') levels[g] = Math.max(0, Math.min(1, next[g]));
for (const t of tracks) apply(t);
},
music(m) {
const want = m?.sound || null;
if (current && current.name === want) {
if (m.gain !== current.gain) { current.gain = m.gain ?? 1; apply(current); }
if ((m.owner ?? null) !== current.owner) { current.owner = m.owner ?? null; sync(current); }
return;
}
const ms = m?.fadeMs ?? 400;
for (const t of tracks.filter(x => x.group === 'music' && x !== current)) stop(t);
const old = current;
current = null;
if (old) fadeTo(old, 0, ms);
if (want) {
current = begin(want, 'music', m.gain ?? 1, m.owner ?? null, true, ms ? 0 : 1);
if (current && ms) fadeTo(current, 1, ms);
}
},
play(name, group, gain = 1, owner = null, source = null) {
if (oneShots().filter(t => t.name === name).length >= limits.soundCopies) return false;
if (oneShots().length >= limits.oneShotSounds) return false;
return !!begin(name, group, gain, owner, false, 1, source);
},
prune(isLive) {
for (const t of oneShots()) if (t.owner && !isLive(t.owner)) stop(t);
},
hold(fn) { isHeld = fn; for (const t of tracks) sync(t); },
advance(ms) {
for (const t of [...tracks]) {
if (t.handle.done()) { stop(t); continue; }
if (!t.fade) continue;
const f = t.fade;
f.at += ms;
const p = Math.min(1, f.at / f.ms);
t.fadeLevel = f.from + (f.to - f.from) * p;
if (p === 1) { t.fade = null; if (!f.to) { stop(t); continue; } }
apply(t);
}
},
silence() { for (const t of [...tracks]) stop(t); },
voicePlaying() { return tracks.some(t => t.group === 'voice' && !t.held); },
busy() { return tracks.length > 0; },
tracks() { return tracks.map(t => ({ name: t.name, group: t.group, owner: t.owner, level: +level(t).toFixed(4), fading: !!t.fade, held: t.held })); },
nowPlaying() { return current?.name || null; },
};
}


};
defs[65] = function (exp) { 'use strict'; // engine/v2/web/idle-web.mjs
exp.idleLoops = idleLoops;
const { handOver, cssKeyframes } = req(66);
const { moveControls } = req(25);
const { useMover } = req(31);
const { useIdle } = req(30);
const DRIFT = 20;
function idleLoops(player, state, manualClock = false) {
let running = new Map();
let seen = [];
const takes = (addr, cid, f, memo) => {
const doc = player.def(addr); const block = player.state.blocks[addr];
const { plan } = state.stopped ? {} : handOver(doc.clips[cid], state.drawing.theme, { addr, cid, run: block.clips[cid], f, doc, block, reduced: player.state.ambient?.reducedMotion, mouths: player.mouthLooks || [] });
const ok = !!plan?.effects.every(e => typeof f.byLocal.get(e.target).dom?.animate === 'function');
if (ok) (memo.idle ??= new Map()).set(cid, { plan, f });
return ok;
};
const sync = () => {
const d = state.drawing;
if (d && d.handoff !== me && !state.destroyed && !state.stopped) {
d.handoff = me;
if (Object.values(player.state.blocks).some(b => Object.keys(b.clips || {}).length)) { player.noteChanged('all'); state.repaint?.(); }
}
const memos = state.destroyed ? [] : Object.entries(d?.memo || {});
if (memos.length !== seen.length || memos.some(([a, m], i) => seen[i][0] !== a || seen[i][1] !== m)) {
seen = memos;
const next = new Map();
for (const [addr, { idle }] of memos) {
for (const [cid, { plan, f }] of idle || []) {
for (const e of plan.effects) {
const node = f.byLocal.get(e.target); const el = node.dom; const key = `${addr}|${cid}|${e.target}|${e.property}`;
let en = running.get(key);
if (en?.el !== el) {
let anim;
try { anim = el.animate(cssKeyframes(e, String(node.attrs['data-hsvg-pivot'] || '0 0').split(/\s+/).map(Number)), { duration: plan.durationMs, iterations: plan.iterations, direction: plan.direction, fill: plan.fill }); } catch { continue; }
anim.pause();
en = { el, anim, addr, cid, fresh: true };
}
next.set(key, en);
}
}
}
for (const [key, en] of running) if (next.get(key) !== en) en.anim.cancel();
running = next;
}
if (!running.size) return;
const still = manualClock || state.stopped || state.destroyed || state.host?.paused;
const rates = still ? null : player.clockRates();
for (const en of running.values()) {
const run = player.state.blocks[en.addr]?.clips?.[en.cid];
if (!run) continue;
const a = en.anim; const speed = run.speed || 1;
const local = Math.max(0, (player.state.now - run.startedAt) * speed);
const rate = still ? 0 : (rates?.get(en.addr) ?? 1) * speed;
if (rate && a.playbackRate !== rate) a.playbackRate = rate;
if (en.fresh || !(Math.abs(a.currentTime - local) <= (rate ? DRIFT * rate : 0.5))) a.currentTime = local;
if (!rate && a.playState !== 'paused') a.pause();
if (rate && a.playState !== 'running') a.play();
en.fresh = false;
}
};
const playing = () => [...running.keys()].sort();
const freeze = () => { for (const en of running.values()) en.anim.pause(); };
const me = { takes, sync, freeze, destroy: () => { seen = [0]; sync(); }, playing };
return me;
}
useIdle(idleLoops);
useMover(moveControls);


};
defs[66] = function (exp) { 'use strict'; // engine/v2/src/idle-loops.mjs
exp.idlePlan = idlePlan; exp.transformCss = transformCss; exp.handOver = handOver;
const { channelOf } = req(7);
const NAMED = { ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
function curve(e, theme) {
if (e === 'hold') return e;
if (e === 'theme') return curve(theme?.motion?.easing);
const c = typeof e === 'string' && e.startsWith('cubic-bezier(') ? e.slice(13, -1).split(',').map(Number) : Array.isArray(e) ? e : Object.hasOwn(NAMED, e) && NAMED[e];
return !c ? 0 : c.length === 4 && c.every(Number.isFinite) && c[0] >= 0 && c[0] <= 1 && c[2] >= 0 && c[2] <= 1 && c;
}
const css = (c) => (c === 'hold' ? 'steps(1, end)' : c ? `cubic-bezier(${c})` : c === 0 ? 'linear' : null);
const cssEasing = (e, theme) => css(curve(e, theme));
function head(c, s) {
if (!c || c === 'hold') return [0, c ? 0 : s];
const [x1, y1, x2, y2] = c;
const bez = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
let lo = 0; let hi = 1;
for (let i = 0; i < 48; i++) { const mid = (lo + hi) / 2; if (bez(mid, x1, x2) < s) lo = mid; else hi = mid; }
const t = (lo + hi) / 2; const y = bez(t, y1, y2); const x = bez(t, x1, x2);
if (Math.abs(y) < 1e-9) return [false, 0];
const l = (a, b) => a + (b - a) * t;
const q = [t * x1 / x, t * y1 / y, l(t * x1, l(x1, x2)) / x, l(t * y1, l(y1, y2)) / y];
return [q[0] >= 0 && q[0] <= 1 && q[2] >= 0 && q[2] <= 1 && q, y];
}
function idlePlan(clip, theme) {
const dur = clip?.durationMs; const loops = clip?.loop === true ? Infinity : clip?.loop;
if (!(dur > 0 && loops >= 2)) return { why: 'loop' };
if (clip.markers?.length) return { why: 'markers' };
const groups = new Map();
for (const tr of clip.tracks || []) {
const ch = channelOf(tr);
const property = ch === 'opacity' ? ch : /^(translate|rotate|skew|scale)/.test(ch) && 'transform'; const keys = tr.keys || [];
if (!property || !keys.length) return { why: 'channel' };
if (keys.some(k => typeof k[1] !== 'number' || (k[1] < 0 && ch[1] === 'c'))) return { why: 'value' };
for (const [target, delay] of [[tr.target, 0], ...(tr.stagger?.targets || []).map((x, i) => [x, (i + 1) * tr.stagger.eachMs])]) {
let ks = keys.map(k => [k[0] + delay, k[1], curve(k[2], theme)]);
const i = ks.findIndex(k => k[0] > dur);
if (i === 0) ks = [[0, ks[0][1], 0]];
else if (i > 0) {
const [t0, a] = ks[i - 1]; const [t1, b, c] = ks[i];
const [cut, y] = t0 < dur ? head(c, (dur - t0) / (t1 - t0)) : [];
ks = [...ks.slice(0, i), ...(t0 < dur ? [[dur, a + (b - a) * y, cut]] : [])];
}
if (ks.some(k => k[2] === false)) return { why: 'easing' };
const sig = JSON.stringify(ks.map((k, j) => [k[0], j && css(k[2])]));
const g = groups.get(target + property) || { target, property, sig, keys: ks.map(k => ({ offset: k[0] / dur, easing: 'linear', channels: {} })) };
groups.set(target + property, g);
if (g.sig !== sig) return { why: 'keys' };
ks.forEach((k, j) => { g.keys[j].channels[ch] = k[1]; if (j) g.keys[j - 1].easing = css(k[2]); });
}
}
const effects = [...groups.values()].map(({ target, property, keys }) => {
const first = keys[0]; const last = keys[keys.length - 1];
return { target, property, keyframes: [...(first.offset > 0 ? [{ ...first, offset: 0, easing: 'linear' }] : []), ...keys, ...(last.offset < 1 ? [{ ...last, offset: 1 }] : [])] };
});
if (!effects.length) return { why: 'channel' };
return { plan: { durationMs: dur, iterations: loops, direction: clip.loopMode === 'ping-pong' ? 'alternate' : 'normal', fill: loops < Infinity ? 'forwards' : 'none', effects } };
}
const num = (x) => Math.round(x * 1e6) / 1e6;
function transformCss(ch, [px = 0, py = 0] = []) {
const s = ch.scale;
return `translate(${num(ch['translate-x'] ?? 0)}px, ${num(ch['translate-y'] ?? 0)}px) translate(${num(px)}px, ${num(py)}px) rotate(${num(ch.rotate ?? 0)}deg) skewX(${num(ch.skew ?? 0)}deg) scale(${num(s ?? ch['scale-x'] ?? 1)}, ${num(s ?? ch['scale-y'] ?? 1)}) translate(${num(-px)}px, ${num(-py)}px)`;
}
const cssKeyframes = (effect, pivot) => effect.keyframes.map(({ offset, easing, channels }) => ({ offset, easing, [effect.property]: effect.property === 'opacity' ? String(num(channels.opacity)) : transformCss(channels, pivot) }));
const plans = new WeakMap();
function leaves(o, out = new Set()) {
if (typeof o === 'string') out.add(o);
else if (o && typeof o === 'object') for (const v of Object.values(o)) leaves(v, out);
return out;
}
const named = new WeakMap();
function handOver(clip, theme, { addr, cid, run, f, doc, block, reduced, mouths = [] }) {
let c = plans.get(clip);
if (!c || c[0] !== theme) plans.set(clip, (c = [theme, idlePlan(clip, theme)]));
const { plan } = c[1];
const no = (why) => ({ why });
if (!plan) return c[1];
if (!run || run.keptAt !== undefined || run.ended || run.dropped?.length) return no('run');
if (reduced === true && clip.reducedMotion !== 'keep') return no('reduced');
if (Object.keys(block?.physics?.bodies || {}).length) return no('physics');
if ([...f.byLocal.values()].some(x => x.attrs['data-hsvg-follow'])) return no('follow');
let w = named.get(doc);
if (!w) named.set(doc, (w = { bindings: leaves(doc.bindings), controls: leaves(Object.values(doc.controls || {}).filter(k => /^(slider|dial|drag)$/.test(k?.kind))), clips: new Map() }));
const inClip = (c) => { if (!w.clips.has(c)) w.clips.set(c, leaves(doc.clips?.[c])); return w.clips.get(c); };
const mine = plan.effects.map(e => e.target);
for (const target of mine) {
const n = f.byLocal.get(target);
if (!n || n.name === 'svg' || n.base?.transform) return no('part');
if (w.bindings.has(target)) return no('binding');
if (w.controls.has(target)) return no('control');
if (Object.keys(block.clips).some(c => c !== cid && inClip(c).has(target))) return no('clip');
}
return mouths.some(m => m.address === addr && mine.includes(m.target)) ? no('mouth') : { plan };
}

exp.cssEasing = cssEasing; exp.cssKeyframes = cssKeyframes;
};
defs[67] = function (exp) { 'use strict'; // engine/v2/web/drag-web.mjs
exp.screenFix = screenFix; exp.keyStep = keyStep;
const { drag } = req(30);
const OUTPUT_EVENTS_PER_SECOND = 30;
const KEY_QUIET_MS = 500;
const calmEvents = (frame, clock) => (deliver, assetEvent, player = {}) => {
const sent = new Set(); const later = new Map(); const windows = new Map();
let queued = false; let dead = false; let holds = 0; const held = new Map();
const next = () => { if (!queued && !dead) { queued = true; frame(tick); } };
const free = ([name, d], now) => {
if (name === 'hsvg.changed') { if (d.by !== 'host' && sent.has(d.name)) return false; sent.add(d.name); return true; }
if (!assetEvent(name)) return true;
let w = windows.get(name);
if (!w || now - w[0] >= 1000) windows.set(name, w = [now, 0]);
return w[1] < OUTPUT_EVENTS_PER_SECOND && ++w[1] > 0;
};
const keyOf = ([name, d]) => (name === 'hsvg.changed' ? ` ${d.name}` : name);
function tick() {
queued = false;
if (dead) return;
sent.clear();
const now = clock(); const list = [];
for (const [k, x] of later) if (free(x, now)) { later.delete(k); list.push(x); }
deliver(list);
if (later.size || list.length) next();
}
const calm = {
calmed(list) {
const now = clock();
return list.filter((x) => {
const k = keyOf(x);
if (holds && k[0] === ' ' && x[1].by === 'person') { x[1].held = true; held.set(x[1].name, x[1].value); }
next();
if ((k[0] === ' ' || !later.has(k)) && free(x, now)) { later.delete(k); return true; }
later.set(k, x);
return false;
});
},
hold(down) {
if (dead || (down && ++holds) || !holds || --holds) return;
const list = [];
for (const [k, x] of later) if (k[0] === ' ') { later.delete(k); sent.add(x[1].name); list.push(x); }
for (const [name, value] of held) list.push(['hsvg.settled', { name, value }]);
held.clear();
deliver(list);
},
stop() { dead = true; later.clear(); },
};
player.onPersonHold = calm.hold;
return calm;
};
const holds = (player, win) => {
const on = new Set(); let quiet = 0;
const hold = (what, down) => {
if (what === 'key' || !what) { win.clearTimeout(quiet); if (down) quiet = win.setTimeout(() => hold('key', false), KEY_QUIET_MS); }
if (what && on.has(what) !== down) { on[down ? 'add' : 'delete'](what); player.onPersonHold?.(down); }
};
return hold;
};
function screenFix(m, box, rect) {
if (!m || !box || !rect || !(box.width > 0) || !(box.height > 0)) return null;
const xs = []; const ys = [];
for (const [x, y] of [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]]) {
xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f);
}
const p = { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
const pw = p.right - p.left; const ph = p.bottom - p.top;
const rw = rect.width; const rh = rect.height; const rl = rect.left; const rt = rect.top;
if (![pw, ph, rw, rh, rl, rt].every(Number.isFinite) || !(rw > 0.5 || rh > 0.5)) return null;
const tol = Math.max(0.5, 0.005 * Math.max(rw, rh, pw, ph));
if (Math.abs(p.left - rl) <= tol && Math.abs(p.top - rt) <= tol && Math.abs(p.right - (rl + rw)) <= tol && Math.abs(p.bottom - (rt + rh)) <= tol) return null;
const sx = pw > 1 && rw > 1 ? rw / pw : null; const sy = ph > 1 && rh > 1 ? rh / ph : null;
if (sx === null && sy === null) return null;
if (sx !== null && sy !== null && Math.abs(sx / sy - 1) > 0.02) return null;
const s = sx !== null && sy !== null ? (rw + rh) / (pw + ph) : (sx ?? sy);
if (!(s > 0.02 && s < 50)) return null;
return { a: s, b: 0, c: 0, d: s, e: rl + rw / 2 - s * (p.left + pw / 2), f: rt + rh / 2 - s * (p.top + ph / 2) };
}
let screens = new WeakMap();
function screen(parent) {
const m = parent?.getScreenCTM?.();
if (!m) return m;
const key = [m.a, m.b, m.c, m.d, m.e, m.f].join();
const was = screens.get(parent);
if (was?.key === key) return was.m;
const u = 1 / (Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1);
const box = { x: 0, y: 0, width: 100 * u, height: 40 * u };
const probe = parent.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'rect');
for (const [k, v] of Object.entries({ width: box.width, height: box.height, 'pointer-events': 'none', 'aria-hidden': 'true', style: 'fill:none;stroke:none;visibility:hidden;transform:none' })) probe.setAttribute(k, String(v));
let rect = null;
try { parent.appendChild(probe); rect = probe.getBoundingClientRect(); } catch { rect = null; } finally { probe.remove(); }
const f = screenFix(m, box, rect);
const fixed = f ? new DOMMatrix([f.a, f.b, f.c, f.d, f.e, f.f]).multiply(m) : m;
screens.set(parent, { key, m: fixed });
return fixed;
}
const fresh = () => { screens = new WeakMap(); };
for (const type of ['pointerdown', 'keydown']) globalThis.addEventListener?.(type, fresh, true);
function keyStep(code, travel) {
const dir = code === 'ArrowLeft' || code === 'ArrowDown' || code === 'Home' || code === 'PageDown' ? -1 : 1;
const sideways = code === 'ArrowLeft' || code === 'ArrowRight';
return sideways && travel && Math.abs(travel.x) > Math.abs(travel.y) && travel.x < 0 ? -dir : dir;
}
const travel = (it) => {
const pm = it.el.parentNode?.getScreenCTM?.();
if (!pm) return null;
const [a, b] = it.c.range || [0, 1];
return it.c.axis === 'y' ? { x: pm.c * (b - a), y: pm.d * (b - a) } : { x: pm.a * (b - a), y: pm.b * (b - a) };
};
drag.part = ({ calm: calmEvents((fn) => requestAnimationFrame(fn), () => performance.now()), screen, holds, key: (code, it) => { const t = travel(it); return t && keyStep(code, t); } });

exp.OUTPUT_EVENTS_PER_SECOND = OUTPUT_EVENTS_PER_SECOND; exp.KEY_QUIET_MS = KEY_QUIET_MS; exp.calmEvents = calmEvents; exp.holds = holds; exp.travel = travel;
};
const __hsvg = req(0);
export const { mount, mountAsync, check, useSchemas, sharedSchemas, HyperSvgAsset, VERSION, elementVersion, repack, readAsset, stillOf, describe, checkedParts, logicPort } = __hsvg;
