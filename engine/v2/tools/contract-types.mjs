// A TypeScript contract file (.d.ts) of a HyperSVG, made from its checked contract: the inputs (knobs, content fields,
// triggers) and outputs (events, records, results) its experience.json declares, and the host API of a HyperSVG mount
// as spec 10.16 lists it (10.6, 10.14). A developer who embeds the asset gets typed set(), read(), emit() and on().
// The file is made, never written by hand, so it cannot drift from the contract: make it again after a change.
//
// Usage: node engine/v2/tools/contract-types.mjs <asset folder | file.svg> [<out.d.ts>]   # one asset's contract
//        node engine/v2/tools/contract-types.mjs --player [<out.d.ts>]                     # the host API alone
//        node engine/v2/tools/pack.mjs --asset <asset folder> <out> --types                 # <out>/<id>.d.ts beside <id>.svg
// Without <out.d.ts> it prints the file. The checker runs first; a folder or file with an error gives no types (exit 1).
// The same contract always gives the same bytes: no dates, no paths, the declaration order of the files.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { folderSource } from '../src/load.mjs';
import { readAsset } from '../src/asset.mjs';
import { checkExperience } from '../check/index.mjs';
import { loadSchemas } from '../schema/load.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..');

// ---------- types of values (5.1.1) ----------
const IDENT = /^[A-Za-z_$][\w$]*$/;
const key = (k) => (IDENT.test(k) ? k : JSON.stringify(k));
// A comment never ends early: */ inside a value is written *\/.
const safe = (s) => String(s).replace(/\*\//g, '*\\/');
const paren = (t) => (/[|&]/.test(t) ? `(${t})` : t);

// The TypeScript type of a value type: number, boolean, string (an enum is a union of its words), array, object.
export function valueType(d, indent = '') {
  if (!d || typeof d !== 'object') return 'unknown';
  if (d.type === 'number') return 'number';
  if (d.type === 'boolean') return 'boolean';
  if (d.type === 'string') return Array.isArray(d.enum) && d.enum.length ? d.enum.map(e => JSON.stringify(e)).join(' | ') : 'string';
  if (d.type === 'array') return `${paren(valueType(d.items, indent))}[]`;
  if (d.type === 'object') return objectType(d, indent);
  return 'unknown';
}
function objectType(d, indent = '') {
  const props = Object.entries(d?.properties || {});
  if (!props.length) return '{}';
  const req = new Set(Array.isArray(d.required) ? d.required : []);
  const inner = `${indent}  `;
  return `{\n${props.map(([k, v]) => `${inner}${key(k)}${req.has(k) ? '' : '?'}: ${valueType(v, inner)};`).join('\n')}\n${indent}}`;
}
// What one declaration says, for its comment: kind, bounds, content type, initial.
function about(d) {
  const out = [d.kind];
  if (d.contentType) out.push(d.contentType);
  if (d.minimum !== undefined && d.maximum !== undefined) out.push(`${d.minimum} to ${d.maximum}${d.step !== undefined ? ` in steps of ${d.step}` : ''}`);
  if (d.maxLength !== undefined) out.push(`at most ${d.maxLength} characters`);
  if (d.maxItems !== undefined) out.push(`at most ${d.maxItems} items`);
  if (d.lifetime) out.push(`lifetime ${d.lifetime}`);
  if (d.initial !== undefined) { const s = JSON.stringify(d.initial); out.push(s.length <= 60 ? `initial ${s}` : 'initial given'); }
  return `/** ${safe(out.join(', '))} */`;
}
// A content field of words takes plain text, or text by tier or language (7.9, 10.6).
const isWords = (d) => d.kind === 'content' && d.type === 'string' && !(Array.isArray(d.enum) && d.enum.length) && !['url', 'picture', 'icon', 'color', 'hook', 'time'].includes(d.contentType);
const inputType = (d, indent) => (isWords(d) ? 'Wording' : valueType(d, indent));

const block = (name, doc, entries) => `${doc}\nexport interface ${name} {${entries.length ? `\n${entries.join('\n')}\n` : ''}}\n`;
const member = (k, comment, type) => `${comment ? `  ${comment}\n` : ''}  ${key(k)}: ${type};`;

// The contract of one checked experience: {inputs, triggers, outputs, results}, each [[name, comment, type]].
export function contractOf(exp) {
  const doc = exp?.doc ?? exp;
  const ins = Object.entries(doc?.inputs || {});
  const outs = Object.entries(doc?.outputs || {});
  // A shell's declared output events reach on() too, unless the experience declares that name (10.6).
  const shellOuts = Object.entries(exp?.shell?.doc?.outputs || {}).filter(([n, o]) => o?.kind === 'event' && !doc?.outputs?.[n]);
  const event = ([n, o]) => [n, `/** event${o.payload ? '' : ', no payload'} */`, o.payload ? objectType(o.payload, '  ') : '{}'];
  return {
    id: doc?.id ?? null,
    inputs: ins.filter(([, d]) => d?.kind !== 'trigger').map(([n, d]) => [n, about(d), inputType(d, '  ')]),
    readable: ins.filter(([, d]) => d?.kind !== 'trigger' && d?.contentType !== 'freeText').map(([n, d]) => [n, null, inputType(d, '  ')])
      .concat(outs.filter(([, o]) => o?.kind === 'result').map(([n, o]) => [n, null, valueType(o, '  ')])),
    triggers: ins.filter(([, d]) => d?.kind === 'trigger').map(([n, d]) => [n, `/** trigger${d.payload ? '' : ', no payload'} */`, d.payload ? objectType(d.payload, '  ') : '{}']),
    outputs: [...outs.filter(([, o]) => o?.kind === 'event').map(event), ...shellOuts.map(event),
      ...outs.filter(([, o]) => o?.kind === 'record').map(([n, o]) => [n, `/** record, at most ${o.maxRows} rows */`, `RecordRow<${objectType(o.row, '  ')}>`])],
    results: outs.filter(([, o]) => o?.kind === 'result').map(([n, o]) => [n, `/** result: ${safe(String(o.value))} */`, valueType(o, '  ')]),
  };
}

// ---------- the host API (10.6, 10.14, 10.16) ----------
// Written once here; api1-stable.test.mjs's lists of stable names are checked against it (contract-types.test.mjs).
export const HOST_TYPES = `/** Words for a content field: plain text, or text by tier (short, medium, rich) or by language (7.9, 10.6). */
export type Wording = string | { [tierOrLanguage: string]: Wording };

/** What on() hears for a record: the row and when and by whom it was written (5.9). */
export interface RecordRow<Row> {
  row: Row;
  atMs: number;
  seat: string | null;
  filler: string;
}

/** The built-in outputs every HyperSVG sends (5.9). A built-in added later is heard only as hsvg.<name>. */
export interface BuiltInOutputs {
  entered: { slot: string; scene: string; link?: string | null };
  ended: { scene: string };
  openUrl: { field: unknown; with: { [name: string]: string | number }; refused?: string[] };
  firstInput: {};
  /** Every change of an input, by the host, a control or a setting. held: a person still holds the control. */
  "hsvg.changed": { name: string; value: unknown; by: string; held?: true };
  /** A person let go of a control they held: its input's last value. */
  "hsvg.settled": { name: string; value: unknown };
}

/** Every name on() hears: the asset's output events and records, then the built-in outputs. */
export type Heard = Outputs & BuiltInOutputs;

/** What a listener of on() is called with. The detail is frozen. */
export interface HostEvent<K extends keyof Heard = keyof Heard> {
  readonly name: K;
  readonly detail: Readonly<Heard[K]>;
}

/** What emit() resolves with: the trigger and the output events and records its step sent. */
export interface Emitted {
  readonly name: string;
  readonly payload: object;
  readonly outputs: ReadonlyArray<{ readonly name: string; readonly detail: unknown }>;
}

/** One entry of inputs(): a knob, content field or trigger, its bounds, initial and current value. */
export interface InputInfo {
  name: string;
  kind: "content" | "knob" | "trigger";
  type?: "number" | "boolean" | "string" | "array" | "object";
  minimum?: number;
  maximum?: number;
  step?: number;
  enum?: string[];
  maxLength?: number;
  contentType?: string;
  initial?: unknown;
  value?: unknown;
}

/** One entry of outputs(): an output event or record, a name on() hears. */
export interface OutputInfo {
  name: string;
  kind: "event" | "record";
}

/** A host's failure detail: onError and the element's hsvg:error event (10.16). */
export interface HostError {
  code: string;
  message: string;
  source?: string;
  address?: string;
  path?: string;
  diagnostics?: unknown[];
}

/** The host API of a HyperSVG mount: what mount() and mountAsync() return (10.6, 10.14, 10.16). */
export interface Host {
  /** Hears an output event or record, or a built-in output. Returns a function that stops listening. */
  on<K extends keyof Heard>(name: K, listener: (event: HostEvent<K>) => void): () => void;
  /** The value of an input (not free text a person typed) or of an output result. */
  read<K extends keyof Readable>(name: K): Readable[K];
  /** Sets a knob or content field, checked by type and bounds. */
  set<K extends keyof Inputs>(name: K, value: Inputs[K]): unknown;
  /** Fires a trigger; resolves once its reactions ran, its listeners were called and the clips its step started have ended (not loops, timers or clips started later). The outputs are the experience's; a shell's events reach on(). */
  emit<K extends keyof Triggers>(name: K, payload?: Triggers[K]): Promise<Emitted>;
  /** A picture for a content field whose content type is picture: PNG, JPEG or WebP bytes. */
  picture(name: string, bytes: Uint8Array | ArrayBuffer, type: "image/png" | "image/jpeg" | "image/webp"): unknown;
  /** A person's time limits: 1 as written, 2 to 10 multiplies timed links and timers, 0 turns them off. */
  timeLimits(factor: number): unknown;
  pause(reason: string): void;
  resume(reason: string): void;
  readonly paused: boolean;
  /** The scene the stage slot shows. */
  scene(slot?: "stage"): string;
  /** A new run. Experimental: with inputs, a new run as a new mount with these start inputs would be. */
  restart(inputs?: MountInputs): unknown;
  clearStorage(): unknown;
  /** 1 to 128 of A-Z a-z 0-9 . _ - */
  setPartition(partition: string): unknown;
  destroy(): void;
  inputs(): InputInfo[];
  outputs(): OutputInfo[];
  /** Experimental: the host's mute. mute() is mute(true). */
  mute(on?: boolean): void;
  /** Experimental: a place of the drawing (place-web). */
  place?(name: string): unknown;
  /** Experimental: the drawn art's box in page pixels, or null when nothing is drawn. */
  bounds?(): { x: number; y: number; width: number; height: number } | null;
  /** Experimental: the side the art faces; with a side, it faces it from now on. */
  facing?(side?: "left" | "right"): "left" | "right";
  /** Experimental: the host's colours, role to #rrggbb, checked per role; null clears them. A refused set keeps the colours in use and gives refused: true. */
  colors?(set: { [role: string]: string } | null): { roles: { [role: string]: string } | null; dropped: string[]; refused?: true } | null;
  /** Experimental: the still picture of the start, as plain SVG text. colors: another set, checked but not kept; null: none. */
  still?(options?: { inputs?: MountInputs; colors?: { [role: string]: string } | null; size?: { width: number; height: number } }): { svg: string; roles: { [role: string]: string } | null; dropped: string[]; warnings: unknown[] } | null;
  /** Experimental: what a host needs to know about the asset without playing it. */
  describe?(): Described;
}

/** What describe() gives (10.14), keys in this order. */
export interface Described {
  name: string;
  version: string | null;
  minPlayer?: string;
  viewBox: [number, number, number, number] | null;
  size: { width: number; height: number } | null;
  inputs: Array<{ name: string; type: string | null; start: unknown; min: number | null; max: number | null }>;
  outputs: string[];
  roles: string[];
}

/** The inputs a mount starts with: mount(element, svg, inputs, options). Each is checked by type and bounds. */
export type MountInputs = Partial<Inputs>;

/** The <hypersvg-asset> element (10.14, 10.16). Attributes set the inputs by name: roof-open sets roofOpen. */
export interface HyperSvgAssetElement extends HTMLElement {
  /** A promise of the host API, once it plays. */
  ready: Promise<Host> | null;
  readonly host: Host | null;
  /** Experimental: the host's colours, role to #rrggbb. */
  colors: { [role: string]: string } | null;
  inputs(): InputInfo[];
  read<K extends keyof Readable>(name: K): Readable[K];
  set<K extends keyof Inputs>(name: K, value: Inputs[K]): unknown;
  on<K extends keyof Heard>(name: K, listener: (event: HostEvent<K>) => void): () => void;
  /** Experimental: fires a trigger, as the host API's emit. */
  emit<K extends keyof Triggers>(name: K, payload?: Triggers[K]): Promise<Emitted>;
}

/** The element's DOM events: hsvg:changed, hsvg:settled, hsvg:<output> for each output event and record, hsvg:error. */
export type HyperSvgAssetEvents = {
  "hsvg:changed": CustomEvent<BuiltInOutputs["hsvg.changed"]>;
  "hsvg:settled": CustomEvent<BuiltInOutputs["hsvg.settled"]>;
  "hsvg:error": CustomEvent<HostError>;
} & { [K in keyof Outputs as \`hsvg:\${K & string}\`]: CustomEvent<Outputs[K]> };
`;

const HEAD = (what) => `// ${what}
// Made by engine/v2/tools/contract-types.mjs. Do not edit: make it again after the contract changes.
`;

// The .d.ts of one checked experience (exp: checkExperience(...).experience, or its experience.json), or of the host
// API alone (exp null): any name, any value.
export function contractTypes(exp) {
  if (!exp) {
    const any = (n) => `export interface ${n} {\n  [name: string]: unknown;\n}\n`;
    return `${HEAD('The host API of a HyperSVG mount and the <hypersvg-asset> element (spec 10.6, 10.14, 10.16), for any HyperSVG.')}
${['Inputs', 'Readable', 'Triggers', 'Outputs', 'Results'].map(any).join('\n')}
${HOST_TYPES}`;
  }
  const c = contractOf(exp);
  const rows = (list) => list.map(([k, comment, t]) => member(k, comment, t));
  return `${HEAD(`The contract of the HyperSVG ${JSON.stringify(safe(c.id))}: its inputs and outputs, and the host API of its mount (spec 10.14).`)}
/** The asset's id: the name of its file, <id>.svg. */
export type Id = ${JSON.stringify(c.id)};

${block('Inputs', '/** The knobs and content fields: set(), mount()\'s inputs and the element\'s attributes. */', rows(c.inputs))}
${block('Readable', '/** What read() gives: the inputs (not free text a person typed) and the output results. */', rows(c.readable))}
${block('Triggers', '/** The triggers: emit(name, payload). */', rows(c.triggers))}
${block('Outputs', '/** The output events and records: on(name, listener), and the element\'s hsvg:<name> events. */', rows(c.outputs))}
${block('Results', '/** The output results: read(name). */', rows(c.results))}
${HOST_TYPES}`;
}

// ---------- reading and checking ----------
export class ContractError extends Error {
  constructor(message, diags = []) { super(message); this.diags = diags; }
}
// The checked experience of an asset folder or a HyperSVG file. Refuses on any error (E-), as pack does.
export async function checkedContract(given, { schemas = loadSchemas(path.join(repo, 'spec', '2.0')) } = {}) {
  const at = path.resolve(given);
  let source;
  if (fs.statSync(at).isDirectory()) source = await folderSource(at, {});
  else {
    const a = readAsset(fs.readFileSync(at, 'utf8'));
    source = { read: (rel) => (Object.hasOwn(a.files, rel) ? a.files[rel] : null) };
  }
  const r = checkExperience(source, schemas);
  const errors = r.diags.filter(d => d.code?.startsWith('E-'));
  if (errors.length || !r.experience?.doc) throw new ContractError(`no types: the checker found ${errors.length} ${errors.length === 1 ? 'error' : 'errors'}`, errors);
  return r.experience;
}

// Command line.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const player = args.includes('--player');
  const [src, out] = player ? [null, args.filter(a => a !== '--player')[0]] : args;
  if (!player && !src) { console.log('usage: node engine/v2/tools/contract-types.mjs <asset folder | file.svg> [<out.d.ts>]\n       node engine/v2/tools/contract-types.mjs --player [<out.d.ts>]'); process.exit(2); }
  let text;
  try { text = contractTypes(player ? null : await checkedContract(src)); } catch (e) {
    if (!(e instanceof ContractError) && !e.code) throw e;
    for (const d of e.diags || []) console.log(`${d.code} ${d.file ?? ''} ${d.path ?? ''}: ${d.message}`);
    console.log(e.message);
    process.exit(1);
  }
  if (!out) process.stdout.write(text);
  else { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(path.resolve(out), text); console.log(`wrote ${path.resolve(out)}`); }
}
