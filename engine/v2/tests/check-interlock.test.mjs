// Interlocks (5.14, A11.1): machine states that must never be active together. A declared `interlock` rule is proven
// from the machines, or the warning W-INTERLOCK-PATH names the path that breaks it; a guard !active('...') that keeps two
// states apart on one transition gives the hint H-INTERLOCK-PATH when another path still reaches both. Neither fails a
// check. Only guards that active() settles are followed.
import { checkExperience } from '../check/index.mjs';
import { describe } from '../check/diagnostics.mjs';
import { settle, explore, breakingPath } from '../check/interlock.mjs';
import { parse, evaluate } from '../src/formula.mjs';
import { schemas, eq, ok, mapSource } from './helpers.mjs';

const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-hsvg-version="2.0" data-hsvg-kind="screen"><title>Lift</title>'
  + '<rect id="door" data-hsvg-kind="part" x="0" y="0" width="40" height="40" fill="#336699"/>'
  + '<rect id="call" data-hsvg-kind="part" x="50" y="0" width="40" height="40" fill="#996633"/></svg>';
// A door and a lift. The door opens only while the lift is not moving; the lift's start is guarded by `liftGuard`.
export function files({ liftGuard, rules, both = false } = {}) {
  const start = { id: 'start', target: 'moving' };
  if (liftGuard) start.guard = liftGuard;
  const scene = {
    format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg',
    values: { ready: { type: 'boolean', initial: true } },
    controls: { door: { kind: 'button', target: 'door', label: 'Door' }, call: { kind: 'button', target: 'call', label: 'Call' } },
    machines: [
      { id: 'doors', initial: 'shut', states: {
        shut: { on: { 'press:door': [{ id: 'open-up', guard: "!active('moving')", target: 'open' }], ...(both ? { 'press:call': [{ id: 'swing', guard: "!active('moving')", target: 'open' }] } : {}) } },
        open: { on: { 'press:door': [{ id: 'close', target: 'shut' }] } } } },
      { id: 'lift', initial: 'idle', states: {
        idle: { on: { 'press:call': [start] } },
        moving: { after: [{ delayMs: 1000, target: 'idle' }] } } },
    ],
    ...(rules ? { rules } : {}),
  };
  return {
    'experience.json': { format: 'hsvg/2.0', kind: 'experience', id: 'lift', language: 'en', story: { start: 'one', scenes: { one: 'scenes/one/scene.json' }, ends: ['one'] } },
    'scenes/one/scene.json': scene, 'scenes/one/one.svg': svg,
  };
}
const run = (f) => checkExperience(mapSource(f), schemas());
const hints = (r) => r.hints.filter(h => h.code === 'H-INTERLOCK-PATH');
const rule = [{ id: 'door-safe', kind: 'interlock', states: ['open', 'moving'] }];

export const tests = {
  'guards on both sides keep the door and the lift apart: no hint, no finding'() {
    const r = run(files({ liftGuard: "!active('open')" }));
    eq(r.diags.map(d => d.code), []);
    eq(hints(r), []);
  },
  'a guard on one side only: the hint names the path that reaches both, and the check still passes'() {
    const r = run(files());
    eq(r.diags.map(d => d.code), [], 'a hint is no finding');
    ok(r.ok, 'the check passes');
    const h = hints(r);
    eq(h.map(x => x.path), ['/machines/0/states/shut/on/press:door/0/guard']);
    ok(/open-up \(machine doors\) keeps open from starting while moving is active/.test(h[0].message), h[0].message);
    ok(/on press:door: doors shut -> open \(open-up\); on press:call: lift idle -> moving \(start\); now doors in open, lift in moving/.test(h[0].message), h[0].message);
    const d = describe(r.hints, mapSource(files()), r.experience)[0];
    eq([d.severity, d.pointer], ['hint', '/machines/0/states/shut/on/press:door/0/guard']);
    ok(d.fix.includes('interlock'), d.fix);
  },
  'a declared interlock rule is proven, or W-INTERLOCK-PATH names the path that breaks it'() {
    eq(run(files({ liftGuard: "!active('open')", rules: rule })).diags.map(d => d.code), []);
    const r = run(files({ rules: rule }));
    eq(r.diags.map(d => [d.code, d.path]), [['W-INTERLOCK-PATH', '/rules/0']]);
    ok(/rule door-safe: open, moving can be active together: from the start \(doors in shut, lift in idle\); on press:door/.test(r.diags[0].message), r.diags[0].message);
    eq(hints(r), [], 'the rule covers the guard: no second report');
  },
  'a guard on values may pass: the path says so; a should rule is a hint'() {
    const r = run(files({ liftGuard: 'ready', rules: [{ ...rule[0], strength: 'should' }] }));
    eq(r.diags.map(d => d.code), []);
    eq(hints(r).length, 1);
    ok(hints(r)[0].message.includes('(start, if ready passes)'), hints(r)[0].message);
  },
  'a must rule kept only by a value flag is not proven: W-INTERLOCK-PATH names the value guard (A11.1, documented)'() {
    // The checker does not follow values: `ready` may pass on any step, so the door and the lift can meet.
    const r = run(files({ liftGuard: 'ready', rules: rule }));
    eq(r.diags.map(d => [d.code, d.path]), [['W-INTERLOCK-PATH', '/rules/0']]);
    ok(r.diags[0].message.includes('(start, if ready passes)'), r.diags[0].message);
    // The same rule with an active() guard instead of the flag is proven.
    eq(run(files({ liftGuard: "ready && !active('open')", rules: rule })).diags.map(d => d.code), []);
  },
  'one event, two machines: the later machine sees the earlier move (5.14 dispatch)'() {
    // press:call opens the door and would start the lift; the lift's guard sees the open door, so it stays.
    eq(run(files({ liftGuard: "!active('open')", both: true, rules: rule })).diags.map(d => d.code), []);
  },
  'an interlock names states of the block\'s machines'() {
    const r = run(files({ liftGuard: "!active('open')", rules: [{ id: 'door-safe', kind: 'interlock', states: ['open', 'flying'] }] }));
    eq(r.diags.map(d => [d.code, d.path]), [['E-REF-UNKNOWN', '/rules/0/states/1']]);
    // the schema: at least two states, and `states` is required
    eq(run(files({ rules: [{ id: 'door-safe', kind: 'interlock', states: ['open'] }] })).diags.map(d => d.code), ['E-RANGE']);
    eq(run(files({ rules: [{ id: 'door-safe', kind: 'interlock' }] })).diags.map(d => d.code), ['E-KEY-REQUIRED']);
  },
  'guards settle in three values: active() and literals are known, values are not'() {
    const act = (id) => id === 'a';
    eq([settle(parse("active('a') && !active('b')"), act), settle(parse("active('b') || x > 1"), act), settle(parse("active('b') && x > 1"), act), settle(parse("active('a') === true"), act)], [true, null, false, true]);
  },
};

// ---- Values are not followed (A11.1): a guard on a value may pass or fail on any step ----

// A goal and a hint, driven by numbers (a data prop and a knob, as a Cart Goals asset has). The goal is won while
// progress reaches the goal; the hint shows while it does not. `won` and `showing` must never be active together.
export function goalFiles({ win = 'progress >= goal', show = 'progress < goal', leave = 'progress < goal', hide = 'progress >= goal' } = {}) {
  const scene = {
    format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg',
    inputs: { progress: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 1000 }, goal: { kind: 'knob', type: 'number', initial: 100, minimum: 1, maximum: 1000 }, update: { kind: 'trigger' } },
    machines: [
      { id: 'cart', initial: 'idle', states: {
        idle: { on: { update: [{ id: 'win', guard: win, target: 'won' }] } },
        won: { on: { update: [{ id: 'unwin', guard: leave, target: 'idle' }] } } } },
      { id: 'tip', initial: 'hidden', states: {
        hidden: { on: { update: [{ id: 'show', guard: show, target: 'showing' }] } },
        showing: { on: { update: [{ id: 'hide', guard: hide, target: 'hidden' }] } } } },
    ],
    rules: [{ id: 'one-message', kind: 'interlock', states: ['won', 'showing'] }],
  };
  return {
    'experience.json': { format: 'hsvg/2.0', kind: 'experience', id: 'goal', language: 'en', story: { start: 'one', scenes: { one: 'scenes/one/scene.json' }, ends: ['one'] } },
    'scenes/one/scene.json': scene, 'scenes/one/one.svg': svg,
  };
}
const ruleCodes = (f) => run(f).diags.filter(d => d.path === '/rules/0').map(d => d.code);

// A small model of one step (5.14 dispatch, 9.2) on concrete values, independent of the checker: every machine in list
// order takes the first transition whose guard is exactly true, from its leaf up; a guard that faults rolls the step back.
function concrete(machines, values, rounds = 4) {
  const leaf = (m, p) => { let n = m; for (const s of p) n = n.states[s]; while (n.states) { p = [...p, n.initial]; n = n.states[n.initial]; } return p; };
  const find = (n, id, p = []) => { for (const [k, s] of Object.entries(n.states || {})) { if (k === id) return [...p, k]; const r = find(s, id, [...p, k]); if (r) return r; } return null; };
  const at = (m, p) => { let n = m; for (const s of p) n = n.states[s]; return n; };
  const start = machines.map(([, m]) => leaf(m, []));
  const key = (c) => JSON.stringify(c);
  const seen = new Map([[key(start), start]]);
  let front = [start];
  const events = [...new Set(machines.flatMap(([, m]) => { const out = []; const w = (n) => { out.push(...Object.keys(n.on || {})); Object.values(n.states || {}).forEach(w); }; w(m); return out; }))];
  for (let r = 0; r < rounds && front.length; r++) {
    const next = [];
    for (const cfg of front) for (const e of events) for (const v of values) {
      const c = cfg.slice();
      const act = (id) => machines.some(([mid]) => mid === id) || c.some(p => p.includes(id));
      const scope = { name: (n) => { if (n === 'event') return v.event; if (Object.hasOwn(v, n)) return v[n]; throw new Error('unknown'); }, has: () => false, active: act };
      let fault = false;
      machines.forEach(([, m], i) => {
        if (fault) return;
        for (let d = c[i].length; d >= 0; d--) {
          const list = at(m, c[i].slice(0, d)).on?.[e];
          if (!list) continue;
          let took = false;
          for (const t of list) {
            let pass = true;
            if (t.guard !== undefined) { try { pass = evaluate(parse(t.guard), scope) === true; } catch { fault = true; return; } }
            if (pass) { c[i] = leaf(m, find(m, t.target)); took = true; break; }
          }
          if (took) break;
        }
      });
      if (fault) continue;
      if (!seen.has(key(c))) { seen.set(key(c), c); next.push(c); }
    }
    front = next;
  }
  return [...seen.values()];
}

Object.assign(tests, {
  'a rule kept only by values is a warning, never an error, and names the value guards'() {
    const f = goalFiles();
    eq(ruleCodes(f), ['W-INTERLOCK-PATH']);
    const m = run(f).diags.find(d => d.path === '/rules/0').message;
    ok(m.includes('if progress >= goal passes') && m.includes('if progress < goal passes'), m);
    eq(run(f).diags.map(d => d.code), ['W-INTERLOCK-PATH'], 'nothing else: the file checks');
    // the same machines kept apart by active(): proven
    eq(ruleCodes(goalFiles({ win: "progress >= goal && !active('showing')", show: "progress < goal && !active('won')" })), []);
  },
  'on random machines, no proof the checker gives is broken by a concrete run'() {
    let seed = 7;
    const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
    const pick = (a) => a[rnd(a.length)];
    const atoms = ['a > 1', 'a <= 1', 'a < 2', 'a >= 2', 'a === 1', 'a !== 1', 'b > a', 'a >= b', 'b === a', 'f', '!f', 'f === false', 'f !== true',
      "event.k === 'p'", "event.k !== 'p'", "event.k === 'q'", 'event.n > 0', '!(a > 1)', '!(event.n > 0)'];
    const guard = () => {
      const r = rnd(10);
      if (r < 4) return pick(atoms);
      if (r < 6) return `${pick(atoms)} && ${pick(atoms)}`;
      if (r < 7) return `${pick(atoms)} || ${pick(atoms)}`;
      if (r < 8) return `${pick(atoms)} && !active('${pick(['s0', 's1', 't0', 't1', 'u1'])}')`;
      if (r < 9) return `active('${pick(['s1', 't1', 'u1'])}') ? ${pick(atoms)} : ${pick(atoms)}`;
      return undefined;
    };
    const vals = [];
    for (const a of [0, 1, 1.5, 2, 3, 'x', null]) for (const b of [0, 1, 2]) for (const f of [true, false, 1]) for (const ev of [{ k: 'p', n: 1 }, { k: 'q', n: 0 }, { k: 'r', n: 'x' }, {}]) vals.push({ a, b, f, event: ev });
    let proofs = 0; let checked = 0;
    for (let round = 0; round < 250; round++) {
      const mk = (id, p) => {
        const states = {};
        for (let s = 0; s < 3; s++) {
          const on = {};
          for (const e of ['go', 'up']) {
            if (rnd(3) === 0) continue;
            on[e] = Array.from({ length: 1 + rnd(2) }, (_, k) => { const t = { id: `${p}${s}${e}${k}`, target: `${p}${rnd(3)}` }; const g = guard(); if (g) t.guard = g; return t; });
          }
          states[`${p}${s}`] = { on };
        }
        return [id, { initial: `${p}0`, states }];
      };
      const machines = [mk('m1', 's'), mk('m2', 't'), ...(rnd(2) ? [mk('m3', 'u')] : [])];
      const { reached, complete } = explore(machines, 5000);
      ok(complete);
      const real = concrete(machines, vals);
      // every concrete configuration is one the checker reached
      const keys = new Set([...reached.values()].map(r => JSON.stringify(r.cfg)));
      for (const c of real) ok(keys.has(JSON.stringify(c)), `round ${round}: a concrete run reaches ${JSON.stringify(c)}, which the checker never reached`);
      for (const pair of [['s1', 't1'], ['s2', 't2'], ['s1', 't2'], ['t1', 'u1'], ['s2', 'u2']]) {
        if (!machines.some(([, m]) => m.states[pair[1]]) || !machines.some(([, m]) => m.states[pair[0]])) continue;
        checked++;
        if (breakingPath(machines, reached, pair)) continue;
        proofs++;
        ok(!real.some(c => pair.every(s => c.some(p => p.includes(s)))), `round ${round}: the checker proves ${pair} apart, but a concrete run has both`);
      }
    }
    if (process.env.INTERLOCK_FUZZ) console.log(`${proofs} of ${checked} proven`);
    ok(proofs > 50 && proofs < checked, `the random machines give both proofs and breaks (${proofs} of ${checked} proven)`);
  },
});
