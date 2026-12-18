// The host API (10.6): the one small door a host has to a mounted experience. It reaches only the experience's
// faces, never its body (decision 1): inputs it may set, triggers it may fire, output results and inputs it may read,
// output events and records it may hear, plus pause, restart and storage. A refused call throws {code, message}.
// - set: a declared input (content field or knob) as one change from the host; type and bounds checked, never clamped.
// - emit: a declared trigger input, with a payload only when it declares one. Returns a promise that resolves when
//   the clips the step started have ended.
// - read: an output result or an input; body values and freeText fields are E-HOST-PRIVATE.
// - on: declared output events and records of the experience, and entered, ended, openUrl, firstInput, hookHealth;
//   hsvg.changed hears every change of an input, whoever made it: {name, value, by} (D45), with held: true while a
//   person still holds the control that made it; hsvg.settled {name, value} when that person lets go.
// - Calmer events on a page (added for 2.0 final): see calmEvents below.
//   The callback gets a frozen {name, detail} after the step's reactions; a throwing listener goes to onError, and
//   so does any failure in the engine's deliver phase (9.2).
// - A state-changing call made while listeners run waits until that step is over (9.2).
// - test mode (A8.5) also gives `internal`, the engine itself, for test tools (internal, spec 10.16).
// - API labels (spec 10.16, D63): every call above is stable but `internal`; place(name), seat() and ladder() are
//   experimental, and so is mute(on) (added for 2.0.0-next.2). The ports aiPort, pagePort and modulePort are
//   experimental (exported from ./mount); every other export of this module is internal.
// - aiPort: the host port for AI sources (A5.1, 10.7). A host gives it as the ai capability of mount():
//   mount(el, pkg, {capabilities: {ai: aiPort({'browser-ai': async (request, signal) => text})}}). The ai grant decides
//   which sources content may use; the engine checks every answer before any write (src/ai.mjs).
// - pagePort: the host port of the page capability (A3.1, 10.7). A host on someone else's page gives it as the page
//   capability of mount(): mount(overlay, pkg, {capabilities: {page: pagePort(document)}}). Without it the page part
//   reaches nothing: every hook reads missing (closed by default, principle 7). It finds hooks by their marks only.
// - hookHealth: on() hears it when the page capability reports a change of hook status (A3.1).
// - modulePort: the host port of logic modules (10.7, A9.3). A host gives one per module it serves, as that module's
//   capability of mount(): mount(el, pkg, {capabilities: {chess: modulePort({lock: {'chess@0.1.0': 'sha256:...'}})}}).
//   lock is the host's reviewed lock; the port runs each module in a confined executor (src/modules.mjs). The host
//   also imports the module's code (engine/v2/modules/<name>/index.mjs), which registers it.
// Split screen is a 2.1 draft (spec/2.0/drafts/structure-2.1.md).
import { checkValue, checkContent } from './runtime.mjs';
import { FORMAT } from './limits.mjs';

// ---- host pictures (10.6, D40) ----
// The data: address of a picture a host hands in, after its checks: PNG, JPEG or WebP, as the bytes show (never SVG,
// never code), at most limits.imageBytesEach bytes and limits.imagePixelsEach decoded pixels. Else E-HOST-PICTURE.
export function hostPicture(b, type, limits) {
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

// ---- the module port (10.7, A9.3) ----
// lock: {"<name>@<version>": "sha256:<hex>"}, the host's reviewed lock. maxMs and maxSteps: a host may set less than
// an export's budgets (10.11), never more. clock: the executor's clock (default performance.now). The port holds no
// code: src/modules.mjs runs each module in its own confined executor under these limits, so a host cannot hand in an
// executor that does not confine. The module code is not in the core: only a page that needs a module carries it.
const MODULE_PORTS = new WeakSet();
export function modulePort({ lock, maxMs, maxSteps, clock } = {}) {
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
// Whether p is a port modulePort made.
export const isModulePort = (p) => MODULE_PORTS.has(p);

const BUILT_IN = ['entered', 'ended', 'openUrl', 'firstInput', 'hookHealth'];
// Built-in outputs heard only as hsvg.<name> (D22): changed, every change of an input (D45); settled, a person let go
// of a control and its inputs hold their last values (added for 2.0 final).
const PREFIXED = ['changed', 'settled'];
const PARTITION = /^[A-Za-z0-9._-]{1,128}$/;
const refuse = (code, message) => { const e = new Error(message); e.code = code; throw e; };
const frozen = (x) => Object.freeze(structuredClone(x));
// The host's own copy of a value it gives; a value that cannot be copied (a function) is no JSON value.
const own = (x, name) => { try { return structuredClone(x); } catch { return refuse('E-TYPE', `${name}: not a JSON value`); } };

// onError: the host's callback; play() (player-web.mjs) and logic() pass it wrapped, so it always hears a code
// (src/error-detail.mjs).
// calmEvents (added for 2.0 final): calmer events and a person's hold on a page, from the page part for dragged
// controls (web/drag-web.mjs calmEvents, which says what it does). Without it (logic(), or a page without that part)
// every notice is heard as it comes, with no held flag and no hsvg.settled. hostApi calls calmEvents(deliver,
// assetEvent, player) and uses calmed(list) and stop() of what it returns.
export function hostApi(player, { onError = null, test = false, onRestart = null, calmEvents = null } = {}) {
  const doc = player.exp.doc;
  const inputs = Object.assign(Object.create(null), doc.inputs); // by own name only: toString is no input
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
  // Calls that change state wait while listeners run (9.2); otherwise they run now.
  // A waiting call that has a promise (emit) gives its reject as fail: a destroy before it runs rejects it with
  // E-HOST-CLOSED, as the spec says of every waiting emit (10.6).
  const change = (fn, fail = null) => { alive(); if (delivering) { pending.push([fn, fail]); return undefined; } return fn(); };
  const check = (r) => { if (r && r.ok === false) refuse(r.fault.code, r.fault.message); return r; };
  // A failure in the deliver phase (a listener that throws, 9.2) goes to the same error callback.
  player.onDeliveryError = (d) => { if (onError) onError(d); else console.error(d); };
  // A shell's declared output events reach on(name), as the experience's do (10.6; B7, batch 2), so every host hears
  // them. The shell's event still goes to the story graph; the host hears it after the commit, with its payload, once
  // per event. A name the experience declares too is the experience's. Each heard event is tied to its transaction's
  // own output list (state.outputs, new in every transaction): only the committed transaction's are delivered, so a
  // rolled-back transaction delivers nothing (9.2).
  const shellOuts = Object.entries(player.exp.shell?.doc?.outputs || {}).filter(([n, o]) => o?.kind === 'event' && !outputs[n]).map(([n]) => n);
  const heard = [];
  if (shellOuts.length && typeof player.onOutcome === 'function') {
    const onOutcome = player.onOutcome.bind(player);
    player.onOutcome = (address, name, payload) => { if (address === player.shellId && shellOuts.includes(name)) heard.push([player.state.outputs, name, { ...(payload ?? {}) }]); return onOutcome(address, name, payload); };
  }

  // Calls every listener of each [name, detail], in order, as the deliver phase of 9.2.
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

  // A person's hold (settled): the page part sets player.onPersonHold, which the page's input layer calls with true when
  // a person starts to drag a slider, dial or item and with false when they let go (drag-web.mjs says what is heard).
  const calm = calmEvents?.(deliver, (name) => outputs[name]?.kind === 'event' || shellOuts.includes(name), player);

  // ---- emit waits for the step's clips ----
  // [{from, to: the seq numbers of the step, y, n}]: an emit's promise resolves once none of the step's clip timers is left
  // (the clip ended, was stopped, or its block went, also by a restart). A clip without an end (it loops for ever) is
  // not waited for. It rejects when the experience stops on a fault (with the fault's code) or the host is destroyed
  // (E-HOST-CLOSED) first.
  let waits = [];
  const clipsLeft = () => {
    const end = destroyed || player.stopped;
    waits = waits.filter(w => (end ? w.n(Object.assign(new Error(end.message || 'the player is destroyed'), { code: end.code || 'E-HOST-CLOSED' })) : player.state.timers.some(t => t.clip !== undefined && t.marker === undefined && t.seq >= w.from && t.seq < w.to) || w.y())); // y and n give undefined: dropped
  };
  const restarted = () => { onRestart?.(); clipsLeft(); };
  // A stop (9.2) runs no more steps: the waiting emits hear it at once.
  const stop = player.stop;
  player.stop = function (...a) { stop.apply(this, a); clipsLeft(); };

  player.on(({ outputs: outs, deliveries = [] }) => {
    // The page capability's hook health (A3.1) is the built-in output hookHealth: {<hook>: status}.
    const health = deliveries.filter(d => d.kind === 'page' && d.op === 'health').map(d => ['hookHealth', d.status]);
    // Every change of an input (D45), the host's, a control's or a setting's: hsvg.changed {name, value, by}. Free
    // text a person typed stays private, as read keeps it.
    const changed = deliveries.filter(d => d.kind === 'input' && inputs[d.name]?.contentType !== 'freeText').map(d => ['hsvg.changed', { name: d.name, value: d.value, by: d.source }]);
    deliver((calm?.calmed ?? ((l) => l))([...outs.map(({ name: n, ...rest }) => [n, rest]), ...heard.splice(0).filter(([tx]) => tx === outs).map(([, n, d]) => [n, d]), ...health, ...changed]));
    clipsLeft();
  });

  const api = {
    on(name, fn) {
      alive();
      // A built-in output is heard by its bare name or as hsvg.<name> (D22, 5.9): a built-in output added after 2.0
      // exists only as hsvg.<name>, so it never meets an author's output of the same name.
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
    // set and emit copy the caller's value once, at the call, and check and play that copy: a call that waits (a
    // listener is running) cannot be changed by its caller afterwards.
    set(name, given) {
      alive();
      const inp = inputs[name];
      if (!inp || inp.kind === 'trigger') refuse(inp ? 'E-TYPE' : 'E-REF-UNKNOWN', `${name} is not a content field or knob of the experience`);
      const value = own(given, name);
      if (inp.contentType === 'picture' && /^host:/.test(value)) refuse('E-TYPE', `${name}: only player.picture names a host picture`);
      // A content field takes a tier or language object, each wording checked (7.9, 10.6); a knob its plain value.
      const bad = inp.kind === 'content' ? checkContent(inp, value) : checkValue(inp, value);
      // A refused feed of a live field still goes through setInput, which leaves the fallback rows (live-data, 10.7).
      if (bad) { if (player.caps?.inputHook('refused', name, inp, player.dataView()) !== undefined) change(() => player.setInput(name, value, 'host')); refuse(bad[0], `${name}: ${bad[1]}`); }
      return change(() => check(player.setInput(name, value, 'host')));
    },
    emit(name, given = {}) {
      alive();
      const inp = inputs[name];
      if (inp?.kind !== 'trigger') refuse('E-REF-UNKNOWN', `${name} is not a trigger of the experience`);
      // A payload is a plain object (5.3.3); anything else is no payload a trigger without one can take.
      const payload = own(given ?? {}, name);
      if (!inp.payload && (payload === null || typeof payload !== 'object' || Array.isArray(payload) || Object.keys(payload).length)) refuse('E-TYPE', `the trigger ${name} takes no payload`);
      if (inp.payload) { const bad = checkValue(inp.payload, payload); if (bad) refuse(bad[0], `${name}: ${bad[1]}`); }
      // A promise of the trigger's step (added after 2.0.0-next.0), with {name, payload, outputs} (the output events
      // and records that step sent). It resolves once the trigger's reactions have run, its listeners were called and
      // every clip the step started has ended (added for 2.0 final): naturally, stopped, replaced or with its block.
      // It does not wait for a clip that loops for ever, for timers or for clips started later. A refusal still
      // throws at the call; a call that waited (9.2) and then failed rejects it.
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
    // A picture for a picture place (10.6, D40): name is a content input of the experience whose contentType is
    // picture; bytes a Uint8Array (copied now); type image/png, image/jpeg or image/webp. The engine checks the type
    // against what the bytes show, the bytes and the decoded size (hostPicture); the input then names it as
    // host:<name>, and a picture place bound to it shows it. Never SVG or code.
    picture(name, bytes, type) {
      alive();
      const inp = inputs[name];
      if (!inp || inp.kind !== 'content') refuse('E-REF-UNKNOWN', `${name} is not a content field of the experience`);
      if (inp.contentType !== 'picture') refuse('E-TYPE', `${name} holds ${inp.contentType ?? inp.type}, not a picture`);
      const uri = hostPicture(ArrayBuffer.isView(bytes) ? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength).slice() : bytes, type, player.limits || FORMAT);
      return change(() => check(player.hostPicture(name, uri)));
    },
    // A person's time limits (10.13): 1 as written, 2..10 multiplies timed links and machine timers, 0 turns them off.
    timeLimits(factor) { return change(() => check(player.applySettings([['timeLimits', factor]], 'host'))); },
    // The host's mute (experimental, added for 2.0.0-next.2): on true, the experience's sounds, music and spoken
    // recordings are silent, at once; false lets them play again unless the person muted them (the ambient muted,
    // 6.10). It changes no state and nothing in the diary. It is meant to be called on every mount, so it does
    // nothing (and never throws) for an experience without sound, a stopped player or a destroyed one. mute() is
    // mute(true); any value other than true or false is E-TYPE.
    mute(on = true) {
      if (on !== true && on !== false) refuse('E-TYPE', 'mute takes true or false');
      if (!destroyed) player.hostMute?.(on);
    },
    pause(reason) { alive(); pauses.add(String(reason)); change(() => player.setPause('host', true)); },
    resume(reason) { alive(); pauses.delete(String(reason)); if (!pauses.size) change(() => player.setPause('host', false)); },
    get paused() { return pauses.size > 0; },
    scene(slot = 'stage') { alive(); if (slot !== 'stage') refuse('E-REF-UNKNOWN', `no stage slot ${slot}`); return player.scene; },
    // The trusted host port of A4.1 (10.6): fill or replace a seat's occupant (S1 Request 3). Without the seats
    // capability there are no seats to give.
    seat(seatId, filler) {
      alive();
      if (!player.seats) refuse('E-NEEDS-MISSING', 'seats need the seats capability, which is not installed');
      return change(() => { const r = player.seats.host(String(seatId), String(filler)); if (!r.ok) refuse(r.error.code, r.error.message); return r; });
    },
    // restart(inputs) (added after 2.0.0-next.2): with no inputs, a new run whose inputs keep their values. With inputs
    // (a plain object {name: value}, checked now as set checks a value: E-TYPE, E-REF-UNKNOWN, E-RANGE; a Map, a Date
    // or an array is E-TYPE, never read as no inputs), a new run as a new mount with these start inputs would be
    // (story.mjs restart): logic, clips, timers and outputs start again; each named input starts at its value (over a
    // stored knob too), every other input at its initial. The restart is one move (restart, with these inputs), so a
    // diary recorded across it replays (9.6). No hsvg.changed is heard for the start values, as at a mount.
    restart(given = undefined) {
      if (given !== undefined) {
        alive();
        if (![Object.prototype, null].includes(Object.getPrototypeOf(Object(given ?? 0)))) refuse('E-TYPE', 'restart takes the start inputs as a plain object {name: value}');
        given = own(given, 'restart');
        // As a fed restart move checks them (restart-inputs.mjs, kept off the core): a trigger is no start input. As
        // set, only player.picture names a host picture.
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
