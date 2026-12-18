// Made lists for the rows tests (4.5): three makers of small experiences, each from a seed, and the checks that
// play them. rows-regress.test.mjs plays every seed that once showed a fault; rows-soak.mjs plays whole seed ranges.
// A seed always makes the same experience, so a seed number names one case for good.
//   keyed(seed, family)  a list of rows a, b, c over a knob, a value or words, held by a scene, a later scene or a
//                        component, whose rows' own actions move what drives the list. family 'base', 'nested' (each
//                        row also has a start count, an exit and maybe a component inside it, and the scene may leave)
//                        or 'content' (the rows also take a content input, and three more triggers write or flip it);
//                        'content' makes nothing (null) for most seeds.
//   followList(seed)     one list with a key K that comes and goes, driven from its own events, a row, a relay block,
//                        a knob or its own entry and exit, in a scene, a component or a component inside a row;
//                        followExpect(c) says, by the counting rule of 4.5 point 7, whether K ends held.
//   busyList(seed)       an ordinary list over keys a, b, c that one press drives through up to 12 item lists.
import { createHash } from 'node:crypto';
import { loadExperience } from '../src/load.mjs';
import { Player } from '../src/story.mjs';
import { mapSource, schemas } from './helpers.mjs';

export const VALS = [null, 0, 29, 30, 40, 60, 70, 71, 100];

function xorshift(s) { return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const rng = (seed) => xorshift(seed >>> 0 || 1);
export function load(files) {
  const l = loadExperience(mapSource(files), schemas());
  if (!l.experience) throw new Error('load failed ' + JSON.stringify(l.diags?.slice(0, 3)));
  return l.experience;
}

// ---------- keyed lists ----------
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-hsvg-version="2.0" data-hsvg-kind="screen"><title>T</title><g id="plain" data-hsvg-kind="part"><rect width="4" height="4"/></g></svg>';
const kidSvg = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-hsvg-version="2.0"><title>T</title><g id="${id}" data-hsvg-kind="component"><g id="${id}__face" data-hsvg-kind="part"><rect width="5" height="5"/></g></g></svg>`;
const num = (initial, min = 0, max = 9) => ({ type: 'number', initial, minimum: min, maximum: max });
const knob = (initial, min = 0, max = 100) => ({ kind: 'knob', type: 'number', initial, minimum: min, maximum: max });
const KEYS = ['a', 'b', 'c'];
const lit = (a) => `[${a.map(x => `'${x}'`).join(', ')}]`;

function keyedBase(seed) {
  const r = rng(seed * 2654435761 + 4242);
  const g = { int: (n) => Math.floor(r() * n), pick: (a) => a[Math.floor(r() * a.length)], p: (x) => r() < x };
  const sub = () => {
    if (g.p(0.08)) return [];
    const k = KEYS.filter(() => g.p(0.6)); if (!k.length) k.push(g.pick(KEYS));
    for (let i = k.length - 1; i > 0; i--) { const j = g.int(i + 1); [k[i], k[j]] = [k[j], k[i]]; }
    return k;
  };
  const holder = g.pick(['scene', 'scene', 'c', 'c', 'two']);
  const driver = holder === 'c' ? g.pick(['knob', 'knob', 'pval']) : g.pick(['knob', 'knob', 'pval', 'res', 'res']);
  let items, wordsCsv = null; const V = driver === 'knob' ? (holder === 'c' ? 'kk' : 'k') : 'n';
  if (driver === 'res') {
    const R = (key, out) => `at(at(at(uses, 'r', uses), '${key}', uses), '${out}', 0)`;
    const t1 = g.pick(KEYS), t2 = g.pick(KEYS);
    wordsCsv = `id,text\nrows.one,"{{ ${R(t1, 'm')} === 1 ? 'p' : ${R(t2, 'n')} === 1 ? 'q' : 'z' }}"\nrows.other,z\n`;
    items = `plural(1, 'rows') === 'p' ? ${lit(sub())} : plural(1, 'rows') === 'q' ? ${lit(sub())} : ${lit(sub())}`;
  } else items = `${V} < 30 ? ${lit(sub())} : ${V} <= 70 ? ${lit(sub())} : ${lit(sub())}`;
  const x = g.pick(["item === 'b' ? 1 : 0", 'index', "item === 'a' ? 0 : 1", 'min(9, index)', 'xv', 'xv', '0']);
  const move = (id) => {
    if (driver === 'knob') return { id, call: 'player.setting', with: { k: String(g.pick([0, 40, 60, 100])) } };
    if (driver === 'pval') return { id, emit: g.pick(['hi', 'lo']), as: 'event' };
    return { id, set: g.pick(['n', 'm']), to: g.pick(['1', '1', '0']) };
  };
  const after = (id) => g.pick([{ id, set: 'dn', to: 'dn + 1 > 9 ? 0 : dn + 1' }, move(id), { id, emit: 'ping', as: 'event' }]);
  const acts = (pre, prob) => { if (!g.p(prob)) return undefined; const l = [move(`${pre}-mv`)]; if (g.p(0.6)) l.push(after(`${pre}-af`)); if (g.p(0.2)) l.unshift({ id: `${pre}-own`, set: 'dn', to: '1' }); return l; };
  const T = 1; const opp = g.p(0.5) ? [`x < ${T}`, `x >= ${T}`] : [`x >= ${T}`, `x < ${T}`];
  const idle = { on: { poke: [{ id: 'arm', guard: opp[0], target: 'on' }] } }; const a1 = acts('arm', 0.6); if (a1) idle.on.poke[0].actions = a1;
  const ex = acts('idle-exit', 0.3); if (ex) idle.exit = ex;
  const on = { on: { poke: [{ id: 'back', target: 'idle' }] } }; const en = acts('on-entry', 0.3); if (en) on.entry = en;
  const off = { on: { poke: [{ id: 'light', guard: opp[1], target: 'lit' }] } }; const l1 = acts('light', 0.3); if (l1) off.on.poke[0].actions = l1;
  const litS = { on: { poke: [{ id: 'dark', target: 'off' }] } };
  const home = { on: { leave: [{ id: 'go-away', target: 'away' }] } }; const lv = acts('go-away', 0.5); if (lv) home.on.leave[0].actions = lv;
  const rest = { on: { poke: [{ id: 'rise', guard: "active('away')", target: 'up' }] } }; const r1 = acts('rise', 0.5); if (r1) rest.on.poke[0].actions = r1;
  const awayS = {}; const aw = acts('away-entry', 0.2); if (aw) awayS.entry = aw;
  const machines = [
    { id: 'a', initial: 'idle', states: { idle, on } },
    { id: 'b', initial: 'off', states: { off, lit: litS } },
    { id: 'm0', initial: 'home', states: { home, away: awayS } },
    { id: 'c1', initial: 'rest', states: { rest, up: {} } },
  ];
  for (let i = machines.length - 1; i > 0; i--) { const j = g.int(i + 1); [machines[i], machines[j]] = [machines[j], machines[i]]; }
  const d = { format: 'hsvg/2.0', kind: 'component', id: 'd', drawing: 'd.svg',
    inputs: { x: { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 9 }, poke: { kind: 'trigger' }, leave: { kind: 'trigger' } },
    values: { dn: num(0), n: num(0), m: num(0) },
    outputs: { n: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'n' }, m: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'm' }, ping: { kind: 'event' } },
    machines,
    rules: [{ id: 'never-both', kind: 'interlock', states: ['on', 'lit'] }, { id: 'never-up-home', kind: 'interlock', states: ['up', 'home'] }] };
  if (driver === 'pval') { d.outputs.hi = { kind: 'event' }; d.outputs.lo = { kind: 'event' }; }
  const de = acts('born', 0.45); if (de) d.entry = de;
  const target = g.pick(['all', 'all', 'one']);
  const tk = g.pick(KEYS);
  const emitTo = (id, ev) => ({ id, emit: `r.${ev}`, as: 'trigger', ...(target === 'one' ? { itemKey: `'${tk}'` } : {}) });
  const rowUse = { id: 'r', use: 'd', key: 'item', items, with: { x } };
  const holderBits = (doc) => {
    doc.uses = [...(doc.uses || []), rowUse];
    doc.on = doc.on || {};
    doc.values = { ...(doc.values || {}), pings: num(0), xv: num(g.pick([0, 1]), 0, 1) };
    if (wordsCsv) doc.resources = { words: { kind: 'words', file: 'words.csv', language: 'en', digest: `sha256:${createHash('sha256').update(wordsCsv).digest('hex')}` } };
    doc.on['r.ping'] = [{ id: 'pg', actions: [{ id: 'pg1', set: 'pings', to: 'pings + 1 > 9 ? 0 : pings + 1' }] }];
    if (driver === 'pval') {
      doc.values.n = { type: 'number', initial: g.pick([0, 50, 100]), minimum: 0, maximum: 100 };
      doc.on['r.hi'] = [{ id: 'hi', actions: [{ id: 'hi1', set: 'n', to: '100' }] }];
      doc.on['r.lo'] = [{ id: 'lo', actions: [{ id: 'lo1', set: 'n', to: '0' }] }];
    }
  };
  const exp = { format: 'hsvg/2.0', kind: 'experience', id: 'rk', language: 'en',
    inputs: { k: knob(g.pick([0, 40, 60, 100])), t1: { kind: 'trigger' }, t2: { kind: 'trigger' }, t3: { kind: 'trigger' } },
    blocks: { d: 'blocks/d/component.json', ...(holder === 'c' ? { c: 'blocks/c/component.json' } : {}) },
    story: { start: 'one', scenes: { one: 'scenes/one/scene.json' }, ends: ['one'] } };
  const files = { 'experience.json': exp, 'scenes/one/one.svg': SVG, 'blocks/d/component.json': d, 'blocks/d/d.svg': kidSvg('d') };
  const one = { format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg', on: {} };
  if (holder === 'scene') { holderBits(one); if (wordsCsv) files['scenes/one/words.csv'] = wordsCsv; one.on.t1 = [{ id: 'pk', actions: [emitTo('pk1', 'poke')] }]; one.on.t3 = [{ id: 'lv', actions: [emitTo('lv1', 'leave')] }]; }
  else if (holder === 'two') {
    const two = { format: 'hsvg/2.0', kind: 'scene', id: 'two', drawing: 'two.svg', on: {} };
    holderBits(two); two.on.t1 = [{ id: 'pk', actions: [emitTo('pk1', 'poke')] }]; two.on.t3 = [{ id: 'lv', actions: [emitTo('lv1', 'leave')] }];
    one.outputs = { next: { kind: 'event' } }; one.on.t2 = [{ id: 'nx', actions: [{ id: 'nx1', emit: 'next' }] }];
    exp.story = { start: 'one', scenes: { one: 'scenes/one/scene.json', two: 'scenes/two/scene.json' }, links: [{ id: 'one-two', from: 'one', on: 'next', to: 'two' }], ends: ['two'] };
    files['scenes/two/scene.json'] = two; files['scenes/two/two.svg'] = SVG;
    if (wordsCsv) files['scenes/two/words.csv'] = wordsCsv;
  } else {
    const c = { format: 'hsvg/2.0', kind: 'component', id: 'c', drawing: 'c.svg',
      inputs: { go: { kind: 'trigger' }, lv: { kind: 'trigger' }, kk: { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 100 } },
      on: { go: [{ id: 'pk', actions: [emitTo('pk1', 'poke')] }], lv: [{ id: 'lv', actions: [emitTo('lv1', 'leave')] }] } };
    holderBits(c); files['blocks/c/component.json'] = c; files['blocks/c/c.svg'] = kidSvg('c');
    one.uses = [{ id: 'c', use: 'c', with: { kk: 'k' } }];
    one.on.t1 = [{ id: 'fw', actions: [{ id: 'fw1', emit: 'c.go', as: 'trigger' }] }];
    one.on.t3 = [{ id: 'fl', actions: [{ id: 'fl1', emit: 'c.lv', as: 'trigger' }] }];
  }
  files['scenes/one/scene.json'] = one;
  return { family: 'base', seed, files, tags: { holder, driver, target, born: !!de, x } };
}

function keyedNested(seed) {
  const c = keyedBase(seed); const r = rng(seed * 40503 + 77); const p = (x) => r() < x; const pick = (a) => a[Math.floor(r() * a.length)];
  const d = c.files['blocks/d/component.json']; const drv = c.tags.driver;
  const move = (id) => {
    if (drv === 'knob') return { id, call: 'player.setting', with: { k: String(pick([0, 40, 60, 100])) } };
    if (drv === 'pval') return { id, emit: pick(['hi', 'lo']), as: 'event' };
    return { id, set: pick(['n', 'm']), to: pick(['1', '1', '0']) };
  };
  d.values.born = { type: 'number', initial: 0, minimum: 0, maximum: 9 };
  d.entry = [{ id: 'cnt', set: 'born', to: 'born + 1 > 9 ? 9 : born + 1' }, ...(d.entry || [])];
  const tags = { ...c.tags };
  if (p(0.55)) { d.exit = [move('bye-mv')]; if (p(0.4)) d.exit.push(move('bye-mv2')); tags.exit = true; }
  if (p(0.6)) {
    const ev = (id) => (drv === 'knob' && p(0.5)) ? { id, call: 'player.setting', with: { k: String(pick([0, 40, 60, 100])) } } : { id, emit: 'kick', as: 'event' };
    const e = { format: 'hsvg/2.0', kind: 'component', id: 'e', drawing: 'e.svg', outputs: { kick: { kind: 'event' } },
      machines: [{ id: 'q', initial: 'x', states: { x: {} } }] };
    const where = pick(['entry', 'exit', 'both']);
    if (where !== 'exit') e.entry = [ev('e-in')];
    if (where !== 'entry') e.exit = [ev('e-out')];
    d.uses = [{ id: 'in', use: 'e' }];
    d.on = { ...(d.on || {}), 'in.kick': [{ id: 'kk', actions: [move('kk-mv'), ...(p(0.3) ? [move('kk-mv2')] : [])] }] };
    c.files['blocks/e/component.json'] = e; c.files['blocks/e/e.svg'] = kidSvg('e');
    c.files['experience.json'].blocks.e = 'blocks/e/component.json';
    tags.inner = where;
  }
  if (c.tags.holder === 'scene' && p(0.5)) {
    const exp = c.files['experience.json']; const one = c.files['scenes/one/scene.json'];
    one.outputs = { ...(one.outputs || {}), next: { kind: 'event' } }; one.on.t2 = [{ id: 'nx', actions: [{ id: 'nx1', emit: 'next' }] }];
    c.files['scenes/two/scene.json'] = { format: 'hsvg/2.0', kind: 'scene', id: 'two', drawing: 'two.svg' };
    c.files['scenes/two/two.svg'] = c.files['scenes/one/one.svg'];
    exp.story = { start: 'one', scenes: { one: 'scenes/one/scene.json', two: 'scenes/two/scene.json' }, links: [{ id: 'one-two', from: 'one', on: 'next', to: 'two' }], ends: ['two'] };
    tags.leaves = true;
  }
  return { ...c, family: 'nested', tags };
}

function keyedContent(seed) {
  const c = keyedNested(seed);
  if (c.tags.driver !== 'res' || c.tags.holder === 'c') return null;
  const r = rng(seed * 69069 + 5); const p = (x) => r() < x; const pick = (a) => a[Math.floor(r() * a.length)];
  const d = c.files['blocks/d/component.json']; const tags = { ...c.tags };
  d.inputs.s = { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 1 };
  if (p(0.75)) { const gated = p(0.5); const o = pick(['n', 'm']); d.entry = [...(d.entry || []), { id: 'self', set: o, to: gated ? 's === 1 ? 0 : 1' : '1' }]; tags.self = gated ? 'gated' : 'always'; }
  const holder = c.tags.holder === 'two' ? 'two' : 'one'; const doc = c.files[`scenes/${holder}/scene.json`];
  const use = doc.uses.find(u => u.id === 'r'); use.with = { ...use.with, s: 'st' };
  doc.values = { ...doc.values, st: { type: 'number', initial: pick([0, 0, 1]), minimum: 0, maximum: 1 }, tick: { type: 'number', initial: 0, minimum: 0, maximum: 9 } };
  const exp = c.files['experience.json']; exp.inputs.t4 = { kind: 'trigger' }; exp.inputs.t5 = { kind: 'trigger' }; exp.inputs.t6 = { kind: 'trigger' };
  doc.on.t4 = [{ id: 'q', actions: [{ id: 'q1', set: 'tick', to: 'tick' }] }];
  doc.on.t5 = [{ id: 'w', actions: [{ id: 'w1', set: 'tick', to: 'tick + 1 > 9 ? 0 : tick + 1' }] }];
  doc.on.t6 = [{ id: 'f', actions: [{ id: 'f1', emit: 'later', as: 'event' }] }];
  doc.on.later = [{ id: 'l', actions: [{ id: 'l1', set: 'st', to: '1 - st' }] }];
  return { ...c, family: 'content', tags };
}

export const FAMILIES = { base: keyedBase, nested: keyedNested, content: keyedContent };
export const keyed = (seed, family) => FAMILIES[family](seed);

// Every list's rows are exactly its keys: null, or what differs.
export function rowsMatch(p) {
  for (const [addr, b] of Object.entries(p.state.blocks)) for (const u of p.def(addr)?.uses || []) {
    if (!u.items) continue; const e = b.uses?.find(x => x.id === u.id && x.keys); if (!e) return `${addr}.${u.id} no entry`;
    const pre = `${addr}/${u.id}[`;
    const have = Object.keys(p.state.blocks).filter(x => x.startsWith(pre) && !x.slice(pre.length).includes('/')).map(x => x.slice(pre.length, -1));
    if (have.length !== e.keys.length || have.some(k => !e.keys.includes(k))) return `${addr}.${u.id} keys ${JSON.stringify(e.keys)} rows ${JSON.stringify(have)}`;
  }
  return null;
}

// Plays a keyed list: a start under each knob value in VALS, then `walks` walks of `steps` random moves (presses of
// the triggers, knob moves, time). Returns { starts, problems }: problems lists each loop fault, throw and list whose
// rows are not its keys. A seed whose experience does not load gives null (the makers can write such files).
export function playKeyed(c, walks = 8, steps = 8) {
  let exp; try { exp = load(c.files); } catch { return null; }
  const fresh = () => new Player(structuredClone(exp));
  const problems = [];
  const starts = VALS.map(v => {
    const p = fresh(); if (v !== null) p.setInput('k', v);
    let s; try { s = p.start(); } catch (e) { problems.push(`start k=${v} threw ${e.message}`); return 'threw'; }
    if (!s.ok) { if (s.fault?.code === 'E-EVENT-LOOP') problems.push(`start k=${v} E-EVENT-LOOP`); return s.fault?.code; }
    const m = rowsMatch(p); if (m) problems.push(`start k=${v}: ${m}`);
    return 'ok';
  });
  const r = rng(c.seed * 7919 + 23); const pick = (a) => a[Math.floor(r() * a.length)];
  const extra = c.family === 'content';
  for (let w = 0; w < walks; w++) {
    const p = fresh();
    if (r() < 0.6) p.setInput('k', pick(VALS.slice(1)));
    let s; try { s = p.start(); } catch (e) { problems.push(`walk ${w} start threw ${e.message}`); continue; }
    if (!s.ok) continue;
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
      let res; try { res = p[t[0]](...t.slice(1)); } catch (e) { problems.push(`walk ${w} step ${i} ${t[0]} ${t[1]} threw ${e.message}`); break; }
      for (const f of (Array.isArray(res) ? res : [res])) if (f && f.ok === false && f.fault?.code === 'E-EVENT-LOOP') problems.push(`walk ${w} step ${i} ${t[0]} ${t[1]} E-EVENT-LOOP`);
      const m = rowsMatch(p); if (m) { problems.push(`walk ${w} step ${i}: ${m}`); break; }
    }
  }
  return { starts, problems };
}

// ---------- following lists ----------
const svg1 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-hsvg-version="2.0" data-hsvg-kind="screen"><title>T</title><rect id="go" data-hsvg-kind="part" x="0" y="0" width="40" height="40" fill="#336699"/><rect id="other" data-hsvg-kind="part" x="50" y="0" width="40" height="40" fill="#996633"/></svg>';
const kid = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" data-hsvg-version="2.0"><title>T</title><g id="${id}" data-hsvg-kind="component"><g id="${id}__dot" data-hsvg-kind="part"><rect width="5" height="5"/></g></g></svg>`;
const knobN = (max = 99) => ({ kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: max });
const setk = (id, w) => ({ id, call: 'player.setting', with: w });
export function expFiles(id, knobs, blocks, scenes) {
  const files = { 'experience.json': { format: 'hsvg/2.0', kind: 'experience', id, language: 'en', inputs: knobs,
    blocks: Object.fromEntries(Object.keys(blocks).map(b => [b, `blocks/${b}/component.json`])),
    story: { start: Object.keys(scenes)[0], scenes: Object.fromEntries(Object.keys(scenes).map(s => [s, `scenes/${s}/scene.json`])), ends: [Object.keys(scenes).at(-1)] } } };
  for (const [b, doc] of Object.entries(blocks)) { files[`blocks/${b}/component.json`] = { format: 'hsvg/2.0', kind: 'component', id: b, drawing: `${b}.svg`, ...doc }; files[`blocks/${b}/${b}.svg`] = kid(b); }
  for (const [s, doc] of Object.entries(scenes)) { files[`scenes/${s}/scene.json`] = { format: 'hsvg/2.0', kind: 'scene', id: s, drawing: `${s}.svg`, ...doc }; files[`scenes/${s}/${s}.svg`] = svg1; }
  return files;
}

export function followList(seed) {
  const r = xorshift((seed * 2654435761 + 12345) >>> 0 || 1);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const num = (i = 0, max = 99) => ({ type: 'number', initial: i, minimum: 0, maximum: max });
  const bool = (i) => ({ type: 'boolean', initial: i });
  const J = (a) => JSON.stringify(a).replace(/"/g, "'");
  const kind = pick(['loop', 'loop', 'legit', 'legit', 'rowdrv', 'mixed']);
  const loc = pick(['S', 'S', 'P1', 'PR']);
  let paths = ['own', 'self', 'relay1', 'relayrow', 'knob', 'direct'];
  if (kind !== 'loop') paths = paths.filter(p => p !== 'direct');
  if (loc !== 'S') paths = paths.filter(p => p !== 'direct' && (p !== 'knob' || (loc === 'P1' && kind !== 'rowdrv' && kind !== 'mixed')));
  if (kind === 'legit' && loc !== 'S') paths = paths.filter(p => p !== 'own');
  const path = pick(paths);
  const m = 1 + Math.floor(r() * 3);
  const N = 1 + Math.floor(r() * 9);
  let stable = r() < 0.5 ? ['a'] : (kind === 'rowdrv' || kind === 'mixed' ? ['a'] : []);
  if (kind === 'loop' && (path === 'knob' || path === 'direct')) stable = [];
  const showInit = kind !== 'loop';
  const entryN = r() < 0.3 ? 1 : 0;
  const c = { inputs: { go: { kind: 'trigger' }, me: { kind: 'knob', type: 'string', initial: 'a', maxLength: 1, enum: ['a', 'k'] } },
    values: { n: num(3) }, outputs: { n: { kind: 'result', type: 'number', minimum: 0, maximum: 99, value: 'n' }, hi: { kind: 'event' } },
    entry: [...(entryN ? [{ id: 'bump', set: 'n', to: 'n + 1' }] : [])], on: {}, machines: [{ id: 'mm', initial: 'a', states: { a: {} } }] };
  const flips = (n, pre = 'f') => Array.from({ length: n }, (_, i) => ({ id: `${pre}${i}`, emit: 'tog' }));
  const blocks = { c };
  const hon = {}; const huses = [{ id: 'l', use: 'c', key: 'item', items: `show ? ${J([...stable, 'k'])} : ${J(stable)}`, with: { me: 'item' } }];
  const hvalues = { show: bool(showInit) };
  const flipAct = [{ id: 't', set: 'show', to: '!show' }];
  let hinputs; const knobs = { k: knobN(1) };
  const mloop = m === 3 ? 4 : 2;
  const knobHolder = () => { if (loc === 'S') hon['changed:k'] = [{ id: 'ck', actions: flipAct }]; else { hinputs = { kk: { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 1 } }; hon['changed:kk'] = [{ id: 'ck', actions: flipAct }]; } };
  if (kind === 'loop') {
    if (path === 'direct') { huses[0].items = `show && k === 0 ? ${J([...stable, 'k'])} : ${J(stable)}`;
      c.entry.push(setk('drop', { k: '1' })); c.exit = [setk('back', { k: '0' })]; }
    else if (path === 'knob') { c.entry.push(setk('drop', { k: '1' })); c.exit = [setk('back', { k: '0' })]; }
    else { c.entry.push({ id: 'ent', emit: 'hi', as: 'event' }); c.on = {}; }
  }
  if (kind === 'rowdrv' || kind === 'mixed') c.on.go = [{ id: 'g', guard: "me === 'a'", actions: Array.from({ length: N }, (_, i) => ({ id: `h${i}`, emit: 'hi', as: 'event' })) }];
  const cnt = kind === 'loop' ? mloop : 1;
  const viaPath = (src) => {
    if (path === 'own') hon[src] = [{ id: 'o', actions: cnt === 1 ? flipAct : flips(cnt) }];
    if (path === 'own' && cnt > 1) hon.tog = [{ id: 'tg', actions: flipAct }];
    if (path === 'self') { hon[src] = [{ id: 's', actions: flips(cnt) }]; hon.tog = [{ id: 'tg', actions: flipAct }]; }
    if (path === 'relay1' || path === 'relayrow') {
      blocks.r = { inputs: { poke: { kind: 'trigger' } }, outputs: { pong: { kind: 'event' } }, on: { poke: [{ id: 'p', actions: Array.from({ length: cnt }, (_, i) => ({ id: `p${i}`, emit: 'pong', as: 'event' })) }] } };
      huses.push(path === 'relay1' ? { id: 'rl', use: 'r' } : { id: 'rl', use: 'r', key: 'item', items: "['x']" });
      hon[src] = [{ id: 'h', actions: [{ id: 'h1', emit: 'rl.poke', as: 'trigger' }] }]; hon['rl.pong'] = [{ id: 'g', actions: flipAct }];
    }
    if (path === 'knob') { hon[src] = [{ id: 'kw', actions: Array.from({ length: cnt }, (_, i) => setk(`kw${i}`, { k: '1 - k' })) }]; knobHolder(); }
  };
  if (kind === 'loop' && path === 'knob') knobHolder();
  else if (kind === 'loop' && path !== 'direct') viaPath('l.hi');
  else if (kind === 'rowdrv' || kind === 'mixed') viaPath('l.hi');
  const scene = { values: {}, uses: [], controls: { cycle: { kind: 'button', target: 'go', label: 'Cycle', event: 'cycle' }, read: { kind: 'button', target: 'other', label: 'Read', event: 'readit' } }, on: {} };
  if (kind === 'legit') {
    if (path === 'knob') { knobHolder(); scene.on.cycle = [{ id: 'cy', actions: Array.from({ length: N }, (_, i) => setk(`kw${i}`, { k: '1 - k' })) }]; }
    else if (loc === 'S') { viaPath('tick'); scene.on.cycle = [{ id: 'cy', actions: Array.from({ length: N }, (_, i) => ({ id: `e${i}`, emit: 'tick' })) }]; }
    else { viaPath('tick'); hinputs = { tick: { kind: 'trigger' } }; }
  }
  if (kind === 'rowdrv') scene.on.cycle = [{ id: 'cy', actions: [{ id: 'gg', emit: loc === 'S' ? 'l.go' : 'x', as: 'trigger' }] }];
  if (kind === 'mixed') hvalues.show = bool(true);
  let listAt;
  if (loc === 'S') { Object.assign(scene.values, hvalues); scene.uses.push(...huses); Object.assign(scene.on, hon); listAt = 'one';
    if (kind === 'mixed') scene.on.cycle = [{ id: 'cy', actions: [{ id: 'off', set: 'show', to: 'false' }, { id: 'gg', emit: 'l.go', as: 'trigger' }] }];
    scene.on.readit = [{ id: 'rd', actions: [{ id: 'rs', set: 'seen', to: 'uses.l.k.n' }] }]; scene.values.seen = num(0);
  } else {
    const p = { values: hvalues, uses: huses, on: hon, inputs: { ...(hinputs || {}), cmd: { kind: 'trigger' } } };
    if (kind === 'legit' && path !== 'knob') { p.on.cmd = [{ id: 'cm', actions: Array.from({ length: N }, (_, i) => ({ id: `t${i}`, emit: 'tick' })) }]; delete p.inputs.tick; }
    if (kind === 'rowdrv') p.on.cmd = [{ id: 'cm', actions: [{ id: 'gg', emit: 'l.go', as: 'trigger' }] }];
    if (kind === 'mixed') p.on.cmd = [{ id: 'cm', actions: [{ id: 'off', set: 'show', to: 'false' }, { id: 'gg', emit: 'l.go', as: 'trigger' }] }];
    blocks.p = p;
    if (loc === 'P1') { scene.uses.push({ id: 'pp', use: 'p', ...(hinputs?.kk ? { with: { kk: 'k' } } : {}) }); listAt = 'one/pp';
      if (kind !== 'legit' || path !== 'knob') scene.on.cycle = [{ id: 'cy', actions: [{ id: 'cc', emit: 'pp.cmd', as: 'trigger' }] }]; }
    else { blocks.w = { inputs: { cmd: { kind: 'trigger' } }, uses: [{ id: 'inner', use: 'p' }], on: { cmd: [{ id: 'wc', actions: [{ id: 'wc1', emit: 'inner.cmd', as: 'trigger' }] }] } };
      scene.uses.push({ id: 'o', use: 'w', key: 'item', items: "['a']" }); listAt = 'one/o[a]/inner';
      scene.on.cycle = [{ id: 'cy', actions: [{ id: 'cc', emit: 'o.cmd', as: 'trigger' }] }]; }
  }
  if (kind === 'loop' && loc === 'S') scene.on.cycle = [{ id: 'cy', actions: [{ id: 'on', set: 'show', to: 'true' }] }];
  if (kind === 'loop' && loc !== 'S') blocks.p.on.cmd = [{ id: 'cm', actions: [{ id: 'on', set: 'show', to: 'true' }] }];
  if (!scene.on.cycle) { scene.on.cycle = [{ id: 'cy', actions: [{ id: 'nop', set: 'zz', to: 'zz + 1' }] }]; scene.values.zz = num(0); }
  if (!scene.on.readit) { scene.on.readit = [{ id: 'rd', actions: [{ id: 'rs', set: 'zz2', to: 'zz2 + 1' }] }]; scene.values.zz2 = num(0); }
  return { seed, kind, loc, path, m: cnt, N, stable, files: expFiles('ff', knobs, blocks, { one: scene }), listAt };
}

// Whether K ends held, by 4.5 point 7: a loop always settles held; flips the scene drives never hold; flips a row
// drives hold K at its third return within the rows' following, and a key held stays held until it leaves again.
export function followExpect(c) {
  if (c.kind === 'loop') return { held: true };
  if (c.kind === 'legit') return { held: false, show: c.N % 2 === 0 };
  let show = c.kind !== 'mixed', left = false, ret = 0, held = false;
  for (let i = 0; i < c.N; i++) { show = !show; if (held) { if (!show) held = false; continue; } if (!show) left = true; else if (left) { if (ret >= 2) held = true; else ret++; } }
  return { held: held && show, show };
}

// Plays a following list: start, one press of Cycle. Returns null when it is as 4.5 says, otherwise what differs.
export function playFollow(c) {
  try {
    const p = new Player(structuredClone(load(c.files)), {});
    const s = p.start(); if (!s.ok) return `start ${s.fault?.code}`;
    const r = p.activate('one', 'cycle'); if (!r.ok) return `press ${r.fault?.code}`;
    const L = p.state.blocks[c.listAt]?.uses?.find(u => u.id === 'l');
    const held = (L?.held || []).includes('k'); const want = followExpect(c).held;
    if (held !== want) return `${c.kind} ${c.loc} ${c.path}: K ${held ? 'held' : 'not held'}, 4.5 says ${want ? 'held' : 'not held'}`;
    const m = rowsMatch(p); if (m) return m;
    return null;
  } catch (e) { return `threw ${e.message}`; }
}

// ---------- busy lists ----------
const BUSY = "at([[], ['a'], ['b'], ['a','b'], ['c'], ['a','c'], ['b','c'], ['a','b','c']], S, [])";
const givenKeys = (s) => KEYS.filter((_, i) => s & (1 << i));
export function busyList(seed) {
  const r = xorshift((seed + 1) * 2654435761 >>> 0 || 1);
  const n9 = (max = 99, init = 0) => ({ type: 'number', initial: init, minimum: 0, maximum: max });
  const blk = (id, doc) => ({ doc: { format: 'hsvg/2.0', kind: 'component', id, drawing: `${id}.svg`, ...doc }, words: {}, drawings: {} });
  const comp = r() < 0.35, s0 = Math.floor(r() * 8), n = 1 + Math.floor(r() * 12);
  const seq = Array.from({ length: n }, () => Math.floor(r() * 8));
  const sideEntry = r() < 0.5, sideExit = r() < 0.5;
  const row = blk('r', { values: { n: n9(9, 3) }, outputs: { n: { kind: 'result', type: 'number', value: 'n' }, hi: { kind: 'event' } },
    ...(sideEntry ? { entry: [{ id: 'ent', set: 'n', to: 'n + 1' }, { id: 'hi', emit: 'hi', as: 'event' }] } : {}),
    ...(sideExit ? { exit: [{ id: 'exi', call: 'player.setting', with: { ex: '1' } }] } : {}),
    machines: { m: { initial: 'a', states: { a: {} } } } });
  const listUse = (S) => ({ id: 'row', use: 'r', into: 'r', key: 'item', items: BUSY.replace('S', S) });
  const blocks = { r: row };
  if (comp) blocks.c = blk('c', { inputs: { kk: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 7 } }, uses: [listUse('kk')], machines: { q: { initial: 'x', states: { x: {} } } } });
  const on = { 'press:go': [{ id: 'g', actions: seq.map((_, i) => ({ id: `g${i}`, emit: `e${i}` })) }],
    'press:w': [{ id: 'w', actions: [{ id: 'w1', set: 'tick', to: 'tick + 1' }] }] };
  seq.forEach((v, i) => { on[`e${i}`] = [{ id: `h${i}`, actions: [{ id: `s${i}`, set: 's', to: String(v) }] }]; });
  for (const k of KEYS) on[`press:read${k}`] = [{ id: `rd${k}`, actions: [{ id: 'x', set: 'seen', to: comp ? `at(at(at(uses, 'c', uses), 'row', uses), '${k}', uses).n` : `uses.row.${k}.n` }] }];
  if (!comp) on['row.hi'] = [{ id: 'hh', actions: [{ id: 'hh1', set: 'his', to: 'his + 1' }] }];
  const ex = { doc: { format: 'hsvg/2.0', kind: 'experience', id: 't', language: 'en', story: { start: 'one', scenes: { one: 'one.json' } },
      inputs: { ex: { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 1 } } },
    words: { en: {} }, data: {}, blocks,
    scenes: { one: { doc: { format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'x.svg', values: { s: n9(7, s0), tick: n9(999), his: n9(999), seen: n9(99) },
      uses: [comp ? { id: 'c', use: 'c', into: 'r', with: { kk: 's' } } : listUse('s')], on }, words: {} } } };
  return { seed, ex, comp, s0, seq };
}

// Plays a busy list: start, the press, then a write and a read of each row. Every key's row must end exactly as the
// last item list gives, none held, each row started once for each time its key came in. Returns { problem, returns }.
export function playBusy(c) {
  try {
    const p = new Player(structuredClone(c.ex));
    const entered = {}; const run = p.runActions.bind(p);
    p.runActions = (addr, list, kind, ...rest) => { const m = /row\[(\w)\]$/.exec(addr); if (kind === 'entry' && m) entered[m[1]] = (entered[m[1]] || 0) + 1; return run(addr, list, kind, ...rest); };
    const st = p.start(); if (!st.ok) return { problem: `start ${st.fault?.code}` };
    for (const k in entered) delete entered[k];
    const g = p.send('one', 'press:go'); if (!g.ok) return { problem: `press ${g.fault?.code}` };
    let cur = c.s0, rows = new Set(givenKeys(c.s0)); const starts = {}; let returns = 0; const left = new Set();
    for (const v of c.seq) {
      if (v === cur) continue; cur = v; const G = givenKeys(v);
      for (const k of [...rows]) if (!G.includes(k)) { rows.delete(k); left.add(k); }
      for (const k of G) if (!rows.has(k)) { rows.add(k); starts[k] = (starts[k] || 0) + 1; if (left.has(k)) returns++; }
    }
    const want = givenKeys(cur);
    const L = (c.comp ? p.state.blocks['one/c'] : p.state.blocks.one).uses.find(u => u.id === 'row');
    if (JSON.stringify(L.keys) !== JSON.stringify(want) || L.held) return { problem: `keys ${JSON.stringify(L.keys)} held ${JSON.stringify(L.held || [])}, the list gives ${JSON.stringify(want)}`, returns };
    const sorted = (o) => JSON.stringify(Object.entries(o).sort());
    if (sorted(entered) !== sorted(starts)) return { problem: `rows started ${sorted(entered)}, expected ${sorted(starts)}`, returns };
    const w = p.send('one', 'press:w'); if (!w.ok) return { problem: `write ${w.fault?.code}`, returns };
    if (!c.comp) for (const k of want) { const rd = p.send('one', `press:read${k}`); if (!rd.ok) return { problem: `read ${k} ${rd.fault?.code}`, returns }; }
    return { problem: null, returns };
  } catch (e) { return { problem: `threw ${e.message}` }; }
}

// ---------- named shapes ----------
// Small lists, each built to one shape that a retest found: a key brought back by its own row through a knob, a
// component's input, a relay block, a list inside a row or a setting; and flips that a row, or the scene, sends.
// SHAPES[name]() gives { files, presses, list: [block, use id] }; playShape plays it and gives what each step returned,
// the list's keys and its held keys.
const shapeFiles = (knobs, blocks, scenes) => expFiles('x', knobs, blocks, scenes);
const num99 = { type: 'number', initial: 0, minimum: 0, maximum: 99 };
const flag = (i) => ({ type: 'boolean', initial: i });
const oneState = { machines: [{ id: 'm', initial: 'a', states: { a: {} } }] };
function following(v) {
  const c = { values: { e: num99 }, outputs: { hi: { kind: 'event' } }, entry: [{ id: 'born', set: 'e', to: 'e + 1' }, { id: 'ent', emit: 'hi', as: 'event' }], ...oneState };
  const ctl = { add: { kind: 'button', target: 'go', label: 'Add', event: 'add' } };
  const add = { add: [{ id: 'a', actions: [{ id: 'a1', set: 'show', to: 'true' }] }] };
  if (['knob-react', 'knob-direct', 'input-react'].includes(v)) {
    const ck = { ...c, outputs: {}, entry: [{ id: 'born', set: 'e', to: 'e + 1' }, setk('drop', { k: '1' })], exit: [setk('back', { k: '0' })] };
    const q = { inputs: { kk: knobN() }, outputs: { out: { kind: 'event' } }, on: { 'changed:kk': [{ id: 'q', actions: [{ id: 'q1', emit: 'out', as: 'event' }] }] } };
    const uses = [{ id: 'l', use: 'c', key: 'item', items: v === 'knob-direct' ? "show && k === 0 ? ['K'] : []" : "show && flag ? ['K'] : []" }];
    const on = { ...add };
    if (v === 'knob-react') on['changed:k'] = [{ id: 'ck', actions: [{ id: 'f', set: 'flag', to: 'k === 0' }] }];
    if (v === 'input-react') { uses.push({ id: 'qq', use: 'q', with: { kk: 'k' } }); on['qq.out'] = [{ id: 'o', actions: [{ id: 'f', set: 'flag', to: 'k === 0' }] }]; }
    return { files: shapeFiles({ k: knobN() }, { c: ck, q }, { one: { values: { show: flag(false), flag: flag(true) }, uses, controls: ctl, on } }), press: ['one', 'add'], list: ['one', 'l'] };
  }
  if (v === 'relay-row' || v === 'relay-one') {
    const r = { inputs: { poke: { kind: 'trigger' } }, outputs: { pong: { kind: 'event' } }, on: { poke: [{ id: 'p', actions: [{ id: 'p1', emit: 'pong', as: 'event' }, { id: 'p2', emit: 'pong', as: 'event' }] }] } };
    return { files: shapeFiles({ k: knobN() }, { c, r }, { one: { values: { show: flag(false) },
      uses: [{ id: 'l', use: 'c', key: 'item', items: "show ? ['K'] : []" }, v === 'relay-row' ? { id: 'm', use: 'r', key: 'item', items: "['x']" } : { id: 'm', use: 'r' }],
      controls: ctl, on: { ...add, 'l.hi': [{ id: 'h', actions: [{ id: 'h1', emit: 'm.poke', as: 'trigger' }] }], 'm.pong': [{ id: 'g', actions: [{ id: 'g1', set: 'show', to: '!show' }] }] } } }), press: ['one', 'add'], list: ['one', 'l'] };
  }
  const p = { values: { show: flag(true) }, uses: [{ id: 'l', use: 'c', key: 'item', items: "show ? ['K'] : []" }],
    on: { 'l.hi': [{ id: 'h', actions: [{ id: 'h1', emit: 'tog' }, { id: 'h2', emit: 'tog' }] }], tog: [{ id: 't', actions: [{ id: 't1', set: 'show', to: '!show' }] }] } };
  const w = { uses: [{ id: 'inner', use: 'p' }] };
  return { files: shapeFiles({ k: knobN() }, { c, p, w }, { one: { uses: [v === 'parent-row' ? { id: 'o', use: 'w', key: 'item', items: "['a']" } : { id: 'inner', use: 'p' }], controls: ctl, on: {} } }),
    press: null, list: [v === 'parent-row' ? 'one/o[a]/inner' : 'one/inner', 'l'] };
}
function settingRow(v0) {
  const v = v0 === 'start' ? 'knob' : v0;
  const files = shapeFiles({ kn: knobN(1) }, {
    c: { ...(v === 'event' ? { outputs: { ping: { kind: 'event' } }, entry: [{ id: 'p', emit: 'ping' }] } : { inputs: { x: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 1 } }, entry: [setk('w', { kn: '1 - x' })] }), ...oneState } },
    { one: { values: { show: flag(v0 === 'start') }, uses: [{ id: 'row', use: 'c', key: 'item', items: "show ? ['K'] : []", ...(v === 'event' ? {} : { with: { x: 'kn' } }) }],
      controls: { add: { kind: 'button', target: 'go', label: 'Add', event: 'add' } },
      on: { add: [{ id: 'a', actions: [{ id: 'a1', set: 'show', to: 'true' }] }],
        [v === 'event' ? 'row.ping' : 'changed:kn']: [{ id: 'h', actions: [{ id: 'h1', set: 'show', to: 'false' }, { id: 'h2', emit: 'again' }] }],
        again: [{ id: 'g', actions: [{ id: 'g1', set: 'show', to: 'true' }] }] } } });
  return { files, press: v0 === 'start' ? null : ['one', 'add'], list: ['one', 'row'] };
}
function rowFlips(v) {
  const n = { row6: 6, row4: 4, 'row6-read': 6, scene6: 6, mixed5: 5, 'mixed5-read': 5 }[v];
  const c = { inputs: { go: { kind: 'trigger' }, me: { kind: 'knob', type: 'string', initial: 'a', maxLength: 1, enum: ['a', 'k'] } }, values: { n: { ...num99, initial: 3 } },
    outputs: { n: { kind: 'result', type: 'number', minimum: 0, maximum: 99, value: 'n' }, flip: { kind: 'event' } },
    on: { go: [{ id: 'g', guard: "me === 'a'", actions: Array.from({ length: n }, (_, i) => ({ id: `f${i}`, emit: 'flip', as: 'event' })) }] }, ...oneState };
  const mixed = v.startsWith('mixed');
  const cyc = v === 'scene6' ? Array.from({ length: n }, (_, i) => ({ id: `e${i}`, emit: 'flip' })) : [...(mixed ? [{ id: 'off', set: 'show', to: 'false' }] : []), { id: 'gg', emit: 'l.go', as: 'trigger' }];
  const files = shapeFiles({ other: knobN() }, { c }, { one: { values: { show: flag(true), seen: num99 },
    uses: [{ id: 'l', use: 'c', key: 'item', items: "show ? ['a', 'k'] : ['a']", with: { me: 'item' } }],
    controls: { cycle: { kind: 'button', target: 'go', label: 'Cycle', event: 'cycle' }, read: { kind: 'button', target: 'other', label: 'Read', event: 'readit' } },
    on: { cycle: [{ id: 'c', actions: cyc }], ...(v === 'scene6' ? { flip: [{ id: 'f', actions: [{ id: 't', set: 'show', to: '!show' }] }] } : {}),
      'l.flip': [{ id: 'lf', actions: [{ id: 't2', set: 'show', to: '!show' }] }], readit: [{ id: 'r', actions: [{ id: 'rs', set: 'seen', to: 'uses.l.k.n' }] }] } } });
  return { files, presses: [['one', 'cycle'], ...(v.endsWith('-read') ? [['one', 'read']] : [])], list: ['one', 'l'] };
}
function rowButton(v) {
  const n = v === 'four' ? 4 : 6;
  const flips = Array.from({ length: n }, (_, i) => ({ id: `e${i}`, emit: 'flip' }));
  const nine = { type: 'number', initial: 0, minimum: 0, maximum: 9 };
  const files = shapeFiles({}, { c: { values: { n: nine }, outputs: { n: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'n' }, flip: { kind: 'event' } },
      entry: [{ id: 's', set: 'n', to: '3' }], inputs: { tick: { kind: 'trigger' } }, controls: { cyc: { kind: 'button', target: 'dot', label: 'Cycle', event: 'cyc' } },
      on: { cyc: [{ id: 'cy', actions: flips }], tick: [{ id: 'tk', actions: [{ id: 'tk1', emit: 'flip' }] }] }, ...oneState } },
    { one: { values: { show: flag(true), seen: nine }, uses: [{ id: 'row', use: 'c', key: 'item', items: "show ? ['k', 'j'] : ['j']" }],
      controls: { cycle: { kind: 'button', target: 'go', label: 'Cycle', event: 'cycle' }, read: { kind: 'button', target: 'other', label: 'Read', event: 'readit' },
        hide: { kind: 'button', target: 'other', label: 'Hide', event: 'hide' }, shw: { kind: 'button', target: 'other', label: 'Show', event: 'shw' } },
      on: { cycle: [{ id: 'c', actions: v === 'mixed' ? [...[0, 1, 2, 3, 4].map(i => ({ id: `t${i}`, emit: 'row.tick', as: 'trigger', itemKey: "'j'" })), { id: 'sf', emit: 'flip' }] : flips.map(f => ({ ...f, id: `s${f.id}` })) }],
        flip: [{ id: 'f', actions: [{ id: 't', set: 'show', to: '!show' }] }], 'row.flip': [{ id: 'rf', actions: [{ id: 'rt', set: 'show', to: '!show' }] }],
        readit: [{ id: 'r', actions: [{ id: 'rs', set: 'seen', to: 'uses.row.k.n' }] }],
        hide: [{ id: 'h', actions: [{ id: 'hs', set: 'show', to: 'false' }] }], shw: [{ id: 'sh', actions: [{ id: 'ss', set: 'show', to: 'true' }] }] } } });
  const press = v === 'scene' || v === 'mixed' ? ['one', 'cycle'] : ['one/row[j]', 'cyc'];
  return { files, presses: v === 'later' ? [press, ['one', 'shw'], ['one', 'hide'], ['one', 'shw'], ['one', 'read']] : [press, ['one', 'read']], list: ['one', 'row'] };
}
// A row sends an event up while its own reaction (or the press) takes away the row holding its list: the event has
// no block to go to, and nothing throws.
function goneHolder(v) {
  const c = { ...(v === 'start' ? { entry: [{ id: 'e1', emit: 'hi', as: 'event' }] } : {}), inputs: { go: { kind: 'trigger' } }, outputs: { hi: { kind: 'event' } }, values: { n: num99 },
    on: v === 'go' ? { go: [{ id: 'g', actions: [setk('w', { k: '1' }), { id: 'g1', emit: 'hi', as: 'event' }] }] }
      : { go: [{ id: 'g', actions: [{ id: 'g1', emit: 'hi', as: 'event' }] }], hi: [{ id: 'h', actions: v === 'ctl' ? [{ id: 'h1', set: 'n', to: 'n + 1' }] : [setk('w', { k: '1' })] }] } };
  const p = { inputs: { cmd: { kind: 'trigger' } }, values: { got: num99 }, uses: [{ id: 'l', use: 'c', key: 'item', items: "['x']" }],
    on: { cmd: [{ id: 'pc', actions: [{ id: 'pc1', emit: 'l.go', as: 'trigger' }] }], 'l.hi': [{ id: 'ph', actions: [{ id: 'ph1', set: 'got', to: 'got + 1' }] }] } };
  const w = { inputs: { cmd: { kind: 'trigger' } }, uses: [{ id: 'inner', use: 'p' }], on: { cmd: [{ id: 'wc', actions: [{ id: 'wc1', emit: 'inner.cmd', as: 'trigger' }] }] } };
  const files = shapeFiles({ k: knobN(1) }, { c, p, w }, { one: { uses: [{ id: 'o', use: 'w', key: 'item', items: "k === 0 ? ['a'] : []" }],
    controls: { cycle: { kind: 'button', target: 'go', label: 'Cycle', event: 'cycle' } }, on: { cycle: [{ id: 'cy', actions: [{ id: 'cc', emit: 'o.cmd', as: 'trigger' }] }] } } });
  return { files, presses: v === 'start' ? [] : [['one', 'cycle'], ['one', 'cycle']], list: ['one', 'o'] };
}
// The scene's own press hides the row and writes the value a plain use reads; the row's exit writes too. The use's
// changed input, and the flips it sets off, are the scene's change, not set off by the row: nothing is held.
function exitWrite(v) {
  const files = shapeFiles({}, {
    c: { values: { v: { type: 'number', initial: 0, minimum: 0, maximum: 1 } }, outputs: { v: { kind: 'result', type: 'number', minimum: 0, maximum: 1, value: 'v' } }, ...(v === 'exit' ? { exit: [{ id: 'x', set: 'v', to: '1' }] } : {}) },
    d: { inputs: { y: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } }, outputs: { poke: { kind: 'event' } }, on: { 'changed:y': [{ id: 'p', guard: 'y > 0', actions: [{ id: 'p1', emit: 'poke' }] }] } },
  }, { one: { values: { show: flag(true), n: { ...num99, maximum: 9 }, seen: { ...num99, maximum: 9 } },
    uses: [{ id: 'row', use: 'c', key: 'item', items: "show ? ['k'] : []" }, { id: 'q', use: 'd', with: { y: 'n' } }],
    controls: { cyc: { kind: 'button', target: 'go', label: 'Cycle', event: 'cyc' }, read: { kind: 'button', target: 'other', label: 'Read', event: 'read' } },
    on: { cyc: [{ id: 'c', actions: [{ id: 'c1', set: 'show', to: 'false' }, { id: 'c2', set: 'n', to: '5' }] }],
      'q.poke': [{ id: 'k', actions: [{ id: 'k1', set: 'show', to: '!show' }, { id: 'k2', set: 'n', to: 'n - 1' }] }],
      read: [{ id: 'r', actions: [{ id: 'r1', set: 'seen', to: 'uses.row.k.v + 1' }] }] } } });
  return { files, presses: [['one', 'cyc'], ['one', 'read']], list: ['one', 'row'] };
}
// A row K holds a block whose own list reads its machine's state: that list gets its row only once the machine has
// moved, after K's start, and what that row sets off still belongs to the following that started K.
function movedRow(v) {
  const z = { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 1 };
  const files = shapeFiles({ kn: knobN(1) }, {
    d: v === 'event' ? { outputs: { ping: { kind: 'event' } }, entry: [{ id: 'p', emit: 'ping' }] } : { inputs: { z }, entry: [setk('w1', { kn: '1 - z' })] },
    w: { ...(v === 'event' ? { outputs: { pong: { kind: 'event' } }, on: { 'in.ping': [{ id: 'f', actions: [{ id: 'f1', emit: 'pong' }] }] } } : { inputs: { y: z } }),
      ...(v === 'ctl' ? { values: { v: { type: 'number', initial: 0, minimum: 0, maximum: 1 } }, entry: [{ id: 'e', set: 'v', to: '1' }] } : {}),
      ...oneState, uses: [{ id: 'in', use: 'd', key: 'item', items: v === 'ctl' ? "v === 1 ? ['r'] : []" : "active('a') ? ['r'] : []", ...(v === 'event' ? {} : { with: { z: 'y' } }) }] },
    c: { ...(v === 'event' ? { outputs: { bye: { kind: 'event' } }, on: { 'w.pong': [{ id: 'g', actions: [{ id: 'g1', emit: 'bye' }] }] } } : { inputs: { x: z } }),
      uses: [{ id: 'w', use: 'w', ...(v === 'event' ? {} : { with: { y: 'x' } }) }] },
  }, { one: { values: { show: flag(false) }, uses: [{ id: 'row', use: 'c', key: 'item', items: "show ? ['K'] : []", ...(v === 'event' ? {} : { with: { x: 'kn' } }) }],
    controls: { add: { kind: 'button', target: 'go', label: 'Add', event: 'add' } },
    on: { add: [{ id: 'a', actions: [{ id: 'a1', set: 'show', to: 'true' }] }],
      [v === 'event' ? 'row.bye' : 'changed:kn']: [{ id: 'h', actions: [{ id: 'h1', set: 'show', to: 'false' }, { id: 'h2', emit: 'again' }] }],
      again: [{ id: 'g', actions: [{ id: 'g1', set: 'show', to: 'true' }] }] } } });
  return { files, press: ['one', 'add'], list: ['one', 'row'] };
}
// Two lists, each started by the same press in a following of its own. Row b holds a block whose own list waits on
// its machine's state, so b's list gets its row only from the moves after the press; that row sends cyc up, and the
// scene then flips list l1 six times. None of that is set off by l1's rows, so its key is never held. In "apart" the
// block in l1's row has a machine too: its move is made in l1's following, the other in l2's, each read in its own.
function movedApart(v) {
  const num = (max, i = 0) => ({ type: 'number', initial: i, minimum: 0, maximum: max });
  const files = shapeFiles({}, {
    p: { values: { v: num(1, 1) }, outputs: { v: { kind: 'result', type: 'number', minimum: 0, maximum: 1, value: 'v' } }, ...(v === 'apart' ? oneState : {}) },
    d: { outputs: { go: { kind: 'event' } }, entry: [{ id: 'e', emit: 'go' }] },
    w: { outputs: { cyc: { kind: 'event' } }, ...oneState, uses: [{ id: 'in', use: 'd', key: 'item', items: "active('a') ? ['r'] : []" }],
      on: { 'in.go': [{ id: 'f', actions: [{ id: 'f1', emit: 'cyc' }] }] } },
    c2: { outputs: { cyc: { kind: 'event' } }, uses: [{ id: 'w', use: 'w' }], on: { 'w.cyc': [{ id: 'g', actions: [{ id: 'g1', emit: 'cyc' }] }] } },
  }, { one: { values: { s1: flag(false), s2: flag(false), n: num(9), seen: num(9) },
    uses: [{ id: 'l1', use: 'p', key: 'item', items: "s1 ? ['a'] : []" }, { id: 'l2', use: 'c2', key: 'item', items: "s2 ? ['b'] : []" }],
    controls: { add: { kind: 'button', target: 'go', label: 'Add', event: 'add' }, read: { kind: 'button', target: 'other', label: 'Read', event: 'read' } },
    on: { add: [{ id: 'a', actions: [{ id: 'a1', set: 's1', to: 'true' }, { id: 'a2', set: 's2', to: 'true' }] }],
      'l2.cyc': [{ id: 'c', actions: [{ id: 'c1', set: 'n', to: '6' }, { id: 'c2', emit: 'tick' }] }],
      tick: [{ id: 't', guard: 'n > 0', actions: [{ id: 't1', set: 's1', to: '!s1' }, { id: 't2', set: 'n', to: 'n - 1' }, { id: 't3', emit: 'tick' }] }],
      read: [{ id: 'r', actions: [{ id: 'r1', set: 'seen', to: 'uses.l1.a.v' }] }] } } });
  return { files, presses: [['one', 'add'], ['one', 'read']], list: ['one', 'l1'], seen: ['one', 'seen'] };
}
// Row k starts inside a setting written partway through the scene's action list (knob), or after a value write ends
// the list (value). Its entry writes its own v, and its reaction to that sets the knob k2 the scene answers by taking
// k off and putting it back: a loop that k's rows set off, so k is held at its third return either way.
function settingMidway(v) {
  const flip = (id) => v === 'knob' ? setk(id, { kn: '1 - kn' }) : { id, set: 'show', to: '!show' };
  const files = shapeFiles({ kn: knobN(1), k2: knobN(1) }, {
    c: { values: { v: { type: 'number', initial: 0, minimum: 0, maximum: 1 } }, inputs: { z: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 1 } },
      entry: [{ id: 'e', set: 'v', to: '1' }], on: { 'changed:v': [{ id: 'p', actions: [setk('p1', { k2: '1 - z' })] }] } },
  }, { one: { values: { show: flag(false) },
    uses: [{ id: 'row', use: 'c', key: 'item', items: v === 'knob' ? "kn === 1 ? ['k'] : []" : "show ? ['k'] : []", with: { z: 'k2' } }],
    controls: { add: { kind: 'button', target: 'go', label: 'Add', event: 'add' } },
    on: { add: [{ id: 'a', actions: [flip('f1')] }], 'changed:k2': [{ id: 'k', actions: [flip('f2'), { id: 'ag', emit: 'again' }] }], again: [{ id: 'g', actions: [flip('f3')] }] } } });
  return { files, press: ['one', 'add'], list: ['one', 'row'] };
}
// A row's reaction takes away the row h1 that holds its list's holder; h1's exit brings h1 back (new), or not (gone).
// The event the row sends up afterwards was the old holder's: the new one never hears it (got stays 0).
function newHolder(v) {
  const files = shapeFiles({ kn: { ...knobN(1), initial: 1 } }, {
    r: { outputs: { ping: { kind: 'event' } }, controls: { tap: { kind: 'button', target: 'dot', label: 'Tap', event: 'tap' } },
      on: { tap: [{ id: 't', actions: [{ id: 't1', emit: 'ping' }] }], ping: [{ id: 'p', actions: [setk('p1', { kn: '0' })] }] } },
    m: { values: { got: { type: 'number', initial: 0, minimum: 0, maximum: 9 } }, uses: [{ id: 'll', use: 'r', key: 'item', items: "['k']" }],
      on: { 'll.ping': [{ id: 'g', actions: [{ id: 'g1', set: 'got', to: 'got + 1' }] }] } },
    h: { uses: [{ id: 'mid', use: 'm' }], ...(v === 'new' ? { exit: [setk('x1', { kn: '1' })] } : {}) },
  }, { one: { uses: [{ id: 'hh', use: 'h', key: 'item', items: "kn === 1 ? ['h1'] : []" }] } });
  return { files, presses: [['one/hh[h1]/mid/ll[k]', 'tap']], list: ['one', 'hh'], seen: ['one/hh[h1]/mid', 'got'] };
}
// A press resets the saved value best that the scene passes to c as x: x is read again (5.1.2), as after a write.
function resetSaved(v) {
  const files = shapeFiles({}, { c: { inputs: { x: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } } } },
    { one: { values: { best: { type: 'number', initial: 0, minimum: 0, maximum: 9, lifetime: 'saved' } }, uses: [{ id: 'c', use: 'c', with: { x: 'best' } }],
      controls: { set: { kind: 'button', target: 'go', label: 'Set', event: 'set' }, clear: { kind: 'button', target: 'other', label: 'Clear', event: 'clear' } },
      on: { set: [{ id: 's', actions: [{ id: 's1', set: 'best', to: '9' }] }],
        clear: [{ id: 'c', actions: v === 'call' ? [{ id: 'c1', call: 'player.resetSaved', with: {} }] : [{ id: 'c1', set: 'best', to: '0' }] }] } } });
  return { files, presses: [['one', 'set'], ['one', 'clear']], list: ['one', 'c'], seen: ['one/c', 'x', 'inputs'] };
}
// Two sibling lists that read each other's rows: l2 wants b while l1 has no row a, l1 wants a while l2 has row b.
// The readings that each one's rows set off are in its following, so b is held at its third return (4.5 point 7).
// one: l2 does not read l1, and both settle.
function siblings(v) {
  const has = (l, k) => `at(at(uses.${l}, '${k}', {}), 'e', -1) !== -1`;
  const num9 = { type: 'number', initial: 0, minimum: 0, maximum: 9 };
  const files = shapeFiles({}, { c: { values: { e: num9 }, outputs: { e: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'e' } },
    ...(v === 'entry' ? { entry: [{ id: 'e0', set: 'e', to: '1' }] } : {}) } },
  { one: { values: { on: flag(false) },
    uses: [{ id: 'l2', use: 'c', key: 'item', items: v === 'one' ? "on ? ['b'] : []" : `on ? (${has('l1', 'a')} ? [] : ['b']) : []` },
      { id: 'l1', use: 'c', key: 'item', items: `${has('l2', 'b')} ? ['a'] : []` }],
    controls: { on: { kind: 'button', target: 'go', label: 'On', event: 'on' } }, on: { on: [{ id: 'h', actions: [{ id: 'h1', set: 'on', to: 'true' }] }] } } });
  return { files, press: ['one', 'on'], list: ['one', 'l2'] };
}
// A list, or a use's with, that reads a list not read yet while their holder starts: the list has no rows, so the
// fallback applies (4.5 point 2). self: the list reads its own rows; later: a list declared after; with: a use declared
// before the list.
function unread(v) {
  const fb = (l) => `at(at(uses.${l}, 'k', {}), 'done', false)`;
  const row = { id: 'row', use: 'r', key: 'item', items: v === 'self' ? `${fb('row')} ? [] : ['k']` : "['k']" };
  const uses = { self: [row], later: [{ id: 'a', use: 'r', key: 'item', items: `${fb('b')} ? [] : ['z']` }, { id: 'b', use: 'r', key: 'item', items: "['k']" }],
    with: [{ id: 'q', use: 'd', with: { y: `${fb('row')} ? 1 : 0` } }, row] }[v];
  const files = shapeFiles({}, { r: { values: { done: flag(false) }, outputs: { done: { kind: 'result', type: 'boolean', value: 'done' } } },
    d: { inputs: { y: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } } } }, { one: { uses } });
  return { files, press: null, list: ['one', v === 'later' ? 'a' : 'row'] };
}
// Rows that start with their holder and read their own list's row b through the fallback: once the rows have
// started, their with is read again, so every row reads b's value (4.5 points 2, 3). seen: c's input.
function ownRows(v) {
  const num = (max, init = 0) => ({ type: 'number', initial: init, minimum: 0, maximum: max });
  const d = { inputs: { it: { kind: 'content', ...num(9) } }, values: { v: num(9, 3) }, outputs: { v: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'v' } } };
  const list = (s) => ({ id: 'l', use: 'd', key: 'item', items: `${s} === 2 ? ['b', 'c'] : []`, with: { it: "at(at(uses.l, 'b', {}), 'v', 0)" } });
  const blocks = { d };
  const scene = { values: { m: num(3, v === 'start' || v === 'comp' ? 2 : 0) }, uses: [], controls: { t: { kind: 'button', target: 'go', label: 'T', event: 't' } }, on: { t: [{ id: 'h', actions: [{ id: 'h1', set: 'm', to: '2' }] }] } };
  if (v === 'comp') { blocks.p = { inputs: { mm: { kind: 'content', ...num(3) } }, uses: [list('mm')] }; scene.uses.push({ id: 'pp', use: 'p', with: { mm: 'm' } }); }
  else scene.uses.push(list('m'));
  const at = v === 'comp' ? 'one/pp' : 'one';
  return { files: shapeFiles({}, blocks, { one: scene }), presses: [['one', 't']], list: [at, 'l'], seen: [`${at}/l[b]`, 'it', 'inputs'] };
}
// A reading that faults for another reason than a use or row not there yet (a division by zero while one row's entry
// has run and the next one's has not) stands: only a missing row waits (4.5 point 8). items: the fault is in a list
// read before its turn for its kept rows; read in its turn the next entry has run, so it reads well (4.5 point 2).
// stays: no next entry, so the list faults in its turn too. safe: never faults.
function otherFault(v) {
  const num = { type: 'number', initial: 0, minimum: 0, maximum: 99 };
  const files = shapeFiles({ kz: { ...knobN(1), initial: 1 } }, {
    c: { values: { e: num }, entry: [{ id: 'e0', set: 'e', to: '1' }] },
    ck: { entry: [setk('ek', { kz: '0' })] }, cj: { entry: [setk('ej', { kz: '1' })] },
    d: { inputs: { y: { kind: 'content', ...num } } },
  }, { one: { values: { show: flag(false) },
    uses: [{ id: 'rk', use: 'ck', key: 'item', items: "show ? ['k'] : []" }, ...(v === 'stays' ? [] : [{ id: 'rj', use: 'cj', key: 'item', items: "show ? ['j'] : []" }]),
      ...(v === 'items' || v === 'stays' ? [{ id: 'two', use: 'c', key: 'item', items: "10 / kz > 1 ? ['x'] : []" }] : [{ id: 'q', use: 'd', with: { y: v === 'safe' ? '10 / (kz + 1)' : '10 / kz' } }])],
    controls: { sh: { kind: 'button', target: 'go', label: 'Show', event: 'sh' } }, on: { sh: [{ id: 'h', actions: [{ id: 'h1', set: 'show', to: 'true' }] }] } } });
  return { files, press: ['one', 'sh'], list: ['one', 'rk'] };
}
// A row whose own reaction to a declared output event takes it off its list: it runs nothing more, but the event
// still goes on to the list's holder (4.5 point 5). other: the reaction writes another knob, so the row stays; machine:
// the reaction is a machine state's; back: the row's exit gives its key back, so the key has a new row, and the event
// still goes on once. seen: how many times the holder heard it.
function leavingOutput(v) {
  const react = [{ id: 't', actions: [setk('t1', v === 'other' ? { k2: '1' } : { kn: '0' })] }];
  const files = shapeFiles({ kn: { ...knobN(1), initial: 1 }, k2: knobN(1) }, {
    r: { values: { done: flag(false) }, outputs: { tap: { kind: 'event' }, done: { kind: 'result', type: 'boolean', value: 'done' } },
      ...(v === 'back' ? { exit: [setk('x1', { kn: '1' })] } : {}),
      controls: { tap: { kind: 'button', target: 'dot', label: 'Tap', event: 'tap' } },
      ...(v === 'machine' ? { machines: [{ id: 'm', initial: 'a', states: { a: { on: { tap: react } } } }] } : { on: { tap: react } }) },
  }, { one: { values: { got: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
    uses: [{ id: 'row', use: 'r', key: 'item', items: "kn === 1 ? ['k'] : []" }],
    on: { 'row.tap': [{ id: 'g', actions: [{ id: 'g1', set: 'got', to: 'got + 1' }] }] } } });
  return { files, presses: [['one/row[k]', 'tap']], list: ['one', 'row'], seen: ['one', 'got'] };
}
// A kept row's with reads its list before the list's turn in the round (4.5 point 2): a list that cannot be read then
// (a division by zero while an earlier list has not followed yet) waits for its turn. later: the list is declared
// before the one it reads, so it is read in its turn before that one follows, and the fault stands.
function earlyRead(v) {
  const c = { values: { v: { type: 'number', initial: 5, minimum: 0, maximum: 9 } }, outputs: { v: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'v' } } };
  const items = `${v === 'fresh' ? 'show ? (' : ''}10 / (show ? at(at(uses.row, 'k', {}), 'v', 0) : 1) > 0 ? ['a'] : []${v === 'fresh' ? ') : []' : ''}`;
  const row = { id: 'row', use: 'c', key: 'item', items: "show ? ['k'] : []" };
  const two = { id: 'two', use: 'c', key: 'item', items };
  const files = shapeFiles({}, { c }, { one: { values: { show: flag(false) }, uses: v === 'later' ? [two, row] : [row, two],
    controls: { sh: { kind: 'button', target: 'go', label: 'Show', event: 'sh' } }, on: { sh: [{ id: 'h', actions: [{ id: 'h1', set: 'show', to: 'true' }] }] } } });
  return { files, press: ['one', 'sh'], list: ['one', 'two'] };
}
// A parent's start reads its uses as a change settles (4.5 points 2, 8): a with or list that names a use declared
// later, or a key with no row yet, waits, and is read again once all have started. use: a use reads a later use;
// list: a list reads a later use; row: a use reads a later list's row with no fallback; missing: it names a key that
// list never gives, so the start faults; own: rows read their own list's rows with no fallback; lists: a list reads a
// later list's rows.
function startReads(v) {
  const num = { type: 'number', initial: 0, minimum: 0, maximum: 9 };
  const r = { values: { done: flag(false) }, outputs: { done: { kind: 'result', type: 'boolean', value: 'done' } } };
  const d = { inputs: { y: { kind: 'content', ...num } }, outputs: { o: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'clamp(y + 1, 0, 9)' } } };
  const rw = { values: { v: { ...num, initial: 1 }, e: { ...num } }, inputs: { y: { kind: 'content', ...num } }, outputs: { o: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'v' }, e: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'e' } } };
  const uses = {
    use: [{ id: 'q', use: 'd', with: { y: 'uses.p.o' } }, { id: 'p', use: 'd', with: { y: '2' } }],
    list: [{ id: 'l', use: 'r', key: 'item', items: "uses.q.o > 0 ? ['k'] : []" }, { id: 'q', use: 'd', with: { y: '1' } }],
    row: [{ id: 'q', use: 'd', with: { y: 'uses.l.k.done ? 1 : 2' } }, { id: 'l', use: 'r', key: 'item', items: "['k']" }],
    missing: [{ id: 'q', use: 'd', with: { y: 'uses.l.z.done ? 1 : 2' } }, { id: 'l', use: 'r', key: 'item', items: "['k']" }],
    own: [{ id: 'l', use: 'rw', key: 'item', items: "['k', 'j']", with: { y: 'uses.l.k.o' } }],
    lists: [{ id: 'l', use: 'rw', key: 'item', items: "at(at(uses.m, 'c', {}), 'e', 9) !== 9 ? ['a', 'c'] : ['a']" }, { id: 'm', use: 'rw', key: 'item', items: "['c']" }],
  }[v];
  const seen = { use: ['one/q', 'y', 'inputs'], row: ['one/q', 'y', 'inputs'], own: ['one/l[j]', 'y', 'inputs'] }[v];
  return { files: shapeFiles({}, { r, d, rw }, { one: { uses } }), list: ['one', v === 'use' || v === 'row' || v === 'missing' ? 'q' : 'l'], ...(seen ? { seen } : {}) };
}
// A ring of n lists that read each other's rows (4.5 point 7): list i wants its key while the next list's row is there,
// and the first while it is not, so the ring never settles until a key is held. Declared in reading order, each round
// carries the change one list on, so it takes several rounds per list; a long ring reaches the formula work cap before
// the settle limit (9.8). comp: two lists inside a component.
function ringLists(v) {
  const n = v === 'comp' ? 2 : +v;
  const has = (l, k) => `at(at(uses.${l}, '${k}', {}), 'e', -1) !== -1`;
  const num = { type: 'number', initial: 0, minimum: 0, maximum: 99 };
  const c = { values: { e: { ...num } }, outputs: { e: { kind: 'result', type: 'number', minimum: 0, maximum: 99, value: 'e' } } };
  const on = v === 'comp' ? 'go' : 'on';
  const ring = Array.from({ length: n }, (_, i) => ({ id: `l${i}`, use: 'c', key: 'item',
    items: i === 0 ? `${on} ? (${has(`l${1 % n}`, `k${1 % n}`)} ? [] : ['k0']) : []` : `${has(`l${(i + 1) % n}`, `k${(i + 1) % n}`)} ? ['k${i}'] : []` }));
  const blocks = { c };
  if (v === 'comp') blocks.w = { inputs: { go: { kind: 'content', type: 'boolean', initial: false } }, uses: ring };
  const files = shapeFiles({}, blocks, { one: { values: { on: flag(false) }, uses: v === 'comp' ? [{ id: 'ww', use: 'w', with: { go: 'on' } }] : ring,
    controls: { on: { kind: 'button', target: 'go', label: 'On', event: 'on' } }, on: { on: [{ id: 'h', actions: [{ id: 'h1', set: 'on', to: 'true' }] }] } } });
  return { files, press: ['one', 'on'], list: [v === 'comp' ? 'one/ww' : 'one', 'l0'] };
}
// Two lists that read each other, one press: a and c take turns, and c, the key that would come back a third time,
// is held. The lists sit in the scene, in a component the scene uses, or in a component inside a row: the component
// whose input the press changed follows its lists once in the first round, as the scene does.
function thirdReturn(v) {
  const has = (l, k) => `at(at(uses.${l}, '${k}', {}), 'e', -1) !== -1`;
  const c = { values: { e: num(0) }, outputs: { e: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'e' } } };
  const m = v === 'scene' ? 'm' : 'mm';
  const lists = [{ id: 'la', use: 'c', key: 'item', items: `${m} === 1 && ${has('lb', 'c')} ? ['a'] : []` },
    { id: 'lb', use: 'c', key: 'item', items: `${m} === 1 ? (${has('la', 'a')} ? [] : ['c']) : ['c']` }];
  const mm = { mm: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 1 } };
  const blocks = v === 'scene' ? { c } : { c, p: { inputs: mm, uses: lists }, w: { inputs: mm, uses: [{ id: 'pp', use: 'p', with: { mm: 'mm' } }] } };
  const uses = v === 'scene' ? lists : v === 'comp' ? [{ id: 'pp', use: 'p', with: { mm: 'm' } }] : [{ id: 'o', use: 'w', key: 'item', items: "['r']", with: { mm: 'm' } }];
  const files = shapeFiles({}, blocks, { one: { values: { m: num(0, 0, 1) }, uses,
    controls: { on: { kind: 'button', target: 'go', label: 'On', event: 'on' } }, on: { on: [{ id: 'h', actions: [{ id: 'h1', set: 'm', to: '1' }] }] } } });
  return { files, press: ['one', 'on'], list: [{ scene: 'one', comp: 'one/pp', row: 'one/o[r]/pp' }[v], 'lb'] };
}
// A use's with that reads a use declared after it (4.5 point 2): the rounds go on while an input changes, so after a
// press it is not one change behind. A with that waits at the start defers the rest of that use's start until it
// reads: an input with no initial needs none, and the entry sees the inputs the start gives. A with that reads its own
// use's output never settles: it waits at the start, and after a change it runs until a limit.
function laterWith(v) {
  const x = { kind: 'content', type: 'number', minimum: 0, maximum: 99, ...(['noinit', 'rownoinit', 'self'].includes(v) ? {} : { initial: 0 }) };
  const out = (f) => ({ kind: 'result', type: 'number', minimum: 0, maximum: 99, value: f });
  const c = { inputs: { x }, values: { seen: num99 }, outputs: { o: out('x'), s: out('seen') }, ...(v === 'entry' ? { entry: [{ id: 'e', set: 'seen', to: 'x' }] } : {}) };
  const start = ['noinit', 'rownoinit', 'entry'].includes(v) ? 7 : 0;
  const uses = {
    later: [{ id: 'p3', use: 'c', with: { x: 'base > 0 ? uses.p2.o : 0' } }, { id: 'p2', use: 'c', with: { x: 'base' } }],
    chain: [{ id: 'p4', use: 'c', with: { x: 'uses.p3.o + 1' } }, { id: 'p3', use: 'c', with: { x: 'uses.p2.o + 1' } }, { id: 'p2', use: 'c', with: { x: 'base' } }],
    noinit: [{ id: 'q', use: 'c', with: { x: 'uses.p2.o' } }, { id: 'p2', use: 'c', with: { x: 'base' } }],
    entry: [{ id: 'q', use: 'c', with: { x: 'uses.p2.o' } }, { id: 'p2', use: 'c', with: { x: 'base' } }],
    rownoinit: [{ id: 'q', use: 'c', key: 'item', items: "['r']", with: { x: 'uses.p2.o' } }, { id: 'p2', use: 'c', with: { x: 'base' } }],
    computed: [{ id: 'l1', use: 'c', key: 'item', items: "has ? ['a'] : []" }, { id: 'l2', use: 'c', key: 'item', items: "['z']" }],
    self: [{ id: 'q', use: 'c', key: 'item', items: "['k']", with: { x: 'uses.q.k.o' } }],
    toggle: [{ id: 'q', use: 'c', with: { x: 'base > 0 ? (uses.q.o === 0 ? 1 : 0) : 0' } }],
    climb: [{ id: 'q', use: 'c', with: { x: 'base > 0 ? uses.q.o + 1 : 0' } }],
  }[v];
  const files = shapeFiles({}, { c }, { one: { values: { base: num(start, 0, 99) }, ...(v === 'computed' ? { computed: { has: "at(at(uses.l2, 'z', {}), 'o', -1) !== -1" } } : {}), uses,
    controls: { go: { kind: 'button', target: 'go', label: 'Go', event: 'go' } }, on: { go: [{ id: 'h', actions: [{ id: 'h1', set: 'base', to: '3' }] }] } } });
  const seen = { later: ['one/p3', 'x', 'inputs'], chain: ['one/p4', 'x', 'inputs'], noinit: ['one/q', 'x', 'inputs'], entry: ['one/q', 'seen'], rownoinit: ['one/q[r]', 'x', 'inputs'] }[v];
  return { files, presses: ['computed', 'self'].includes(v) ? [] : [['one', 'go']], list: ['one', v === 'computed' ? 'l1' : 'q'], ...(seen ? { seen } : {}) };
}
// A list whose holder's input only passes through a value that breaks the list (a key given twice, a key that cannot
// name a row, items that are not a list) while part 1 settles: the input settles to a good value later in the same
// part 1, so the list's fault does not stand, in either order of the uses (4.5 point 1). before: the holder is
// declared before the use its with reads; after: after it. A press passes the same way again. stays: the press
// leaves the bad value in place, so the list's fault stands and the press rolls back.
function passThrough(v) {
  const [kind, order] = v.split('-');
  const bad = { dup: "'a'", shape: "'a/b'", type: "'t'" }[kind];
  const src = { inputs: { x: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } },
    outputs: { o: { kind: 'result', type: 'string', maxLength: 3, value: `x === 1 || x === 3 ? 'b' : ${bad}` } } };
  const leaf = { values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 } } };
  const items = kind === 'type' ? "ks === 't' ? 5 : ['a', ks]" : "['a', ks]";
  const hold = { inputs: { ks: { kind: 'content', type: 'string', maxLength: 3, initial: 'b' } }, uses: [{ id: 'l', use: 'leaf', key: 'item', items }] };
  const h = { id: 'h', use: 'hold', with: { ks: 'uses.s.o' } }, sr = { id: 's', use: 'src', with: { x: 'base' } };
  const files = shapeFiles({}, { src, leaf, hold }, { one: { values: { base: { type: 'number', initial: 1, minimum: 0, maximum: 9 } }, uses: order === 'after' ? [sr, h] : [h, sr],
    controls: { go: { kind: 'button', target: 'go', label: 'Go', event: 'go' } }, on: { go: [{ id: 'g', actions: [{ id: 'g1', set: 'base', to: order === 'stays' ? '2' : '3' }] }] } } });
  return { files, presses: [['one', 'go']], list: ['one/h', 'l'] };
}
const SHAPE_MAKERS = {
  ...Object.fromEntries(['knob-react', 'knob-direct', 'input-react', 'relay-row', 'relay-one', 'parent-row', 'parent-one'].map(v => [`following ${v}`, () => following(v)])),
  ...Object.fromEntries(['knob', 'event', 'start'].map(v => [`setting ${v}`, () => settingRow(v)])),
  ...Object.fromEntries(['row6', 'row4', 'row6-read', 'scene6', 'mixed5', 'mixed5-read'].map(v => [`flips ${v}`, () => rowFlips(v)])),
  ...Object.fromEntries(['row', 'four', 'scene', 'later', 'mixed'].map(v => [`button ${v}`, () => rowButton(v)])),
  ...Object.fromEntries(['knob', 'ctl', 'go', 'start'].map(v => [`gone ${v}`, () => goneHolder(v)])),
  ...Object.fromEntries(['exit', 'ctl'].map(v => [`exit-write ${v}`, () => exitWrite(v)])),
  ...Object.fromEntries(['knob', 'ctl', 'event'].map(v => [`moved ${v}`, () => movedRow(v)])),
  ...Object.fromEntries(['apart', 'one'].map(v => [`moved-apart ${v}`, () => movedApart(v)])),
  ...Object.fromEntries(['knob', 'value'].map(v => [`setting-midway ${v}`, () => settingMidway(v)])),
  ...Object.fromEntries(['new', 'gone'].map(v => [`holder ${v}`, () => newHolder(v)])),
  ...Object.fromEntries(['call', 'write'].map(v => [`reset ${v}`, () => resetSaved(v)])),
  ...Object.fromEntries(['plain', 'entry', 'one'].map(v => [`siblings ${v}`, () => siblings(v)])),
  ...Object.fromEntries(['self', 'later', 'with'].map(v => [`unread ${v}`, () => unread(v)])),
  ...Object.fromEntries(['start', 'comp', 'press'].map(v => [`own-rows ${v}`, () => ownRows(v)])),
  ...Object.fromEntries(['div', 'items', 'stays', 'safe'].map(v => [`other-fault ${v}`, () => otherFault(v)])),
  ...Object.fromEntries(['own', 'other', 'machine', 'back'].map(v => [`leaving-output ${v}`, () => leavingOutput(v)])),
  ...Object.fromEntries(['div', 'fresh', 'later'].map(v => [`early-read ${v}`, () => earlyRead(v)])),
  ...Object.fromEntries(['use', 'list', 'row', 'missing', 'own', 'lists'].map(v => [`start-reads ${v}`, () => startReads(v)])),
  ...Object.fromEntries(['comp', '2', '18', '40'].map(v => [`ring ${v}`, () => ringLists(v)])),
  ...Object.fromEntries(['scene', 'comp', 'row'].map(v => [`third-return ${v}`, () => thirdReturn(v)])),
  ...Object.fromEntries(['later', 'chain', 'noinit', 'entry', 'rownoinit', 'computed', 'self', 'toggle', 'climb'].map(v => [`later-with ${v}`, () => laterWith(v)])),
  ...Object.fromEntries(['dup-before', 'dup-after', 'dup-stays', 'shape-before', 'shape-after', 'type-before', 'type-after'].map(v => [`pass-through ${v}`, () => passThrough(v)])),
};
export const SHAPES = SHAPE_MAKERS;
export function playShape(s) {
  const p = new Player(structuredClone(load(s.files)), {});
  const results = []; const st = p.start(); results.push(st.ok ? 'ok' : st.fault?.code);
  for (const [b, ctl] of s.presses || (s.press ? [s.press] : [])) { const r = p.activate(b, ctl); results.push(r.ok ? 'ok' : r.fault?.code); }
  const L = p.state.blocks[s.list[0]]?.uses?.find(u => u.id === s.list[1]);
  const [sa, sn, sf = 'values'] = s.seen || [];
  return { results, keys: L?.keys ?? null, held: L?.held || [], rows: rowsMatch(p), ...(s.seen ? { seen: p.state.blocks[sa]?.[sf]?.[sn] } : {}) };
}
