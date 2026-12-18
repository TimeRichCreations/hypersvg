// Interlocks (5.14, A11.1): machine states of one block that must never be active together.
//
// An `interlock` rule names two or more machine states, as active() names them:
//   {"id": "door-safe", "kind": "interlock", "states": ["open", "moving"]}
// The checker proves it from the block's machines, or names the path that breaks it. A `must` rule that is not
// proven is the warning W-INTERLOCK-PATH; a `should` rule gives the hint H-INTERLOCK-PATH. A guard such as
// `!active('busy')` on a transition into a state of another machine says the same thing for that one transition;
// where a path still reaches both states, the checker gives the hint H-INTERLOCK-PATH too. Neither fails a check.
//
// The proof. A configuration is the active leaf of every machine. From the start, the checker tries every event a
// machine hears and every timer of an active state, and keeps every configuration it reaches. Only a guard that
// active() settles is followed; any other guard (a value, an input, the event, a built-in) may pass or fail, so the
// proof needs no knowledge of who writes what. Every event may arrive at any time. Machines take an event in list
// order, and a later machine's guard sees an earlier machine's move (5.14 dispatch). A configuration is looked at after
// each event or timer.
import { parse } from '../src/formula.mjs';

const MAX_CONFIGS = 20000;
const esc = (s) => String(s).replace(/~/g, '~0').replace(/\//g, '~1');

// The block's machines, in list order: [[id, machine]].
export function machinesOf(doc) {
  const m = doc?.machines;
  if (Array.isArray(m)) return m.filter(x => x && typeof x.id === 'string').map(x => [x.id, x]);
  return m && typeof m === 'object' ? Object.entries(m).filter(([, x]) => x && typeof x === 'object') : [];
}

const nodeAt = (machine, path) => { let n = machine; for (const s of path) n = n?.states?.[s]; return n; };
// The path of a state id in one machine (the first match, as the engine finds it), or null.
function findPath(node, id, path = []) {
  for (const [k, s] of Object.entries(node?.states || {})) {
    if (k === id) return [...path, k];
    const r = findPath(s, id, [...path, k]);
    if (r) return r;
  }
  return null;
}
// Entering a node enters its initial children down to a leaf, however deep (the player has no limit); an object seen
// twice on the way (only a shared object can loop) stops it.
function descend(machine, path) {
  let p = path; let n = nodeAt(machine, p);
  const seen = new Set();
  while (n?.states && n.initial && n.states[n.initial] && !seen.has(n)) { seen.add(n); p = [...p, n.initial]; n = n.states[n.initial]; }
  return p;
}
function allStates(node, out = new Set()) { for (const [k, s] of Object.entries(node?.states || {})) { out.add(k); allStates(s, out); } return out; }

const tree = (src) => { if (typeof src !== 'string') return null; try { return parse(src); } catch { return null; } };
// A guard in three values: true, false, or null when it reads anything but active() and literals.
export function settle(n, act) {
  if (!n) return null;
  switch (n.k) {
    case 'lit': return typeof n.v === 'boolean' ? n.v : null;
    case 'call': return n.f === 'active' && n.a[0]?.k === 'lit' && typeof n.a[0].v === 'string' ? act(n.a[0].v) : null;
    case 'un': { if (n.op !== '!') return null; const v = settle(n.v, act); return v === null ? null : !v; }
    case 'if': { const c = settle(n.c, act); if (c !== null) return settle(c ? n.a : n.b, act); const a = settle(n.a, act); return a === settle(n.b, act) ? a : null; }
    case 'bin': {
      const l = settle(n.l, act); const r = settle(n.r, act);
      if (n.op === '&&') return l === false || r === false ? false : l === true && r === true ? true : null;
      if (n.op === '||') return l === true || r === true ? true : l === false && r === false ? false : null;
      if ((n.op === '===' || n.op === '!==') && l !== null && r !== null) return n.op === '===' ? l === r : l !== r;
      return null;
    }
    default: return null;
  }
}
// The top-level conjuncts of a guard.
const conjuncts = (n) => (n?.k === 'bin' && n.op === '&&' ? [...conjuncts(n.l), ...conjuncts(n.r)] : n ? [n] : []);

// Every reachable configuration of a block's machines, up to `max`. Returns {reached: Map key -> {cfg, from, edge},
// complete}, where `from` is the key of the configuration before and `edge` the moves that led here. A guard that
// active() settles is followed; any other guard may pass or fail.
const MAX_RUNS = 512;
export function explore(machines, max = MAX_CONFIGS) {
  const ids = machines.map(([id]) => id);
  const events = new Set();
  const walk = (n) => { for (const k of Object.keys(n?.on || {})) events.add(k); for (const s of Object.values(n?.states || {})) walk(s); };
  for (const [, m] of machines) walk(m);
  const activeIn = (cfg) => (id) => ids.includes(id) || cfg.some(p => p.includes(id));
  // A guard's ways: [true] or [false] when active() settles it, else both.
  const ways = (t, cfg) => { if (t.guard === undefined) return [true]; const v = settle(tree(t.guard), activeIn(cfg)); return v === null ? [true, false] : [v]; };
  const move = (cfg, i, t) => {
    if (typeof t.target !== 'string') return cfg;
    const to = findPath(machines[i][1], t.target);
    if (!to) return cfg;
    const out = cfg.slice(); out[i] = descend(machines[i][1], to); return out;
  };
  const key = (cfg) => cfg.map(p => p.join('/')).join('|');
  const start = machines.map(([, m]) => descend(m, []));
  const reached = new Map([[key(start), { cfg: start, from: null, edge: null }]]);
  const queue = [start];
  const add = (from, cfg, edge) => {
    const k = key(cfg);
    if (reached.has(k)) return true;
    if (reached.size >= max) return false;
    reached.set(k, { cfg, from: key(from), edge });
    queue.push(cfg);
    return true;
  };
  // One event from cfg: each machine in list order takes the first transition whose guard passes, from its leaf up;
  // a later machine's guard sees an earlier machine's move (5.14 dispatch).
  const dispatch = (cfg, e) => {
    let runs = [{ cfg, moves: [] }];
    for (let i = 0; i < machines.length; i++) {
      const [mid, m] = machines[i];
      const next = [];
      for (const r of runs) {
        const path = r.cfg[i];
        let looking = true;
        for (let d = path.length; d >= 0 && looking; d--) {
          const list = nodeAt(m, path.slice(0, d))?.on?.[e];
          if (!Array.isArray(list)) continue;
          for (const t of list) {
            if (!t || typeof t !== 'object' || !looking) continue;
            const w = ways(t, r.cfg);
            if (w.includes(true)) {
              const to = move(r.cfg, i, t);
              next.push({ cfg: to, moves: [...r.moves, { mid, id: t.id, from: path, to: to[i], guard: w.length > 1 ? t.guard : null }] });
            }
            if (!w.includes(false)) looking = false;
          }
        }
        if (looking) next.push(r);
      }
      const kept = new Map();
      for (const r of next) { const k = key(r.cfg); if (!kept.has(k)) kept.set(k, r); }
      runs = [...kept.values()].slice(0, MAX_RUNS);
    }
    return runs;
  };
  while (queue.length) {
    const cfg = queue.shift();
    for (const e of events) for (const r of dispatch(cfg, e)) if (r.moves.length && !add(cfg, r.cfg, { on: e, moves: r.moves })) return { reached, complete: false };
    // timers: one machine's timer, on its leaf or an ancestor
    for (let i = 0; i < machines.length; i++) {
      const [mid, m] = machines[i];
      const path = cfg[i];
      for (let d = 0; d <= path.length; d++) {
        const node = nodeAt(m, path.slice(0, d));
        for (const t of Array.isArray(node?.after) ? node.after : []) {
          if (!t || typeof t !== 'object') continue;
          const w = ways(t, cfg);
          if (!w.includes(true)) continue;
          const to = move(cfg, i, t);
          if (!add(cfg, to, { timer: [mid, ...path.slice(0, d)].join('.'), moves: [{ mid, id: t.id, from: path, to: to[i], guard: w.length > 1 ? t.guard : null }] })) return { reached, complete: false };
        }
      }
    }
  }
  return { reached, complete: true };
}

// The first reached configuration where two or more of `states` are active, as a list of steps; null when none.
export function breakingPath(machines, reached, states) {
  const ids = machines.map(([id]) => id);
  const on = (cfg, s) => ids.includes(s) || cfg.some(p => p.includes(s));
  for (const [k, r] of reached) {
    if (states.filter(s => on(r.cfg, s)).length < 2) continue;
    const steps = [];
    for (let x = reached.get(k); x?.edge; x = reached.get(x.from)) steps.unshift(x);
    return { steps, start: [...reached.values()][0].cfg, at: r.cfg };
  }
  return null;
}

const where = (machines, cfg) => machines.map(([id], i) => `${id} in ${cfg[i].join('.') || '(no state)'}`).join(', ');
// A path in words: "from the start (door in shut, lift in idle): on call, lift idle -> moving (go-up); ...".
export function pathWords(machines, found) {
  const head = `from the start (${where(machines, found.start)})`;
  const step = (x) => {
    const moves = x.edge.moves.map(mv => `${mv.mid} ${mv.from.join('.')} -> ${mv.to.join('.')}${mv.id ? ` (${mv.id}${mv.guard ? `, if ${mv.guard} passes` : ''})` : mv.guard ? ` (if ${mv.guard} passes)` : ''}`).join(', ');
    return `${x.edge.on !== undefined ? `on ${x.edge.on}` : `a timer of ${x.edge.timer}`}: ${moves}`;
  };
  const shown = found.steps.slice(0, 8).map(step);
  if (found.steps.length > 8) shown.push(`${found.steps.length - 8} more steps`);
  return `${[head, ...shown].join('; ')}; now ${where(machines, found.at)}`;
}

// The interlocks a block's guards imply: a transition into state X of one machine guarded by !active('Y'), where Y is
// a state of another machine. [{states: [X, Y], path, mid, id}]
export function guardedPairs(doc, machines) {
  const owners = new Map();
  machines.forEach(([, m], i) => { for (const s of allStates(m)) { if (!owners.has(s)) owners.set(s, new Set()); owners.get(s).add(i); } });
  const out = [];
  const seen = new Set();
  machines.forEach(([mid, m], i) => {
    const visit = (node, at) => {
      const check = (t, path) => {
        if (!t || typeof t !== 'object' || typeof t.target !== 'string' || typeof t.guard !== 'string') return;
        for (const c of conjuncts(tree(t.guard))) {
          const a = c.k === 'un' && c.op === '!' && c.v?.k === 'call' && c.v.f === 'active' && c.v.a[0]?.k === 'lit' ? c.v.a[0].v : null;
          if (typeof a !== 'string' || !owners.has(a) || owners.get(a).has(i)) continue;
          const pair = [t.target, a];
          const k = [...pair].sort().join('|');
          if (seen.has(k)) continue;
          seen.add(k);
          out.push({ states: pair, path: `${path}/guard`, mid, id: t.id });
        }
      };
      for (const [e, list] of Object.entries(node?.on || {})) if (Array.isArray(list)) list.forEach((t, k) => check(t, `${at}/on/${esc(e)}/${k}`));
      if (Array.isArray(node?.after)) node.after.forEach((t, k) => check(t, `${at}/after/${k}`));
      for (const [s, child] of Object.entries(node?.states || {})) visit(child, `${at}/states/${esc(s)}`);
    };
    visit(m, `/machines/${i}`);
  });
  void doc;
  return out;
}

export function check(ctx) {
  const { experience: exp, report } = ctx;
  const hint = ctx.hint ?? (() => {});
  const docs = [exp, exp.shell, ...Object.values(exp.scenes || {}), ...Object.values(exp.blocks || {})].filter(e => e?.doc);
  for (const { file, doc } of docs) {
    const machines = machinesOf(doc);
    const rules = (Array.isArray(doc.rules) ? doc.rules : []).map((r, i) => ({ r, i })).filter(({ r }) => r && r.kind === 'interlock' && Array.isArray(r.states));
    if (!machines.length && !rules.length) continue;
    const known = new Set(); for (const [, m] of machines) for (const s of allStates(m)) known.add(s);
    const declared = [];
    for (const { r, i } of rules) {
      const bad = r.states.map((s, k) => [s, k]).filter(([s]) => typeof s !== 'string' || !known.has(s));
      for (const [s, k] of bad) report('E-REF-UNKNOWN', file, `/rules/${i}/states/${k}`, `rule ${r.id}: ${JSON.stringify(s)} is not a machine state of ${doc.id}; an interlock names states of the block's own machines, as active() does (5.14, A11.1)`);
      if (!bad.length) declared.push({ r, i });
    }
    const guarded = guardedPairs(doc, machines).filter(g => !declared.some(({ r }) => g.states.every(s => r.states.includes(s))));
    if (!declared.length && !guarded.length) continue;
    const { reached, complete } = explore(machines, MAX_CONFIGS);
    for (const { r, i } of declared) {
      const must = (r.strength ?? 'must') === 'must';
      const found = breakingPath(machines, reached, r.states);
      const names = r.states.join(', ');
      if (found) {
        const msg = `rule ${r.id}: ${names} can be active together: ${pathWords(machines, found)}. Guard a transition on that path with active() so it cannot run, or change the rule`;
        if (must) report('W-INTERLOCK-PATH', file, `/rules/${i}`, `${msg} (A11.1)`);
        else hint('H-INTERLOCK-PATH', file, `/rules/${i}`, `${msg}; a should rule is a hint (A11.1)`);
      } else if (!complete && must) {
        report('W-INTERLOCK-PATH', file, `/rules/${i}`, `rule ${r.id}: not proven: the machines of ${doc.id} reach more than ${MAX_CONFIGS} combinations of states, so the checker stopped. Split the machines or use fewer states (A11.1)`);
      }
    }
    for (const g of guarded) {
      const found = breakingPath(machines, reached, g.states);
      if (!found) continue;
      hint('H-INTERLOCK-PATH', file, g.path, `the guard of ${g.id ?? 'a transition'} (machine ${g.mid}) keeps ${g.states[0]} from starting while ${g.states[1]} is active, but a path still reaches both: ${pathWords(machines, found)}. If they must never be active together, guard that path too, or declare an interlock rule ({"kind": "interlock", "states": ["${g.states[0]}", "${g.states[1]}"]}) to have it proven`);
    }
  }
}
