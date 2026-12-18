// Calmer host events and finish signals (src/host.mjs, added for 2.0 final): emit resolves when the clips its step
// started have ended, and rejects when the experience stops on a fault or the host is destroyed first; a person's drag
// is heard with held: true and then once as hsvg.settled; on a page with the dragged-controls part (web/drag-web.mjs
// calmEvents) hsvg.changed is heard at most once per input per frame and each output event of the asset at most
// OUTPUT_EVENTS_PER_SECOND times a second, while the host's own set is always heard. The engine's state is the same
// either way. The DOM events on the element and the element's emit are checked by tests/browser/events-browser.mjs.
import { Player as BasePlayer } from '../src/story.mjs';
import { hostApi } from '../src/host.mjs';
import { calmEvents, holds, OUTPUT_EVENTS_PER_SECOND, KEY_QUIET_MS } from '../web/drag-web.mjs';
import { fingerprint } from '../src/logic-core.mjs';
import { granting, eq, ok } from './helpers.mjs';

const Player = granting(BasePlayer);
const exp = () => ({
  doc: { format: 'hsvg/2.0', kind: 'experience', id: 'x', language: 'en',
    inputs: { level: { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 100 }, wave: { kind: 'trigger' }, spin: { kind: 'trigger' }, halt: { kind: 'trigger' }, ping: { kind: 'trigger' } },
    outputs: { moved: { kind: 'event' }, pinged: { kind: 'event' }, note: { kind: 'record', maxRows: 1000, row: { type: 'object', properties: { n: { type: 'number' } }, required: ['n'] } } },
    story: { start: 'a', scenes: { a: 'a.json' } } },
  words: { en: {} }, data: {}, blocks: {},
  scenes: { a: { file: 'a.json', doc: { format: 'hsvg/2.0', kind: 'scene', id: 'a', drawing: 'a.svg',
    controls: { dim: { kind: 'slider', target: 'knob', value: 'level', axis: 'x', range: [0, 200], event: 'moved' } },
    clips: { flash: { durationMs: 500, tracks: [] }, glow: { durationMs: 300, tracks: [] }, twirl: { durationMs: 400, loop: true, tracks: [] } },
    on: {
      wave: [{ id: 'w', actions: [{ id: 'w1', play: 'flash' }, { id: 'w2', play: 'glow' }] }],
      spin: [{ id: 's', actions: [{ id: 's1', play: 'twirl' }] }],
      halt: [{ id: 'h', actions: [{ id: 'h1', stop: 'flash' }, { id: 'h2', stop: 'glow' }] }],
      ping: [{ id: 'p', actions: [{ id: 'p1', emit: 'pinged' }, { id: 'p2', emit: 'note', as: 'record', with: { n: 1 } }] }],
    } }, drawings: {}, words: {} } },
});
// A page's frame and clock, run by hand: frame() queues a callback for the next frame.
const page = () => {
  const queued = []; const t = { now: 0 };
  return { t, calmEvents: calmEvents((fn) => queued.push(fn), () => t.now), frame() { for (const fn of queued.splice(0)) fn(); } };
};
const make = (opts = {}) => { const p = new Player(exp(), {}); ok(p.start().ok); return { p, h: hostApi(p, opts) }; };
const settle = () => new Promise(r => setTimeout(r, 0));
// Records what the host hears: [name, detail].
const listen = (h, names) => { const heard = []; for (const n of names) h.on(n, (e) => heard.push([e.name, e.detail])); return heard; };
// Ten sweeps of the slider, 0 to 100 and back, one move a millisecond (a fast mouse, no coalesced moves), with a frame
// every 16 ms of the page's clock.
function sweep(p, pg) {
  let moves = 0;
  for (let s = 0; s < 10; s++) {
    for (let i = 1; i <= 100; i++) {
      const v = s % 2 === 0 ? i : 100 - i;
      ok(p.activate('a', 'dim', v).ok, 'the slider takes the move');
      moves++;
      if (pg) { pg.t.now++; if (pg.t.now % 16 === 0) pg.frame(); }
    }
  }
  return moves;
}

export const tests = {
  async 'emit resolves when the clips its step started have ended, not before'() {
    const { p, h } = make();
    let done = null;
    h.emit('wave').then((r) => { done = r; });
    await settle();
    eq(done, null, 'two clips run: the promise waits');
    p.advance(300); await settle();
    eq(done, null, 'glow ended, flash still runs');
    p.advance(199); await settle();
    eq(done, null, 'flash ends at 500 ms');
    p.advance(1); await settle();
    eq(done, { name: 'wave', payload: {}, outputs: [] }, 'resolved with the step\'s result once flash ended');
  },
  async 'emit resolves when its clips are stopped; a clip that loops for ever and a step with no clip resolve at once'() {
    const { p, h } = make();
    let done = false;
    h.emit('wave').then(() => { done = true; });
    p.advance(100); await settle();
    eq(done, false);
    await h.emit('halt');
    await settle();
    eq(done, true, 'stopped clips have ended');
    let spun = false; h.emit('spin').then(() => { spun = true; }); await settle();
    eq(spun, true, 'an endless clip is not waited for');
    const r = await h.emit('ping');
    eq(r.outputs.map(o => o.name).sort(), ['note', 'pinged']);
  },
  async 'emit resolves when the host restarts, and rejects when it is destroyed, while its clips run'() {
    const { h } = make();
    let a = false; h.emit('wave').then(() => { a = true; });
    h.restart(); await settle();
    eq(a, true, 'a restart ends the clips');
    let b = null; h.emit('wave').then(() => { b = 'resolved'; }, (e) => { b = e.code; });
    h.destroy(); await settle();
    eq(b, 'E-HOST-CLOSED', 'a destroyed host rejects its waiting emits');
  },
  async 'an emit queued in a listener rejects with E-HOST-CLOSED when the host is destroyed before it runs'() {
    const { p, h } = make();
    let queued = null; let got = null;
    // A listener runs while the host delivers (9.2): its emit waits and runs after the listeners.
    h.on('pinged', () => { if (queued) return; queued = h.emit('wave'); queued.then(() => { got = 'resolved'; }, (e) => { got = e.code; }); h.destroy(); });
    await h.emit('ping').catch(() => {});
    await settle(); await settle();
    ok(queued instanceof Promise, 'the queued emit gave a promise');
    eq(got, 'E-HOST-CLOSED', 'the destroy rejected the emit that had not run yet');
    eq(p.state.timers.filter(t => t.clip !== undefined).length, 0, 'the queued emit never ran');
  },
  async 'emit rejects with the fault\'s code when the experience stops on a fault while its clips run'() {
    for (const how of ['fault', 'stop']) {
      const { p, h } = make();
      let got = null; h.emit('wave').then(() => { got = 'resolved'; }, (e) => { got = e.code; });
      await settle();
      eq(got, null, 'waiting for the clips');
      // A fault from a control, timer or page stops the experience (9.2): no step runs after it.
      if (how === 'fault') p.stop({ code: 'E-RANGE', message: 'delayMs 0 is outside 1..3600000' }, 'engine');
      else p.stop({ message: 'stopped' });
      await settle();
      eq(got, how === 'fault' ? 'E-RANGE' : 'E-HOST-CLOSED', `the waiting emit settles at the ${how}`);
      p.advance(1000); await settle();
      eq(got, how === 'fault' ? 'E-RANGE' : 'E-HOST-CLOSED', 'once');
    }
  },
  'ten slider sweeps: about 2,000 notices without calmEvents, a few dozen with them, and the last value is heard'() {
    const before = make();
    const raw = listen(before.h, ['hsvg.changed', 'moved']);
    const moves = sweep(before.p);
    eq(moves, 1000);
    eq([raw.filter(x => x[0] === 'hsvg.changed').length, raw.filter(x => x[0] === 'moved').length], [1000, 1000], 'every move is a notice and an event');

    const pg = page();
    const { p, h } = make({ calmEvents: pg.calmEvents });
    const heard = listen(h, ['hsvg.changed', 'moved']);
    sweep(p, pg);
    for (let i = 0; i < 70; i++) { pg.t.now += 16; pg.frame(); } // the page runs on: what waited is heard
    const changed = heard.filter(x => x[0] === 'hsvg.changed');
    const moved = heard.filter(x => x[0] === 'moved');
    const frames = Math.ceil(1000 / 16) + 1;
    ok(changed.length <= frames + 1, `at most one hsvg.changed per frame: ${changed.length} for ${frames} frames`);
    ok(moved.length <= 2 * OUTPUT_EVENTS_PER_SECOND, `moved is capped at ${OUTPUT_EVENTS_PER_SECOND} a second: ${moved.length}`);
    ok(changed.length + moved.length < 150, `ten sweeps send ${changed.length + moved.length} notices, not about 2,000`);
    eq(changed.at(-1)[1], { name: 'level', value: 0, by: 'person' }, 'the last value is heard');
    eq(h.read('level'), 0);
    ok(changed.length > 10, 'changes are still heard while the slider moves');
  },
  'the host\'s own set is never held back or capped; a waiting older notice of that input is dropped'() {
    const pg = page();
    const { p, h } = make({ calmEvents: pg.calmEvents });
    const heard = listen(h, ['hsvg.changed']);
    for (let v = 1; v <= 200; v++) h.set('level', v % 101);
    eq(heard.length, 200, 'every host set is heard at once, in one frame');
    ok(p.activate('a', 'dim', 7).ok); ok(p.activate('a', 'dim', 8).ok);
    eq(heard.length, 200, 'the person\'s changes in the same frame wait');
    h.set('level', 50);
    pg.frame(); pg.frame();
    eq(heard.slice(200).map(x => `${x[1].value}:${x[1].by}`), ['50:host'], 'the waiting person change (8) was older than the host\'s set: not heard');
  },
  'the cap holds only output events of the asset: records and built-ins are heard every time; the latest waits for room'() {
    const pg = page();
    const { h } = make({ calmEvents: pg.calmEvents });
    const heard = listen(h, ['pinged', 'note']);
    for (let i = 0; i < 100; i++) { h.emit('ping'); pg.t.now += 5; if (i % 3 === 2) pg.frame(); } // 100 in 500 ms
    eq(heard.filter(x => x[0] === 'note').length, 100, 'every record row is heard');
    eq(heard.filter(x => x[0] === 'pinged').length, OUTPUT_EVENTS_PER_SECOND, 'the cap');
    pg.t.now += 1000; pg.frame();
    eq(heard.filter(x => x[0] === 'pinged').length, OUTPUT_EVENTS_PER_SECOND + 1, 'the latest one waited and is heard when the second has room');
    pg.frame();
    eq(heard.filter(x => x[0] === 'pinged').length, OUTPUT_EVENTS_PER_SECOND + 1, 'once');
  },
  'a drag: changes are heard with held: true, then hsvg.settled once per changed input with its last value'() {
    const plain = make();
    eq(plain.p.onPersonHold, undefined, 'without the page part there is no hold: logic() never has a person dragging');
    for (const pg of [page()]) {
      const { p, h } = make({ calmEvents: pg.calmEvents });
      const heard = listen(h, ['hsvg.changed', 'hsvg.settled']);
      p.onPersonHold(true);
      for (const v of [10, 20, 30]) { ok(p.activate('a', 'dim', v).ok); if (pg) { pg.t.now += 16; pg.frame(); } }
      ok(p.activate('a', 'dim', 35).ok); ok(p.activate('a', 'dim', 40).ok); // in one frame: 40 waits on a page
      h.set('level', 42); // the host's change: no held flag, not settled
      ok(p.activate('a', 'dim', 45).ok);
      p.onPersonHold(false);
      const last = heard.findIndex(x => x[0] === 'hsvg.settled');
      ok(last > 0, `hsvg.settled is heard (${pg ? 'page' : 'no page'})`);
      eq(heard.slice(last), [['hsvg.settled', { name: 'level', value: 45 }]], 'one settled, after every change');
      ok(heard.slice(0, last).filter(x => x[1].by === 'person').every(x => x[1].held === true), 'a person\'s changes while held say held');
      ok(heard.some(x => x[1].by === 'host' && !('held' in x[1])), 'the host\'s change does not');
      eq(heard[last - 1][1], { name: 'level', value: 45, by: 'person', held: true }, 'the last change comes just before settled');
      ok(p.activate('a', 'dim', 5).ok);
      if (pg) { pg.t.now += 16; pg.frame(); }
      eq(heard.at(-1), ['hsvg.changed', { name: 'level', value: 5, by: 'person' }], 'after the release: no held flag');
      p.onPersonHold(false); // a second release changes nothing
      eq(heard.filter(x => x[0] === 'hsvg.settled').length, 1);
      p.onPersonHold(true); p.onPersonHold(true); ok(p.activate('a', 'dim', 6).ok); p.onPersonHold(false);
      eq(heard.filter(x => x[0] === 'hsvg.settled').length, 1, 'two holds: settled waits for the last release');
      p.onPersonHold(false);
      eq(heard.at(-1), ['hsvg.settled', { name: 'level', value: 6 }]);
      h.destroy(); p.onPersonHold(true); p.onPersonHold(false);
      eq(heard.filter(x => x[0] === 'hsvg.settled').length, 2, 'nothing after destroy');
    }
  },
  'keys hold a slider until a quiet gap: each key holds it again; one release (holds in web/drag-web.mjs)'() {
    const timers = new Map(); let id = 0;
    const win = { setTimeout: (fn, ms) => { timers.set(++id, [fn, ms]); return id; }, clearTimeout: (t) => timers.delete(t) };
    const told = [];
    const hold = holds({ onPersonHold: (down) => told.push(down) }, win);
    hold('key', true); hold('key', true); hold('key', true);
    eq([told, timers.size, [...timers.values()][0][1]], [[true], 1, KEY_QUIET_MS], 'held once; one timer waits');
    hold('slide', true); hold('slide', false);
    eq([told, timers.size], [[true, true, false], 1], 'the pointer\'s hold does not touch the key timer');
    [...timers.values()][0][0]();
    eq(told, [true, true, false, false], 'the quiet gap lets go');
    hold('key', true); hold();
    eq(timers.size, 0, 'hold() lets every timer go');
  },
  'the engine is the same with calmer events: same state fingerprint, same values'() {
    const plain = make();
    const pg = page();
    const calm = make({ calmEvents: pg.calmEvents });
    sweep(plain.p); sweep(calm.p, pg);
    plain.h.emit('ping'); calm.h.emit('ping');
    eq(fingerprint(calm.p), fingerprint(plain.p));
  },
};
