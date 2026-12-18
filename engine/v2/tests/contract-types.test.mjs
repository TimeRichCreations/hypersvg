// The TypeScript contract file (tools/contract-types.mjs): a .d.ts made from a HyperSVG's checked contract and the
// host API of spec 10.16. The committed files in contract-types/ are what the tool makes, byte for byte, so the types
// cannot drift from the contract or the stable API. No browser, no TypeScript compiler.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { contractTypes, contractOf, checkedContract, HOST_TYPES } from '../tools/contract-types.mjs';
import { HOST_API, ELEMENT, OUTPUTS } from './api1-stable.test.mjs';
import { loadExperience, folderSource } from '../src/load.mjs';
import { logic } from '../src/logic-core.mjs';
import { HyperSvgAsset } from '../web/asset-lean.mjs';
import { repo, eq, ok, schemas } from './helpers.mjs';

const here = path.join(repo, 'engine', 'v2', 'tests', 'contract-types');
const tool = path.join(repo, 'engine', 'v2', 'tools', 'contract-types.mjs');
const committed = (f) => fs.readFileSync(path.join(here, f), 'utf8').replace(/\r\n/g, '\n');
const SAMPLES = { 'lamp.d.ts': path.join(repo, 'docs', 'guide', 'examples', 'lamp'), 'roadster.d.ts': path.join(here, 'roadster') };
const node = (args) => spawnSync(process.execPath, args, { encoding: 'utf8' });
// The members an interface of HOST_TYPES declares, by name.
function members(name) {
  const m = new RegExp(`export interface ${name}\\b[^{]*\\{([\\s\\S]*?)\\n\\}`).exec(HOST_TYPES);
  if (!m) throw new Error(`no interface ${name}`);
  return [...m[1].matchAll(/^ {2}(?:readonly )?"?([\w.]+)"?\??[(<:]/gm)].map(x => x[1]);
}

// ---------- the shapes: a small reader of the signatures the tool writes ----------
// Splits at the commas (or semicolons) that are not inside brackets: "a: (x: T) => void, b?: U" -> two parts.
function splitTop(text, sep = ',') {
  const out = []; let depth = 0; let cur = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if ('(<{['.includes(c)) depth++;
    else if (')>}]'.includes(c) && !(c === '>' && text[i - 1] === '=')) depth--;
    if (c === sep && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
// The text between the bracket at i and its partner.
function inside(text, i) {
  const close = { '(': ')', '{': '}', '<': '>' }[text[i]];
  let depth = 0;
  for (let j = i; j < text.length; j++) {
    if (text[j] === text[i]) depth++;
    else if (text[j] === close && !(close === '>' && text[j - 1] === '=')) { depth--; if (!depth) return text.slice(i + 1, j); }
  }
  throw new Error(`no partner for ${text[i]} at ${i}`);
}
// The members of an interface of a .d.ts text: {name: {method, optional, readonly, params: [{name, optional, type}], type}}.
function shapes(dts, name) {
  const m = new RegExp(`export interface ${name}\\b[^{]*\\{`).exec(dts);
  if (!m) throw new Error(`no interface ${name}`);
  const body = inside(dts, m.index + m[0].length - 1).replace(/\/\*\*[\s\S]*?\*\//g, '');
  const out = {};
  for (const line of splitTop(body, ';')) {
    const x = /^(readonly )?"?([\w.]+)"?(\?)?(<[^(]*>)?(\(|:)/.exec(line);
    if (!x) throw new Error(`cannot read ${line}`);
    const [, ro, key, opt, , kind] = x;
    if (kind === '(') {
      const at = line.indexOf('(');
      const params = inside(line, at);
      const type = line.slice(at + params.length + 2).replace(/^:\s*/, '');
      out[key] = { method: true, optional: !!opt, params: splitTop(params).map(p => { const y = /^(\w+)(\?)?:\s*([\s\S]+)$/.exec(p); return { name: y[1], optional: !!y[2], type: y[3] }; }), type };
    } else out[key] = { method: false, optional: !!opt, readonly: !!ro, type: line.slice(line.indexOf(':') + 1).trim() };
  }
  return out;
}
// The parameters of a function as written: its names, before and after a default.
const paramsOf = (fn) => { const t = fn.toString(); return splitTop(inside(t, t.indexOf('('))).filter(Boolean); };
// A value against a TypeScript type the tool writes for a value: number, boolean, string, a union of words, Wording.
function fits(v, type) {
  if (type === 'number' || type === 'boolean' || type === 'string') return typeof v === type;
  if (type === 'Wording') return typeof v === 'string' || (v !== null && typeof v === 'object');
  if (/^"[^"]*"( \| "[^"]*")*$/.test(type)) return type.split(' | ').map(w => JSON.parse(w)).includes(v);
  if (type === 'unknown') return true;
  throw new Error(`no test for the type ${type}`);
}
const keysOf = (shape) => Object.keys(shape).sort();
// The fields of an object type written inline, "{ a: T; b?: U }": {a: true, b: false} (true: required).
const fieldsOf = (type) => Object.fromEntries(splitTop(inside(type.trim(), 0), ';').map(x => { const y = /^"?([\w.]+)"?(\?)?:/.exec(x); return [y[1], !y[2]]; }));
const required = (shape) => Object.entries(shape).filter(([, m]) => !m.optional).map(([k]) => k).sort();
// A playing roadster, as a host sees it (the host API of 10.16 is the same object in every mount).
async function playing() {
  const exp = loadExperience(await folderSource(SAMPLES['roadster.d.ts']), schemas()).experience;
  const errors = [];
  const l = logic(exp, { epochMs: 0, onError: (d) => errors.push(d) });
  l.start();
  return { l, host: l.host, errors };
}

export const tests = {
  async 'the committed .d.ts files are what the tool makes, byte for byte (they cannot drift)'() {
    for (const [file, folder] of Object.entries(SAMPLES)) {
      const made = contractTypes(await checkedContract(folder, { schemas: schemas() }));
      eq(made, committed(file), `${file} is stale: node engine/v2/tools/contract-types.mjs ${path.relative(repo, folder)} engine/v2/tests/contract-types/${file}`);
      eq(contractTypes(await checkedContract(folder, { schemas: schemas() })), made, `${file}: making it again gives the same bytes`);
    }
    eq(contractTypes(null), committed('hypersvg-host.d.ts'), 'hypersvg-host.d.ts is stale: node engine/v2/tools/contract-types.mjs --player engine/v2/tests/contract-types/hypersvg-host.d.ts');
  },
  'the host API types name every stable call, element member and built-in output of 10.16'() {
    const host = members('Host');
    eq([...HOST_API.stable, ...HOST_API.stableAsset].filter(n => !host.includes(n)), [], 'a stable call of the host API is missing from Host');
    eq(host.filter(n => ![...HOST_API.stable, ...HOST_API.stableAsset, ...HOST_API.experimental].includes(n)), [], 'Host names a call 10.16 does not list');
    // nonce is HTMLElement's own; version is the class's static.
    const element = members('HyperSvgAssetElement');
    eq(ELEMENT.members.stable.filter(n => !['nonce'].includes(n) && !element.includes(n)), [], 'a stable member of the element is missing');
    const built = members('BuiltInOutputs');
    eq(OUTPUTS.stable.filter(n => !built.includes(n)), [], 'a stable built-in output is missing');
    for (const e of ['hsvg:changed', 'hsvg:error']) ok(HOST_TYPES.includes(`"${e}"`), `the element event ${e}`);
  },
  async 'the host API types have the shapes of the running host: parameters, properties and what each call gives'() {
    const dts = committed('roadster.d.ts');
    const H = shapes(dts, 'Host');
    const { l, host, errors } = await playing();
    // Every method: its parameters, as many as the code takes, the optional ones last and as many as have a default.
    for (const [name, m] of Object.entries(H)) {
      // inputs() and outputs() come with the HyperSVG mount; a call the .d.ts marks optional (place?, bounds?, ...) with
      // the page or the mount, not with logic().
      if (!m.method || ['inputs', 'outputs'].includes(name) || (m.optional && host[name] === undefined)) continue;
      eq(typeof host[name], 'function', `${name} is a call`);
      const code = paramsOf(host[name]);
      eq(m.params.length, code.length, `${name}: the .d.ts gives ${m.params.length} parameters, the code takes ${code.length} (${code.join(', ')})`);
      eq(m.params.filter(p => !p.optional).length, host[name].length, `${name}: required parameters`);
      m.params.forEach((p, i) => eq(p.optional, /=/.test(code[i]), `${name}: ${p.name} is optional exactly when the code gives it a default`));
    }
    // A property: paused is read only, a boolean.
    const d = Object.getOwnPropertyDescriptor(host, 'paused');
    ok(H.paused.readonly && d.get && !d.set && fits(host.paused, H.paused.type), 'paused is a readonly boolean');
    // What each call gives.
    eq(H.on.type, '() => void');
    const heard = [];
    const off = host.on('honked', (e) => heard.push(e));
    eq(typeof off, 'function', 'on() gives a function that stops listening');
    const changed = [];
    host.on('hsvg.changed', (e) => changed.push(e));
    eq(H.emit.type, 'Promise<Emitted>');
    const p = host.emit('honk');
    ok(p instanceof Promise, 'emit() gives a promise');
    const emitted = await p;
    eq(Object.keys(emitted).sort(), keysOf(shapes(dts, 'Emitted')), 'the promise resolves with an Emitted');
    ok(emitted.outputs.length > 0, 'the honk sent an output');
    for (const o of emitted.outputs) eq(Object.keys(o).sort(), ['detail', 'name'], 'Emitted.outputs: {name, detail}');
    eq(shapes(dts, 'Emitted').outputs.type, 'ReadonlyArray<{ readonly name: string; readonly detail: unknown }>');
    eq(Object.keys(heard[0]).sort(), keysOf(shapes(dts, 'HostEvent')), 'a listener gets a HostEvent');
    eq(Object.keys(heard[0].detail).sort(), keysOf(fieldsOf(shapes(dts, 'Outputs').honked.type)), 'the event detail is its Outputs payload');
    ok(fits(heard[0].detail.times, 'number'));
    eq(H.scene.type, 'string'); ok(fits(host.scene(), 'string'));
    for (const v of ['pause', 'resume', 'destroy', 'mute']) eq(H[v].type, 'void', `${v} gives nothing`);
    eq([host.pause('x'), host.resume('x'), host.mute(false)], [undefined, undefined, undefined]);
    // read(): every Readable name, its value of its type; set(): every Inputs name takes a value of its type.
    const R = shapes(dts, 'Readable');
    for (const [k, m] of Object.entries(R)) ok(fits(host.read(k), m.type), `read(${k}) gives ${m.type}: ${JSON.stringify(host.read(k))}`);
    host.set('roofOpen', true);
    const ch = changed.at(-1);
    const cf = fieldsOf(shapes(dts, 'BuiltInOutputs')['hsvg.changed'].type); // held is optional: only while a person holds a control
    ok(Object.keys(ch.detail).every(k => k in cf) && Object.entries(cf).every(([k, req]) => !req || k in ch.detail), `hsvg.changed has the BuiltInOutputs shape: ${JSON.stringify(ch.detail)}`);
    // entered: the built-in output's keys are the .d.ts ones.
    const B = shapes(dts, 'BuiltInOutputs');
    const entered = l.heard.find(x => x.name === 'entered');
    const want = fieldsOf(B.entered.type);
    ok(Object.keys(entered.detail).every(k => k in want), `entered: ${JSON.stringify(entered.detail)} has only the keys of BuiltInOutputs.entered`);
    ok(Object.entries(want).every(([k, req]) => !req || k in entered.detail), 'entered has every required key');
    // A listener that throws reaches onError with a HostError.
    host.on('honked', () => { throw new Error('boom'); });
    await host.emit('honk');
    const E = shapes(dts, 'HostError');
    ok(errors.length === 1 && Object.keys(errors[0]).every(k => k in E) && required(E).every(k => k in errors[0]), `the error detail is a HostError: ${JSON.stringify(errors)}`);
    off();
  },
  'inputs(), outputs() and the element have the shapes the .d.ts gives'() {
    const dts = HOST_TYPES;
    // inputs() and outputs() are added by the HyperSVG mount (asset-lean.mjs): its entry keys are those of InputInfo.
    const src = fs.readFileSync(path.join(repo, 'engine', 'v2', 'web', 'asset-lean.mjs'), 'utf8');
    const bounds = JSON.parse(/const BOUNDS = (\[[^\]]*\])/.exec(src)[1].replace(/'/g, '"'));
    eq(keysOf(shapes(dts, 'InputInfo')), ['initial', 'kind', 'name', 'value', ...bounds].sort(), 'InputInfo: name, kind, the bounds, initial and value');
    ok(/host\.outputs = \(\) => [^\n]*\(\{ name, kind: o\.kind \}\)/.test(src), 'outputs() gives {name, kind}');
    eq(keysOf(shapes(dts, 'OutputInfo')), ['kind', 'name']);
    const H = shapes(dts, 'Host');
    for (const k of ['inputs', 'outputs']) eq([H[k].params.length, H[k].type], [0, k === 'inputs' ? 'InputInfo[]' : 'OutputInfo[]']);
    // The element: each call takes the parameters the class takes, and reads as the Host call of the same name.
    const El = shapes(dts, 'HyperSvgAssetElement');
    for (const [name, m] of Object.entries(El)) {
      if (!m.method) continue;
      const fn = HyperSvgAsset.prototype[name];
      eq(typeof fn, 'function', `the element's ${name}`);
      eq([m.params.length, m.params.filter(p => !p.optional).length], [paramsOf(fn).length, fn.length], `the element's ${name}: parameters`);
      eq(JSON.stringify(m), JSON.stringify(H[name]), `the element's ${name} reads as Host.${name}`);
    }
    const desc = (k) => Object.getOwnPropertyDescriptor(HyperSvgAsset.prototype, k);
    ok(El.host.readonly && desc('host').get && !desc('host').set, 'host is read only');
    ok(!El.colors.readonly && desc('colors').get && desc('colors').set, 'colors is read and written');
    const el = new HyperSvgAsset();
    ok(!El.ready.readonly && el.ready === null && /\| null$/.test(El.ready.type), 'ready starts as null');
    eq(typeof HyperSvgAsset.version, 'string');
  },
  'the shape reader sees a signature that drifted'() {
    const bad = HOST_TYPES.replace('emit<K extends keyof Triggers>(name: K, payload?: Triggers[K]): Promise<Emitted>;', 'emit<K extends keyof Triggers>(name: K, payload: Triggers[K], when?: number): Emitted;');
    const e = shapes(bad, 'Host').emit;
    eq([e.params.length, e.params.filter(p => !p.optional).length, e.type], [3, 2, 'Emitted']);
    eq(shapes(HOST_TYPES, 'Host').on.params.map(p => [p.name, p.type]), [['name', 'K'], ['listener', '(event: HostEvent<K>) => void']]);
  },
  async 'every kind of input and output gets its type; free text is not readable'() {
    const c = contractOf(await checkedContract(SAMPLES['roadster.d.ts'], { schemas: schemas() }));
    const type = (list, n) => list.find(([k]) => k === n)?.[2];
    eq(type(c.inputs, 'colour'), '"ocean" | "ember" | "moss"', 'an enum knob is a union of its words');
    eq(type(c.inputs, 'length'), 'number');
    eq(type(c.inputs, 'roofOpen'), 'boolean');
    eq(type(c.inputs, 'headline'), 'Wording', 'words take plain text or text by tier or language');
    eq(type(c.inputs, 'shopLink'), 'string', 'an address is plain text');
    ok(type(c.inputs, 'note') && !type(c.readable, 'note'), 'free text is set, never read (E-HOST-PRIVATE)');
    eq(type(c.readable, 'honkCount'), 'number', 'a result is read');
    eq(c.inputs.map(([k]) => k).filter(k => ['honk', 'pick'].includes(k)), [], 'a trigger is not set');
    eq(type(c.triggers, 'honk'), '{}');
    ok(/choice: "left" \| "right";/.test(type(c.triggers, 'pick')), 'a trigger payload is its object type');
    ok(/times: number;/.test(type(c.outputs, 'honked')), 'an event payload');
    eq(type(c.outputs, 'turned'), '{}');
    ok(/^RecordRow<\{\n\s+way: string;\n\s+\}>$/.test(type(c.outputs, 'turns')), type(c.outputs, 'turns'));
  },
  async 'a changed contract gives a changed file'() {
    const exp = await checkedContract(SAMPLES['lamp.d.ts'], { schemas: schemas() });
    const doc = structuredClone(exp.doc);
    doc.inputs.glow = { kind: 'knob', type: 'number', minimum: 0, maximum: 1, initial: 0.5 };
    const made = contractTypes({ doc });
    ok(made !== committed('lamp.d.ts') && made.includes('  glow: number;'), 'a new knob is in Inputs');
  },
  async 'the command line: a folder, a HyperSVG, --player; a folder with an error gives no types'() {
    const out = fs.mkdtempSync(path.join(os.tmpdir(), 'hsvg-types-'));
    try {
      let r = node([tool, SAMPLES['lamp.d.ts']]);
      eq(r.status, 0, r.stdout + r.stderr);
      eq(r.stdout, committed('lamp.d.ts'), 'printed without an out file');
      r = node([path.join(repo, 'engine', 'v2', 'tools', 'pack.mjs'), '--asset', SAMPLES['roadster.d.ts'], out, '--types']);
      eq(r.status, 0, r.stdout + r.stderr);
      eq(fs.readFileSync(path.join(out, 'roadster.d.ts'), 'utf8'), committed('roadster.d.ts'), 'pack --asset --types writes <id>.d.ts beside <id>.svg');
      r = node([tool, path.join(out, 'roadster.svg'), path.join(out, 'again.d.ts')]);
      eq(r.status, 0, r.stdout + r.stderr);
      eq(fs.readFileSync(path.join(out, 'again.d.ts'), 'utf8'), committed('roadster.d.ts'), 'a packed HyperSVG gives the same types as its folder');
      r = node([tool, '--player']);
      eq(r.stdout, committed('hypersvg-host.d.ts'));
      const bad = path.join(out, 'bad');
      fs.cpSync(SAMPLES['lamp.d.ts'], bad, { recursive: true });
      const top = JSON.parse(fs.readFileSync(path.join(bad, 'experience.json'), 'utf8'));
      top.inputs.lit.type = 'colour';
      fs.writeFileSync(path.join(bad, 'experience.json'), JSON.stringify(top));
      r = node([tool, bad]);
      eq(r.status, 1, 'an error gives no types');
      ok(r.stdout.includes('no types: the checker found'), r.stdout);
    } finally { fs.rmSync(out, { recursive: true, force: true }); }
  },
  'colors() may give refused: true; still() takes colors: null; emit() says it waits for the step\'s clips'() {
    const host = committed('hypersvg-host.d.ts');
    ok(/colors\?\(set[^\n]*dropped: string\[\]; refused\?: true \} \| null;/.test(host), 'a refused set gives refused: true (10.16)');
    ok(/still\?\(options\?: \{[^}]*colors\?: \{ \[role: string\]: string \} \| null;/.test(host), 'still() takes no host colours with null');
    ok(/Fires a trigger;[^\n]*the clips its step started have ended/.test(host), 'emit() waits for the clips its step started');
  },
};

