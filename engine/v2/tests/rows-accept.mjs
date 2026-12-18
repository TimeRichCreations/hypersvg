// What every made list must come to (4.5): the checker refuses its files, or each step either faults with a code or
// leaves the play settled. Settled: every list's keys are what its items give now, each key has its row and each row
// its key, every use's inputs are what its with gives now, and each row that is there entered once more than it left.
// A throw that is not a fault, or a step that leaves play unsettled, is a silent wrong result.
import { Player } from '../src/story.mjs';
import { checkExperience } from '../check/index.mjs';
import { mapSource, schemas } from './helpers.mjs';
import { load, VALS, rng } from './rows-make.mjs';

// The errors the checker gives the files, or [] when it lets them play.
export function refusedBy(files) {
  const r = checkExperience(mapSource(files), schemas());
  return r.ok ? [] : [...new Set((r.diags || []).filter(d => /^E-/.test(d.code)).map(d => d.code))];
}

// null when play is settled, else what is not, in a few words.
export function unsettled(p, entered = null) {
  const B = p.state.blocks;
  for (const [a, b] of Object.entries(B)) for (const e of b.uses || []) if (e.keys) {
    for (const k of e.keys) if (!B[`${a}/${e.id}[${k}]`]) return `key without row ${a}/${e.id}[${k}]`;
    let want;
    try { want = p.listRows(a, (p.def(a).uses || []).find(x => x.id === e.id)).map(x => x.key); } catch (f) { return `list ${a}#${e.id} no longer reads: ${f.code || f.message}`; }
    if (JSON.stringify(want) !== JSON.stringify(e.keys)) return `stale keys ${a}#${e.id}: ${JSON.stringify(e.keys)}, its items give ${JSON.stringify(want)}`;
  }
  for (const [a, b] of Object.entries(B)) {
    if (b.wait) return `not started ${a}`;
    const m = /^(.*)\/([^/[]+)\[([^\]]*)\]$/.exec(a);
    if (m && !B[m[1]]?.uses?.find(u => u.id === m[2] && u.keys)?.keys.includes(m[3])) return `row without key ${a}`;
    if (b.kind !== 'component' || !b.parent) continue;
    const n = /\/([^/[]+)(\[([^\]]*)\])?$/.exec(a); const u = (p.def(b.parent).uses || []).find(x => x.id === n[1]);
    let ins;
    try { ins = p.useInputs(b.parent, u, u.items ? p.listRows(b.parent, u).find(x => x.key === n[3]) : undefined); } catch (f) { return `with of ${a} no longer reads: ${f.code || f.message}`; }
    for (const [k, v] of Object.entries(ins)) if (k in (p.def(a).inputs || {}) && v !== undefined && JSON.stringify(v) !== JSON.stringify(b.inputs[k])) return `stale input ${a}.${k}`;
  }
  if (entered) for (const [a, n] of Object.entries(entered)) if (/\[/.test(a) && n !== (B[a] ? 1 : 0)) return `entries less exits ${n} at ${a}`;
  return null;
}

// A player that counts each row's entries less its exits.
export function counted(ex) {
  const p = new Player(structuredClone(ex), {});
  const entered = {}; const run = p.runActions.bind(p);
  p.runActions = (addr, list, kind, ...rest) => {
    if (kind === 'entry') entered[addr] = (entered[addr] || 0) + 1;
    if (kind === 'exit') entered[addr] = (entered[addr] || 0) - 1;
    return run(addr, list, kind, ...rest);
  };
  // A change that faults is rolled back, its entries and exits with it.
  const tx = p.transaction.bind(p);
  p.transaction = (...a) => {
    const before = { ...entered };
    const r = tx(...a);
    if (r && r.ok === false) { for (const k of Object.keys(entered)) delete entered[k]; Object.assign(entered, before); }
    return r;
  };
  return { p, entered };
}

// Plays steps (each a function of the player giving a result or a list of results) after the start. Gives
// { results: ['ok' | fault code ...], problem }. A refused start ends the play.
export function playSteps(ex, steps, pre = null) {
  const { p, entered } = counted(ex);
  if (pre) pre(p);
  const results = [];
  const one = (fn, what) => {
    let r; try { r = fn(p); } catch (e) { return `${what} threw ${String(e?.message ?? e).slice(0, 80)}`; }
    const list = Array.isArray(r) ? r : [r];
    for (const x of list) if (x && x.ok === false && !x.fault?.code) return `${what} failed with no code`;
    const bad = list.find(x => x && x.ok === false);
    results.push(bad ? bad.fault.code : 'ok');
    // A fault rolls its change back: play stays as the last change left it, which is settled too.
    const u = unsettled(p, entered); if (u) return `${what}: ${u}`;
    return null;
  };
  let problem = one(q => q.start(), 'start');
  if (!problem && results[0] === 'ok') for (const [i, s] of steps.entries()) if ((problem = one(s, `step ${i}`))) break;
  return { results, problem, p };
}

// Judges one made case: { files } or { ex }. Gives { refused: the checker's error codes or null, results, problem }.
// A refused case is played too: the player must not throw or leave play unsettled even on files the checker refuses.
export function judge(c, steps, pre = null, check = true) {
  const refused = check && c.files ? refusedBy(c.files) : [];
  let ex; try { ex = c.ex ?? load(c.files); } catch { return { refused: refused.length ? refused : ['load'], results: [], problem: null }; }
  const { results, problem } = playSteps(ex, steps, pre);
  return { refused: refused.length ? refused : null, results, problem };
}

// A keyed list's plays, as the retests made them: a start under each knob value, then walks of random moves.
export function keyedPlays(c, walks = 8, steps = 8) {
  const plays = VALS.map(v => ({ pre: v === null ? null : (p) => p.setInput('k', v), steps: [] }));
  const r = rng(c.seed * 7919 + 23); const pick = (a) => a[Math.floor(r() * a.length)];
  const extra = c.family === 'content';
  for (let w = 0; w < walks; w++) {
    const k = r() < 0.6 ? pick(VALS.slice(1)) : null;
    const list = [];
    for (let i = 0; i < steps; i++) {
      const x = r(); let t;
      if (x < 0.3) t = ['trigger', 't1', {}, ...(r() < 0.7 ? ['person'] : [])];
      else if (x < 0.4) t = ['trigger', 't3', {}, ...(r() < 0.7 ? ['person'] : [])];
      else if (x < 0.47) t = ['trigger', 't2', {}];
      else if (x < 0.57) t = ['trigger', extra ? 't4' : 't1', {}];
      else if (x < 0.67) t = ['trigger', extra ? 't5' : 't3', {}];
      else if (x < 0.77) t = ['trigger', extra ? 't6' : 't2', {}];
      else if (x < 0.9) t = ['setInput', 'k', pick(VALS.slice(1))];
      else t = ['advance', 250];
      list.push((p) => p[t[0]](...t.slice(1)));
    }
    plays.push({ pre: k === null ? null : (p) => p.setInput('k', k), steps: list });
  }
  return plays;
}
// Judges a case over several plays: the first problem, or null; and whether the checker refused it.
// A case the checker refuses is played only on its first start and its first walk: enough to show the player stays
// whole on such files, without the time of every walk.
export function judgeAll(c, plays) {
  let refused = null;
  for (const [i, { pre, steps }] of plays.entries()) {
    if (refused && i > 0 && i !== VALS.length) continue;
    const j = judge(c, steps, pre, i === 0);
    if (i === 0) refused = j.refused;
    if (j.problem) return { refused, problem: j.problem };
  }
  return { refused, problem: null };
}
// One press of the scene's cycle control: the play of the following, gone and sib makers.
export const cycle = () => [{ pre: null, steps: [(p) => p.activate('one', 'cycle')] }];
// A busy list: the press, a write, then a read of each row there; every step must go through and leave play settled.
export function busyProblem(c) {
  const steps = [(p) => p.send('one', 'press:go'), (p) => p.send('one', 'press:w'),
    ...['a', 'b', 'c'].map(k => (p) => (c.comp || !p.state.blocks[`one/row[${k}]`] ? { ok: true } : p.send('one', `press:read${k}`)))];
  const j = judge(c, steps);
  return j.problem || (j.results.some(r => r !== 'ok') ? j.results.join(' ') : null);
}
