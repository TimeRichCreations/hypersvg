// The contract of the HyperSVG "roadster": its inputs and outputs, and the host API of its mount (spec 10.14).
// Made by engine/v2/tools/contract-types.mjs. Do not edit: make it again after the contract changes.

/** The asset's id: the name of its file, <id>.svg. */
export type Id = "roadster";

/** The knobs and content fields: set(), mount()'s inputs and the element's attributes. */
export interface Inputs {
  /** knob, at most 8 characters, initial "ocean" */
  colour: "ocean" | "ember" | "moss";
  /** knob, 0.8 to 1.6 in steps of 0.1, initial 1 */
  length: number;
  /** knob, initial false */
  roofOpen: boolean;
  /** content, at most 40 characters, initial "Take the long road" */
  headline: Wording;
  /** content, url, at most 80 characters, initial "https://example.org/roadster" */
  shopLink: string;
  /** content, freeText, at most 80 characters */
  note: Wording;
}

/** What read() gives: the inputs (not free text a person typed) and the output results. */
export interface Readable {
  colour: "ocean" | "ember" | "moss";
  length: number;
  roofOpen: boolean;
  headline: Wording;
  shopLink: string;
  honkCount: number;
}

/** The triggers: emit(name, payload). */
export interface Triggers {
  /** trigger, no payload */
  honk: {};
  /** trigger */
  pick: {
    choice: "left" | "right";
  };
}

/** The output events and records: on(name, listener), and the element's hsvg:<name> events. */
export interface Outputs {
  /** event */
  honked: {
    times: number;
  };
  /** event, no payload */
  turned: {};
  /** record, at most 16 rows */
  turns: RecordRow<{
    way: string;
  }>;
}

/** The output results: read(name). */
export interface Results {
  /** result: honks */
  honkCount: number;
}

/** Words for a content field: plain text, or text by tier (short, medium, rich) or by language (7.9, 10.6). */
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
} & { [K in keyof Outputs as `hsvg:${K & string}`]: CustomEvent<Outputs[K]> };
