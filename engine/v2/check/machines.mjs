// Machine state names that active() reads (5.14). W-ACTIVE-AMBIGUOUS: active('off') is true when any machine of the
// block is in a state "off", and always true when a machine has the id "off". When the name is held twice (a state in
// two machines, a machine id and a state of another machine, or a machine id and one of its own states), the formula
// cannot say which one it means. State names are unique inside one machine (E-ID-DUPLICATE), not across machines.
// W-TIMER-FAST: a machine timer that comes round again in under 50 ms (a self-target, a target inside its state, an
// ancestor whose initial states lead back, or a loop of timers); a warning, not a floor.
import { blockSites, siteTrees } from './formula/sites.mjs';
import { parse } from '../src/formula.mjs';
import { infer, fromDecl, T } from './formula/infer.mjs';

const r1 = (v) => Math.round(v * 10) / 10;
const esc = (s) => String(s).replace(/~/g, '~0').replace(/\//g, '~1');


// Map(name -> [{mid, as}]) of the names active() can match: every state, at any depth ('state'), and each machine's own
// id ('id').
export function stateHolders(doc) {
  const holders = new Map();
  const add = (name, mid, as) => { const h = holders.get(name) ?? []; if (!h.some(x => x.mid === mid && x.as === as)) h.push({ mid, as }); holders.set(name, h); };
  // The file writes a list with ids; the loaded document keys the machines by id.
  const list = Array.isArray(doc?.machines) ? doc.machines.map(m => [m?.id, m]) : Object.entries(doc?.machines && typeof doc.machines === 'object' ? doc.machines : {});
  list.forEach(([id, m], i) => {
    if (!m || typeof m !== 'object') return;
    const mid = typeof id === 'string' ? id : `#${i}`;
    if (typeof id === 'string') add(id, mid, 'id');
    (function go(n) { for (const [k, s] of Object.entries(n?.states && typeof n.states === 'object' ? n.states : {})) { add(k, mid, 'state'); if (s && typeof s === 'object') go(s); } })(m);
  });
  return holders;
}

// [{path, name, machines, holds}]: each active() call in the document's formulas whose name is held twice or more
// (holds: the holders, machines: their machine ids). Only formulas count, as the engine reads them: words, labels and
// other text that only look like a call are not read.
export function ambiguousActive(doc) {
  const holders = stateHolders(doc);
  const out = [];
  if (![...holders.values()].some(h => h.length > 1)) return out;
  let sites;
  try { sites = blockSites(doc, { experience: doc?.kind === 'experience' }); } catch { return out; }
  const calls = (n, found) => {
    if (Array.isArray(n)) { for (const v of n) calls(v, found); return found; }
    if (!n || typeof n !== 'object') return found;
    if (n.k === 'call' && n.f === 'active' && n.a?.length === 1 && n.a[0]?.k === 'lit' && typeof n.a[0].v === 'string') found.push(n.a[0].v);
    for (const v of Object.values(n)) if (v && typeof v === 'object') calls(v, found);
    return found;
  };
  for (const s of sites) {
    for (const { tree } of siteTrees(s)) {
      for (const name of calls(tree, [])) {
        const h = holders.get(name);
        if (h && h.length > 1) out.push({ path: s.path, name, machines: [...new Set(h.map(x => x.mid))], holds: h });
      }
    }
  }
  return out;
}

// ---- W-TIMER-FAST (5.14) ----
// A machine timer repeats when firing it enters its own state again: a self-target, a target inside the state, or an
// ancestor whose initial states lead back to it. Timers can also chase each other round a loop (A after 20 ms to B, B
// after 20 ms to A). A loop that comes round in under FAST_TIMER_MS runs more than 20 times a second, all the time the
// state is active: heavy for a phone, and faster than a person can see. A warning, not a floor: the file still works.
export const FAST_TIMER_MS = 50;
// The most steps the loop search takes in one machine (a step follows one timer).
export const TIMER_WORK = 2_000_000;

// The lowest delay a timer's delayMs can have: a number, or a formula's proven lower bound (from the bounds of the
// values and inputs it reads, in the block and then in outer: the experience, for a scene or a shell). null when unknown.
function lowestDelay(doc, src, outer = null) {
  if (typeof src === 'number') return Number.isFinite(src) ? src : null;
  if (typeof src !== 'string') return null;
  const busy = new Set();
  const declIn = (d, n) => {
    for (const k of ['values', 'inputs']) if (d?.[k] && Object.hasOwn(d[k], n)) return fromDecl(d[k][n]);
    const c = d?.computed && Object.hasOwn(d.computed, n) ? d.computed[n] : undefined;
    if (typeof c === 'number') return T.num(c, c);
    if (typeof c === 'string' && !busy.has(n)) { busy.add(n); try { return typeOf(c); } finally { busy.delete(n); } }
    return undefined;
  };
  const decl = (n) => declIn(doc, n) ?? (outer ? declIn(outer, n) : undefined);
  const env = { declared: (n) => decl(n) !== undefined, builtin: () => undefined, states: new Set(), uses: () => undefined, table: () => undefined, name: decl };
  function typeOf(text) { try { return infer(parse(text), env, () => {}); } catch { return T.any(); } }
  const t = typeOf(src);
  return t.t === 'number' && Number.isFinite(t.lo) ? t.lo : null;
}

// A small binary heap of [key, item], least key first.
function heap() {
  const a = [];
  const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } };
  const down = (i) => { for (;;) { const l = 2 * i + 1; const r = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) return; [a[m], a[i]] = [a[i], a[m]]; i = m; } };
  return { size: () => a.length, push: (k, v) => { a.push([k, v]); up(a.length - 1); }, pop: () => { const top = a[0]; const last = a.pop(); if (a.length) { a[0] = last; down(0); } return top; } };
}

// [{path, holder, target, how, ms, loop: [paths], holders, guarded}]: timers that come round again in under FAST_TIMER_MS,
// one finding per loop (how: self, inside, ancestor or loop; guarded: a timer on the loop has a guard).
export function fastTimers(doc, fastMs = FAST_TIMER_MS, outer = null) {
  const out = [];
  const list = Array.isArray(doc?.machines) ? doc.machines.map((m, i) => [typeof m?.id === 'string' ? m.id : String(i), m]) : Object.entries(doc?.machines && typeof doc.machines === 'object' ? doc.machines : {});
  for (const [mid, m] of list) {
    if (!m || typeof m !== 'object') continue;
    // Each state: its node, its chain of ancestors (the machine first) and its path.
    const states = new Map();
    (function go(n, chain, path) {
      for (const [k, s] of Object.entries(n?.states && typeof n.states === 'object' ? n.states : {})) {
        if (!s || typeof s !== 'object') continue;
        const p = `${path}/states/${esc(k)}`;
        states.set(k, { name: k, node: s, chain, path: p });
        go(s, [...chain, k], p);
      }
    })(m, [], `/machines/${esc(mid)}`);
    // The states a transition from holder to target enters: below their least common proper ancestor down to the
    // target, then the target's initial states (5.14, transition order).
    const entered = (holder, target) => {
      const a = [...states.get(holder).chain]; const b = [...states.get(target).chain, target];
      let i = 0; while (i < a.length && i < b.length - 1 && a[i] === b[i]) i++;
      const set = b.slice(i);
      for (let n = states.get(target).node; typeof n?.initial === 'string' && states.has(n.initial); n = states.get(n.initial).node) set.push(n.initial);
      return set;
    };
    // The timers (the machine's own never re-arm: it is never left).
    const timers = [];
    for (const s of states.values()) (Array.isArray(s.node.after) ? s.node.after : []).forEach((t, i) => {
      if (!t || typeof t !== 'object') return;
      timers.push({ holder: s.name, target: typeof t.target === 'string' && states.has(t.target) ? t.target : null, ms: lowestDelay(doc, t.delayMs, outer), guarded: t.guard !== undefined, path: `${s.path}/after/${i}` });
    });
    // The work is bounded: the timers form a graph of states (a timer of state s leads to each state its firing
    // enters that holds a timer), and the shortest way back to a state is found once per state, by a shortest-path
    // search that stops at fastMs. Many tiny timers (a thousand 1 ms timers) cost a few passes, not a search of every
    // path. Past TIMER_WORK steps in one machine the rest of its timers are not judged.
    const byHolder = new Map();
    for (const t of timers) { if (!byHolder.has(t.holder)) byHolder.set(t.holder, []); byHolder.get(t.holder).push(t); }
    for (const t of timers) t.enters = t.target && t.ms !== null ? entered(t.holder, t.target).filter(s => byHolder.has(s)) : [];
    // Edges into each state: [{from, timer}], so the search runs backwards from the state that closes the loop.
    const into = new Map();
    for (const t of timers) for (const s of new Set(t.enters)) { if (!into.has(s)) into.set(s, []); into.get(s).push(t); }
    // dist(s): the least time from entering s to entering h again, and the timer that starts that way.
    const back = new Map();
    let budget = TIMER_WORK;
    const toward = (h) => {
      if (back.has(h)) return back.get(h);
      if (budget < 0) return null;
      const dist = new Map([[h, 0]]); const via = new Map(); const done = new Set();
      const queue = heap(); queue.push(0, h);
      while (queue.size()) {
        const [d, s] = queue.pop();
        if (done.has(s) || d > dist.get(s)) continue;
        done.add(s);
        for (const u of into.get(s) ?? []) {
          if (--budget < 0) return null;
          const nd = d + u.ms;
          if (nd >= fastMs || done.has(u.holder) || nd >= (dist.get(u.holder) ?? Infinity)) continue;
          dist.set(u.holder, nd); via.set(u.holder, [u, s]); queue.push(nd, u.holder);
        }
      }
      const r = { dist, via }; back.set(h, r); return r;
    };
    const seen = new Set();
    for (const t of timers) {
      if (seen.has(t) || t.ms === null || t.ms >= fastMs || !t.enters.length) continue;
      const found = toward(t.holder);
      if (!found) break; // past the work budget: the rest of this machine is not judged
      const { dist, via } = found;
      let first = null; let best = Infinity;
      for (const s of t.enters) { const d = dist.get(s); if (d !== undefined && t.ms + d < best) { best = t.ms + d; first = s; } }
      if (first === null || best >= fastMs) continue;
      const trail = [t];
      for (let s = first; s !== t.holder;) { const [u, next] = via.get(s); trail.push(u); s = next; }
      trail.forEach(u => seen.add(u));
      // How a single timer comes back: its own state, a state inside it, or an ancestor whose initial states lead back.
      const how = trail.length > 1 ? 'loop' : t.target === t.holder ? 'self' : states.get(t.target).chain.includes(t.holder) ? 'inside' : 'ancestor';
      out.push({ path: t.path, holder: t.holder, target: t.target, how, ms: best, loop: trail.map(u => u.path), holders: trail.map(u => u.holder), guarded: trail.some(u => u.guarded) });
    }
  }
  return out;
}

export function check(ctx) {
  const { experience: exp, report } = ctx;
  const owners = [...Object.values(exp.scenes || {}), ...Object.values(exp.blocks || {}), ...(exp.shell ? [exp.shell] : [])];
  for (const o of owners) {
    for (const a of ambiguousActive(o.doc)) {
      const said = a.holds.map(x => (x.as === 'id' ? `the id of machine ${x.mid}` : `a state of machine ${x.mid}`)).join(' or ');
      report('W-ACTIVE-AMBIGUOUS', o.file, a.path, `active('${a.name}') could mean ${said}. active() is true when any machine of the block is in a state "${a.name}", and always true when a machine has the id "${a.name}", so the formula cannot say which one it means. Give them different names (for example "${a.machines[0]}-${a.name}"), so the formula names one (5.14)`);
    }
    // A scene or a shell also reads the experience's values and inputs (its knobs) by name.
    for (const f of fastTimers(o.doc, FAST_TIMER_MS, o.doc?.kind === 'scene' || o.doc?.kind === 'shell' ? exp.doc : null)) {
      const round = f.how === 'self' ? `it targets its own state ${f.holder}, so it runs`
        : f.how === 'inside' ? `it targets ${f.target}, inside its state ${f.holder}, which is left and entered again, so it runs`
          : f.how === 'ancestor' ? `it targets ${f.target}, whose initial states lead back into ${f.holder}, so it runs`
            : `it and ${f.loop.length - 1} more timer${f.loop.length > 2 ? 's' : ''} lead back to it round a loop (${[...f.holders, f.holders[0]].join(' to ')}), so the loop runs`;
      report('W-TIMER-FAST', o.file, f.path, `this timer can come round every ${r1(f.ms)} ms: ${round} more than ${Math.floor(1000 / FAST_TIMER_MS)} times a second while the state is active${f.guarded ? ' and its guard holds' : ''}. That is heavy on a phone and faster than anyone sees. Give it a delay of ${FAST_TIMER_MS} ms or more, or move the part with a clip (5.14)`);
    }
  }
}
