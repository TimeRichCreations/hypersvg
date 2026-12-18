// Cycles across uses (5.2, 4.3): a parent's `with` reads a use's output, and that output reads (through the use's
// computed values) the input the `with` fills. The engine would read the input to make the output that makes the
// input: E-CYCLE. Seen across any number of uses of one parent, through the parent's own computed values and a list's
// items and key; a use named by a formula is taken as any use with that output. A list whose items or key read `uses`
// (directly, through computed values or through words) is E-CYCLE too (4.5).
import { parse, parseTemplate } from '../src/formula.mjs';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const esc = (s) => String(s).replace(/~/g, '~0').replace(/\//g, '~1');

// The parsed trees a source holds: a formula, or the {{ }} spans of a text slot's words.
function trees(src, decl) {
  if (typeof src !== 'string') return [];
  try {
    return [parse(src)];
  } catch { return []; }
}
// One step into an object: a member (o.k, o[k]) or at(o, k, fallback) (4.5 point 8): [object, key, fallback].
const step = (n) => n?.k === 'mem' ? [n.o, n.key] : n?.k === 'call' && n.f === 'at' && n.a?.length >= 2 ? [n.a[0], n.a[1], n.a[2]] : null;
// What a tree reads: {names: Set, outputs: [[useId, output, waits]]} (uses['v'].o, uses.v.o, uses['v'][key].o, and
// the same through at()). waits: a step is a plain member read, which waits for a use or row not there yet (4.5 point
// 2); at() gives its fallback. A use named by a formula (uses[x].o) is '*': any use of the parent with that output.
// A call of active() is the name 'active('.
function reads(list) {
  const names = new Set(); const outputs = [];
  const go = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(go); return; }
    if (step(n)) {
      const lits = [], plain = []; let o = n, s;
      while ((s = step(o))) { lits.unshift(s[1]?.k === 'lit' ? s[1].v : null); plain.unshift(s.length === 2); if (s[1]?.k !== 'lit') go(s[1]); go(s[2]); o = s[0]; }
      // the step to the use itself never waits: the use is there; a step past it may find no row or output yet
      if (o?.k === 'name' && o.v === 'uses' && !o.hsvg) { if (lits.length >= 2 && typeof lits[lits.length - 1] === 'string') outputs.push([typeof lits[0] === 'string' ? lits[0] : '*', lits[lits.length - 1], plain.slice(1).some(Boolean)]); return; }
      go(o); return;
    }
    if (n.k === 'name') { if (!n.hsvg) names.add(n.v); if (n.v === 'words') names.add('word:*'); return; }
    if (n.k === 'call' && n.f === 'active') names.add('active(');
    // plural(n, 'id') reads the word id.<form>; a formula that names words reads any word.
    if (n.k === 'call' && n.f === 'plural') names.add(`word:${n.a?.[1]?.k === 'lit' && typeof n.a[1].v === 'string' ? n.a[1].v : '*'}`);
    for (const v of Object.values(n)) if (v && typeof v === 'object') go(v);
  };
  list.forEach(go);
  return { names, outputs };
}
// A definition's computed values closed over: the names a formula reaches through them, and the use outputs.
function closure(doc, start) {
  const names = new Set(); const outputs = [];
  const seen = new Set();
  const visit = (r) => {
    for (const n of r.names) {
      names.add(n);
      if (isObj(doc.computed) && typeof doc.computed[n] === 'string' && !seen.has(n)) { seen.add(n); visit(reads(trees(doc.computed[n]))); }
    }
    outputs.push(...r.outputs);
  };
  visit(start);
  return { names, outputs };
}

export function check(ctx) {
  const exp = ctx.experience;
  const owners = [...Object.values(exp.scenes || {}), ...Object.values(exp.blocks || {}), ...(exp.shell ? [exp.shell] : [])];
  for (const o of owners) {
    const doc = o?.doc;
    if (!isObj(doc) || !Array.isArray(doc.uses)) continue;
    const uses = new Map(doc.uses.filter(u => isObj(u) && typeof u.id === 'string' && typeof u.use === 'string').map(u => [u.id, u]));
    const defOf = (id) => exp.blocks?.[uses.get(id)?.use]?.doc;
    // The uses an output read names: '*' is every use whose definition has that output.
    const named = (v, out) => v !== '*' ? (uses.has(v) ? [v] : []) : [...uses.keys()].filter(id => isObj(defOf(id)?.outputs) && out in defOf(id).outputs);
    const sourceOf = (u, src) => closure(doc, reads(trees(src)));
    // in(u, k) -> out(v, o): u's with k reads v's output o (directly or through the parent's computed values); a row's
    // with that reads its item or index also reads what its list's items and key read.
    const edges = new Map();
    const add = (a, b) => { if (!edges.has(a)) edges.set(a, []); edges.get(a).push(b); };
    for (const [id, u] of uses) {
      const list = u.items !== undefined ? [u.items, u.key].map(f => sourceOf(u, f)) : [];
      for (const [k, src] of Object.entries(isObj(u.with) ? u.with : {})) {
        const r = sourceOf(u, src);
        const all = [r, ...(r.names.has('item') || r.names.has('index') ? list : [])];
        for (const x of all) for (const [v, out] of x.outputs) for (const w of named(v, out)) add(`in ${id} ${k}`, `out ${w} ${out}`);
      }
    }
    // out(v, o) -> in(v, i): v's output o reads v's input i (through v's computed values).
    for (const id of uses.keys()) {
      const def = defOf(id);
      for (const [out, decl] of Object.entries(isObj(def?.outputs) ? def.outputs : {})) {
        if (decl?.kind !== 'result') continue;
        for (const n of closure(def, reads(trees(decl.value))).names) if (isObj(def.inputs) && n in def.inputs) add(`out ${id} ${out}`, `in ${id} ${n}`);
      }
    }
    // Each with that starts a cycle is reported once, at its own path.
    const said = new Set();
    for (const start of edges.keys()) {
      if (!start.startsWith('in ') || said.has(start)) continue;
      const path = cycle(edges, start);
      if (!path) continue;
      for (const p of path) if (p.startsWith('in ')) said.add(p);
      const [, id, k] = start.split(' ');
      const i = doc.uses.indexOf(uses.get(id));
      const trail = [...path, start].map(p => { const [kind, u, n] = p.split(' '); return kind === 'in' ? `${u}.with.${n}` : `uses['${u}'].${n}`; });
      ctx.report('E-CYCLE', o.file, `/uses/${i}/with/${esc(k)}`, `the uses read each other in a loop: ${trail.join(' -> ')}; an input cannot be made from an output that reads it (5.2)`);
    }
    // A list reads no rows (4.5): its items and key read no `uses`, directly, through the parent's computed values or
    // through a word whose {{ }} reads them.
    doc.uses.forEach((u, i) => {
      if (!isObj(u) || u.items === undefined) return;
      for (const field of ['items', 'key']) {
        if (typeof u[field] !== 'string' || !readsUses(doc, wordsOf(o, exp), reads(trees(u[field])))) continue;
        ctx.report('E-CYCLE', o.file, `/uses/${i}/${field}`, `the list ${u.id} reads uses in its ${field}: a list's items and key read no uses, directly, through a computed value or through words, so what a list gives never depends on rows; to have rows change their list, let a row send an event whose actions write what the list reads (4.5)`);
      }
    });
  }
}

// Every wording an owner's formulas can read: its own words and the experience's, in every language.
function wordsOf(o, exp) {
  const out = {};
  for (const w of [exp.words, o.words]) for (const lang of Object.values(isObj(w) ? w : {})) if (isObj(lang)) for (const [k, v] of Object.entries(lang)) if (typeof v === 'string') (out[k] ??= []).push(v);
  return out;
}
// Does what a formula reads (through computed values and the words it names) read `uses`?
function readsUses(doc, words, start) {
  const seenWords = new Set();
  const go = (r) => {
    const c = closure(doc, r);
    if (c.outputs.length || c.names.has('uses')) return true;
    for (const n of c.names) {
      if (!n.startsWith('word:')) continue;
      const id = n.slice(5);
      for (const [k, texts] of Object.entries(words)) {
        if (id !== '*' && k !== id && !k.startsWith(`${id}.`)) continue;
        if (seenWords.has(k)) continue;
        seenWords.add(k);
        for (const t of texts) {
          let parts; try { parts = parseTemplate(t); } catch { continue; }
          if (go(reads(parts.filter(x => typeof x !== 'string').map(x => x.f)))) return true;
        }
      }
    }
    return false;
  };
  return go(start);
}

// A path from start back to start, or null.
function cycle(edges, start) {
  const path = [start]; const on = new Set([start]);
  return (function dfs(n) {
    for (const m of edges.get(n) || []) {
      if (m === start) return true;
      if (on.has(m)) continue;
      on.add(m); path.push(m);
      if (dfs(m)) return true;
      path.pop();
    }
    return false;
  })(start) ? path : null;
}
