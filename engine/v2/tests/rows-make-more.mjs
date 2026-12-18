// Two more makers of lists for the rows tests (4.5), each from a seed, seed for seed the same experience every time.
//   gone(seed)          a row c of list l sends an event up while its own reaction, or a machine move, or the press
//                       itself, writes knobs that remove the row, the block holding the list, an outer row, or none;
//                       the list sits in the scene, in a single use, or in single uses inside rows one or two lists
//                       deep. Playing it must never throw.
//   follow2(seed, more) a list l = show ? [...stable, 'k'] : [...stable] in the scene or in a block one or two rows
//                       deep, flipped by fifteen paths (its own reaction, relays, a row of another list, knobs, a
//                       machine, a value or an input that changes, a list inside a row); kind loop (row k drives its
//                       own flips: held), legit (the press alone: never held), rowdrv and mixed (row a sends N flips,
//                       counted as 4.5 point 7 says). more adds a path where each flip is a separate change read by a
//                       plain use, and rows whose exit writes their own value.
//   sib(seed)           a list l (keys a, b, c from a mask) of rows that show a result v, read by the block that holds
//                       it: a plain use fed a guarded read of a row, a sum over the rows, or 4.5 point 8's fallback,
//                       and sometimes a second list whose items read a row; rows may write v on entry or exit. The
//                       holder is the scene, a single use, or a single use inside a row; one press changes the mask
//                       once, several times in one list, or by a chain of events.
// playGone, playFollow2 and playSib give null, or what went wrong in a few words.
import { Player } from '../src/story.mjs';
import { load, expFiles } from './rows-make.mjs';

const knob = (max = 99) => ({ kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: max });
const setk = (id, w) => ({ id, call: 'player.setting', with: w });
const ev = (id, name, as) => ({ id, emit: name, ...(as ? { as } : {}) });
const pick = (r, a) => a[Math.floor(r() * a.length)];
function xorshift(x) { return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

// ---------- gone holders ----------
export function gone(seed) {
  const r = xorshift((seed * 2246822519 + 31) >>> 0 || 1);
  const loc = pick(r, ['S', 'P1', 'PR', 'PRR']);
  const how = pick(r, ['root', 'root', 'machine', 'none', 'go']);
  const what = pick(r, ['row', 'holder', 'outer', 'none', 'both']);
  const send = pick(r, ['trigger', 'entry']);
  const writes = { row: [{ a: '1' }], holder: [{ b: '1' }], outer: [{ o: '1' }], none: [{ z: '1' }], both: [{ a: '1' }, { o: '1' }] }[what];
  const act = [...writes.map((w, i) => setk(`w${i}`, w)), ...(r() < 0.5 ? [ev('w9', 'hi2', 'event')] : [])];
  const c = { inputs: { go: { kind: 'trigger' } }, outputs: { hi: { kind: 'event' }, hi2: { kind: 'event' } }, values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 99 } }, on: {}, entry: [] };
  if (send === 'entry') c.entry.push(ev('e1', 'hi', 'event')); else c.on.go = [{ id: 'g', actions: how === 'go' ? [...act, ev('g1', 'hi', 'event')] : [ev('g1', 'hi', 'event')] }];
  if (how === 'root') c.on.hi = [{ id: 'h', actions: act }];
  if (how === 'machine') c.machines = [{ id: 'mm', initial: 's', states: { s: { on: { hi: [{ id: 'mh', target: 's', actions: act }] } } } }];
  const lItems = send === 'entry' ? "show && a === 0 ? ['x'] : []" : "a === 0 ? ['x'] : []";
  const bit = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 1 };
  const hold = { values: { got: { type: 'number', initial: 0, minimum: 0, maximum: 99 }, show: { type: 'boolean', initial: false } }, inputs: { cmd: { kind: 'trigger' }, a: bit },
    uses: [{ id: 'l', use: 'c', key: 'item', items: lItems }],
    on: { cmd: [{ id: 'pc', actions: send === 'entry' ? [{ id: 'pc1', set: 'show', to: 'true' }] : [ev('pc1', 'l.go', 'trigger')] }],
      'l.hi': [{ id: 'ph', actions: [{ id: 'ph1', set: 'got', to: 'got + 1' }] }], 'l.hi2': [{ id: 'ph2', actions: [{ id: 'ph3', set: 'got', to: 'got + 1' }] }] } };
  const knobs = { a: knob(1), b: knob(1), o: knob(1), z: knob(1) };
  const blocks = { c };
  const scene = { values: {}, uses: [], controls: { cycle: { kind: 'button', target: 'go', label: 'Cycle', event: 'cycle' } }, on: {} };
  let listAt;
  const relay = (uses, to) => ({ inputs: { cmd: { kind: 'trigger' }, a: bit, b: bit }, uses, on: { cmd: [{ id: 'wc', actions: [ev('wc1', to, 'trigger')] }] } });
  if (loc === 'S') {
    Object.assign(scene.values, hold.values); scene.uses.push(...hold.uses); scene.on = { ...hold.on, cycle: hold.on.cmd }; delete scene.on.cmd;
    listAt = 'one';
  } else {
    blocks.p = hold;
    if (loc === 'P1') { scene.uses.push({ id: 'pp', use: 'p', with: { a: 'a' } }); scene.on.cycle = [{ id: 'cy', actions: [ev('cc', 'pp.cmd', 'trigger')] }]; listAt = 'one/pp'; }
    else {
      blocks.w = relay([{ id: 'inner', use: 'p', with: { a: 'a' } }], 'inner.cmd');
      if (loc === 'PR') { scene.uses.push({ id: 'o', use: 'w', key: 'item', items: "o === 0 && b === 0 ? ['r'] : []", with: { a: 'a', b: 'b' } }); listAt = 'one/o[r]/inner'; }
      else {
        blocks.w3 = relay([{ id: 'o2', use: 'w', key: 'item', items: "b === 0 ? ['q'] : []", with: { a: 'a', b: 'b' } }], 'o2.cmd');
        blocks.w2 = relay([{ id: 'mid', use: 'w3', with: { a: 'a', b: 'b' } }], 'mid.cmd');
        scene.uses.push({ id: 'o', use: 'w2', key: 'item', items: "o === 0 ? ['r'] : []", with: { a: 'a', b: 'b' } }); listAt = 'one/o[r]/mid/o2[q]/inner';
      }
      scene.on.cycle = [{ id: 'cy', actions: [ev('cc', 'o.cmd', 'trigger')] }];
    }
  }
  return { seed, loc, how, what, send, files: expFiles('gone', knobs, blocks, { one: scene }), listAt };
}
export function playGone(c) {
  try {
    const p = new Player(structuredClone(load(c.files)), {});
    const s = p.start();
    if (!s.ok) return `start ${s.fault?.code}`;
    p.activate('one', 'cycle');
    return null;
  } catch (e) { return `threw ${String(e?.message ?? e).slice(0, 80)}`; }
}

// ---------- followings, second set ----------
export function follow2(seed, more = false) {
  const r = xorshift((seed * 2654435761 + 977) >>> 0 || 1);
  const num = (i = 0, max = 99) => ({ type: 'number', initial: i, minimum: 0, maximum: max });
  const bool = (i) => ({ type: 'boolean', initial: i });
  const lit = (a) => JSON.stringify(a).replace(/"/g, "'");
  const kind = pick(r, ['loop', 'loop', 'legit', 'legit', 'rowdrv', 'mixed']);
  const loc = pick(r, ['S', 'S', 'P1', 'PR', 'PR', 'PRR']);
  let paths = ['own', 'self', 'relay1', 'relayrow', 'relay2', 'relayrowin', 'crosslist', 'knob', 'knobchain', 'nested', 'direct',
    'machine', 'valchanged', 'inputreact', 'rowinput'];
  if (more) paths.push('inputwalk', 'inputwalk', 'inputwalk');
  if (kind !== 'legit') paths = paths.filter(p => p !== 'inputwalk');
  if (kind !== 'loop') paths = paths.filter(p => p !== 'direct' && p !== 'nested');
  if (kind === 'rowdrv' || kind === 'mixed') paths = paths.filter(p => p !== 'crosslist');
  if (loc !== 'S') paths = paths.filter(p => p !== 'direct' && p !== 'knobchain' && (p !== 'knob' || loc === 'P1'));
  if (kind === 'legit' && loc !== 'S') paths = paths.filter(p => p !== 'own');
  const path = pick(r, paths);
  const m = 1 + Math.floor(r() * 3);
  const N = 1 + Math.floor(r() * 9);
  let stable = r() < 0.5 ? ['a'] : (kind === 'rowdrv' || kind === 'mixed' ? ['a'] : []);
  if (kind === 'loop' && (path === 'knob' || path === 'direct' || path === 'knobchain')) stable = [];
  const entryN = r() < 0.3 ? 1 : 0;
  const knobs = { k: knob(1), j: knob(1) };
  const c = { inputs: { go: { kind: 'trigger' }, me: { kind: 'knob', type: 'string', initial: 'a', maxLength: 1, enum: ['a', 'k'] } },
    values: { n: num(3) }, outputs: { n: { kind: 'result', type: 'number', minimum: 0, maximum: 99, value: 'n' }, hi: { kind: 'event' } },
    entry: [...(entryN ? [{ id: 'bump', set: 'n', to: 'n + 1' }] : [])], on: {}, machines: [{ id: 'mm', initial: 'a', states: { a: {} } }] };
  const blocks = { c };
  const hon = {}; const huses = [{ id: 'l', use: 'c', key: 'item', items: `show ? ${lit([...stable, 'k'])} : ${lit(stable)}`, with: { me: 'item' } }];
  const hvalues = { show: bool(kind !== 'loop') };
  const flipAct = [{ id: 't', set: 'show', to: '!show' }];
  const hinputs = {}; const hmach = [];
  const cnt = kind === 'loop' ? (m === 3 ? 4 : 2) : 1;
  const tog = (src, id) => { hon[src] = [{ id, actions: Array.from({ length: cnt }, (_, i) => ev(`f${i}`, 'tog')) }]; hon.tog = [{ id: 'tg', actions: flipAct }]; };
  const flipsOn = (src) => { if (cnt === 1) hon[src] = [{ id: 'o', actions: flipAct }]; else tog(src, 'o'); };
  const relay = { inputs: { poke: { kind: 'trigger' } }, outputs: { pong: { kind: 'event' } }, on: { poke: [{ id: 'p', actions: Array.from({ length: cnt }, (_, i) => ev(`p${i}`, 'pong', 'event')) }] } };
  const wrapRelay = (inner) => ({ inputs: { poke: { kind: 'trigger' } }, outputs: { pong: { kind: 'event' } }, uses: [inner],
    on: { poke: [{ id: 'p', actions: [ev('p1', 'in.poke', 'trigger')] }], 'in.pong': [{ id: 'q', actions: [ev('q1', 'pong', 'event')] }] } });
  const bit = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 1 };
  const knobIn = () => { if (loc === 'S') return 'changed:k'; hinputs.kk = bit; return 'changed:kk'; };
  const via = (src) => {
    if (path === 'own') flipsOn(src);
    else if (path === 'self') tog(src, 's');
    else if (path.startsWith('relay')) {
      blocks.r = relay;
      if (path === 'relay1') huses.push({ id: 'rl', use: 'r' });
      if (path === 'relayrow') huses.push({ id: 'rl', use: 'r', key: 'item', items: "['x']" });
      if (path === 'relay2') { blocks.r2 = wrapRelay({ id: 'in', use: 'r' }); huses.push({ id: 'rl', use: 'r2' }); }
      if (path === 'relayrowin') { blocks.r3 = wrapRelay({ id: 'in', use: 'r', key: 'item', items: "['x']" }); huses.push({ id: 'rl', use: 'r3' }); }
      hon[src] = [{ id: 'h', actions: [ev('h1', 'rl.poke', 'trigger')] }]; hon['rl.pong'] = [{ id: 'g', actions: flipAct }];
    } else if (path === 'crosslist') {
      blocks.d = { outputs: { hb: { kind: 'event' } }, entry: [ev('e1', 'hb', 'event')] };
      huses.push({ id: 'b', use: 'd', key: 'item', items: "showB ? ['y'] : []" }); hvalues.showB = bool(false);
      hon[src] = [{ id: 'x', actions: [ev('x0', 'boff'), ev('x1', 'bon')] }];
      hon.boff = [{ id: 'bf', actions: [{ id: 'bf1', set: 'showB', to: 'false' }] }]; hon.bon = [{ id: 'bn', actions: [{ id: 'bn1', set: 'showB', to: 'true' }] }];
      flipsOn('b.hb');
    } else if (path === 'machine') {
      hon[src] = [{ id: 'mz', actions: Array.from({ length: cnt }, (_, i) => ev(`z${i}`, 'mz')) }];
      hmach.push({ id: 'fm', initial: 'idle', states: { idle: { on: { mz: [{ id: 'go1', target: 'f' }] } }, f: { entry: flipAct, on: { mz: [{ id: 'go2', target: 'f' }] } } } });
    } else if (path === 'valchanged' || path === 'inputreact' || path === 'rowinput') {
      hvalues.v = num(0, 1);
      hon[src] = [{ id: 'vv', actions: Array.from({ length: cnt }, (_, i) => ev(`v${i}`, 'vb')) }];
      hon.vb = [{ id: 'vw', actions: [{ id: 'vw1', set: 'v', to: '1 - v' }] }];
      if (path === 'valchanged') hon['changed:v'] = [{ id: 'cv', actions: flipAct }];
      if (path === 'inputreact') { blocks.qd = { inputs: { kk: bit }, outputs: { out: { kind: 'event' } }, on: { 'changed:kk': [{ id: 'q', actions: [ev('q1', 'out', 'event')] }] } };
        huses.push({ id: 'q', use: 'qd', with: { kk: 'v' } }); hon['q.out'] = [{ id: 'qo', actions: flipAct }]; }
      if (path === 'rowinput') { blocks.rd = { inputs: { me2: bit }, outputs: { hb: { kind: 'event' } }, on: { 'changed:me2': [{ id: 'q', actions: [ev('q1', 'hb', 'event')] }] } };
        huses.push({ id: 'b', use: 'rd', key: 'item', items: "['y']", with: { me2: 'v' } }); hon['b.hb'] = [{ id: 'bo', actions: flipAct }]; }
    } else if (path === 'knob') { hon[src] = [{ id: 'kw', actions: Array.from({ length: cnt }, (_, i) => setk(`kw${i}`, { k: loc === 'S' ? '1 - k' : '1 - kk' })) }]; hon[knobIn()] = [{ id: 'ck', actions: flipAct }]; }
    else if (path === 'knobchain') { hon[src] = [{ id: 'kw', actions: Array.from({ length: cnt }, (_, i) => setk(`kw${i}`, { k: '1 - k' })) }];
      hon['changed:k'] = [{ id: 'ck', actions: [setk('jw', { j: '1 - j' })] }]; hon['changed:j'] = [{ id: 'cj', actions: flipAct }]; }
  };
  const dropBack = () => { c.entry.push(setk('drop', { k: '1' })); c.exit = [setk('back', { k: '0' })]; };
  if (kind === 'loop') {
    if (path === 'direct') { huses[0].items = `show && k === 0 ? ${lit([...stable, 'k'])} : ${lit(stable)}`; dropBack(); }
    else if (path === 'knob') { dropBack(); hon[knobIn()] = [{ id: 'ck', actions: flipAct }]; }
    else if (path === 'knobchain') { dropBack(); hon['changed:k'] = [{ id: 'ck', actions: [setk('jw', { j: '1 - j' })] }]; hon['changed:j'] = [{ id: 'cj', actions: flipAct }]; }
    else if (path === 'nested') {
      blocks.e = { outputs: { eh: { kind: 'event' } }, entry: [ev('e1', 'eh', 'event')] };
      blocks.f = { inputs: { me: { kind: 'knob', type: 'string', initial: 'a', maxLength: 1, enum: ['a', 'k'] } }, outputs: { fe: { kind: 'event' } }, uses: [{ id: 'nn', use: 'e', key: 'item', items: "me === 'k' ? ['z'] : []" }],
        on: { 'nn.eh': [{ id: 'ne', actions: [ev('n1', 'fe', 'event')] }] } };
      c.uses = [{ id: 'cc', use: 'f', with: { me: 'me' } }]; c.on['cc.fe'] = [{ id: 'ce', actions: [ev('c1', 'hi', 'event')] }];
      const pth = pick(r, ['own', 'self']); flipsOn('l.hi'); if (pth === 'self') tog('l.hi', 's');
    } else { c.entry.push(ev('ent', 'hi', 'event')); via('l.hi'); }
  }
  if (kind === 'rowdrv' || kind === 'mixed') { c.on.go = [{ id: 'g', guard: "me === 'a'", actions: Array.from({ length: N }, (_, i) => ev(`h${i}`, 'hi', 'event')) }]; via('l.hi'); }
  let pressInH;
  if (kind === 'loop') pressInH = [{ id: 'on', set: 'show', to: 'true' }];
  if (kind === 'rowdrv') pressInH = [ev('gg', 'l.go', 'trigger')];
  if (kind === 'mixed') pressInH = [{ id: 'off', set: 'show', to: 'false' }, ev('gg', 'l.go', 'trigger')];
  if (kind === 'legit') {
    if (path === 'knob' || path === 'knobchain') { via('tick-unused'); delete hon['tick-unused']; pressInH = Array.from({ length: N }, (_, i) => setk(`kw${i}`, { k: '1 - k' })); }
    else if (path === 'crosslist') {
      blocks.d = { outputs: { hb: { kind: 'event' } }, entry: [ev('e1', 'hb', 'event')] };
      huses.push({ id: 'b', use: 'd', key: 'item', items: `showB ? ${lit(Array.from({ length: N }, (_, i) => `y${i}`))} : []` }); hvalues.showB = bool(false);
      flipsOn('b.hb'); pressInH = [{ id: 'bs', set: 'showB', to: 'true' }];
    } else if (path === 'inputwalk') {
      hvalues.cnt = num(N);
      blocks.qw = { inputs: { kk: knob() }, outputs: { out: { kind: 'event' } }, on: { 'changed:kk': [{ id: 'q', guard: 'kk > 0', actions: [ev('q1', 'out', 'event')] }] } };
      huses.push({ id: 'q', use: 'qw', with: { kk: 'cnt' } });
      const step = [...flipAct, { id: 'dn', set: 'cnt', to: 'cnt - 1' }];
      hon['q.out'] = [{ id: 'qo', actions: step }]; pressInH = step.map(a => ({ ...a, id: a.id + 'p' }));
    } else { via('tick'); pressInH = Array.from({ length: N }, (_, i) => ev(`e${i}`, 'tick')); }
  }
  const exitw = more && r() < 0.5;
  if (exitw) c.exit = [...(c.exit || []), { id: 'xw', set: 'n', to: 'n + 1' }];
  const scene = { values: { zz: num(0) }, uses: [], controls: { cycle: { kind: 'button', target: 'go', label: 'Cycle', event: 'cycle' } }, on: {} };
  let listAt;
  if (loc === 'S') {
    Object.assign(scene.values, hvalues); scene.uses.push(...huses); Object.assign(scene.on, hon); listAt = 'one'; if (hmach.length) scene.machines = hmach;
    scene.on.cycle = [{ id: 'cy', actions: pressInH }];
  } else {
    const p = { values: hvalues, uses: huses, on: { ...hon }, inputs: { ...hinputs, cmd: { kind: 'trigger' } }, ...(hmach.length ? { machines: hmach } : {}) };
    if (!(kind === 'legit' && path === 'knob')) p.on.cmd = [{ id: 'cm', actions: pressInH }];
    blocks.p = p;
    if (loc === 'P1') {
      scene.uses.push({ id: 'pp', use: 'p', ...(hinputs.kk ? { with: { kk: 'k' } } : {}) }); listAt = 'one/pp';
      scene.on.cycle = kind === 'legit' && path === 'knob' ? [{ id: 'cy', actions: pressInH }] : [{ id: 'cy', actions: [ev('cc', 'pp.cmd', 'trigger')] }];
    } else {
      blocks.w = { inputs: { cmd: { kind: 'trigger' } }, uses: [{ id: 'inner', use: 'p' }], on: { cmd: [{ id: 'wc', actions: [ev('wc1', 'inner.cmd', 'trigger')] }] } };
      if (loc === 'PR') { scene.uses.push({ id: 'o', use: 'w', key: 'item', items: "['a']" }); listAt = 'one/o[a]/inner'; }
      else {
        blocks.w3 = { inputs: { cmd: { kind: 'trigger' } }, uses: [{ id: 'o2', use: 'w', key: 'item', items: "['b']" }], on: { cmd: [{ id: 'wc', actions: [ev('wc1', 'o2.cmd', 'trigger')] }] } };
        blocks.w2 = { inputs: { cmd: { kind: 'trigger' } }, uses: [{ id: 'mid', use: 'w3' }], on: { cmd: [{ id: 'wc', actions: [ev('wc1', 'mid.cmd', 'trigger')] }] } };
        scene.uses.push({ id: 'o', use: 'w2', key: 'item', items: "['a']" }); listAt = 'one/o[a]/mid/o2[b]/inner';
      }
      scene.on.cycle = [{ id: 'cy', actions: [ev('cc', 'o.cmd', 'trigger')] }];
    }
  }
  return { seed, kind, loc, path, m: cnt, N, stable, files: expFiles('ff2', knobs, blocks, { one: scene }), listAt, exitw };
}
// Whether k ends held, by the counting rule of 4.5 point 7, and (legit) how show ends.
export function follow2Expect(c) {
  if (c.kind === 'loop') return { held: true };
  if (c.kind === 'legit') return { held: false, show: c.N % 2 === 0 };
  let show = c.kind !== 'mixed', left = false, ret = 0, held = false;
  for (let i = 0; i < c.N; i++) { show = !show; if (held) { if (!show) held = false; continue; } if (!show) left = true; else if (left) { if (ret >= 2) held = true; else ret++; } }
  return { held: held && show, show };
}
// Every key of every list has a row, a held key has none, every row has its key, and each row entered once per exit.
function invariants(p, ent) {
  const bad = [];
  const B = p.state.blocks;
  for (const [a, b] of Object.entries(B)) for (const u of b.uses || []) if (u.keys) {
    for (const k of u.keys) if (!B[`${a}/${u.id}[${k}]`]) bad.push(`key without row ${a}/${u.id}[${k}]`);
    for (const k of u.held || []) if (B[`${a}/${u.id}[${k}]`]) bad.push(`held key has row ${a}/${u.id}[${k}]`);
  }
  for (const a of Object.keys(B)) { const m = /^(.*)\/([^/[]+)\[([^\]]*)\]$/.exec(a); if (!m) continue; const pu = B[m[1]]?.uses?.find(u => u.id === m[2] && u.keys); if (!pu || !pu.keys.includes(m[3])) bad.push(`row without key ${a}`); }
  for (const [a, n] of Object.entries(ent)) if (/\[/.test(a) && n !== (B[a] ? 1 : 0)) bad.push(`entries less exits ${n} at ${a}`);
  return bad;
}
export function playFollow2(c) {
  try {
    const p = new Player(structuredClone(load(c.files)), {});
    const ent = {}; const run = p.runActions.bind(p);
    p.runActions = (addr, list, kind, ...rest) => { if (kind === 'entry') ent[addr] = (ent[addr] || 0) + 1; if (kind === 'exit') ent[addr] = (ent[addr] || 0) - 1; return run(addr, list, kind, ...rest); };
    const s = p.start();
    if (!s.ok) return `start ${s.fault?.code}`;
    const r1 = p.activate('one', 'cycle');
    if (!r1.ok) return `press ${r1.fault?.code}`;
    const bad = invariants(p, ent);
    if (bad.length) return bad[0];
    const L = p.state.blocks[c.listAt]?.uses?.find(u => u.id === 'l');
    const held = (L?.held || []).includes('k');
    const all = Object.entries(p.state.blocks).flatMap(([a, b]) => (b.uses || []).filter(u => u.held?.length).map(u => `${a}#${u.id}`));
    const e = follow2Expect(c);
    if (c.kind === 'loop') return held ? null : all.length ? 'another key held' : 'nothing held';
    if (all.some(h => !h.endsWith('#l'))) return 'another list holds a key';
    if (c.kind === 'legit' && p.state.blocks[c.listAt]?.values?.show !== e.show) return 'show ends wrong';
    if (held !== e.held) return held ? 'held, should not be' : 'not held, should be';
    return null;
  } catch (e) { return `threw ${String(e?.message ?? e).slice(0, 80)}`; }
}

// ---------- reads of a list's rows ----------
const KEYS = ['a', 'b', 'c'];
const LIST = (S) => `at([[], ['a'], ['b'], ['a','b'], ['c'], ['a','c'], ['b','c'], ['a','b','c']], ${S}, [])`;
const HAS = (k, S) => `at([${Array.from({ length: 8 }, (_, m) => String(!!(m & (1 << KEYS.indexOf(k))))).join(', ')}], ${S}, false)`;
const num = (max = 9, init = 0) => ({ type: 'number', initial: init, minimum: 0, maximum: max });
export function sib(seed) {
  const r = xorshift((seed * 2246822519 + 77) >>> 0 || 1);
  const loc = pick(r, ['S', 'S', 'P1', 'PR']);
  const read = pick(r, ['guard', 'guard', 'sum', 'at', 'none']);
  const l2 = r() < 0.35;
  const rowWrite = pick(r, ['none', 'none', 'entry', 'exit', 'both']);
  const press = pick(r, ['one', 'many', 'events']);
  const m0 = Math.floor(r() * 8);
  const seq = Array.from({ length: press === 'one' ? 1 : 2 + Math.floor(r() * 4) }, () => Math.floor(r() * 8));
  const k1 = pick(r, KEYS);
  const S = loc === 'S' ? 'm' : 'mm';
  const d = { inputs: { it: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } }, values: { v: num(9, 1 + Math.floor(r() * 8)) },
    outputs: { v: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'v' } },
    ...(rowWrite === 'entry' || rowWrite === 'both' ? { entry: [{ id: 'en', set: 'v', to: 'min(9, v + 1)' }] } : {}),
    ...(rowWrite === 'exit' || rowWrite === 'both' ? { exit: [{ id: 'ex', set: 'v', to: '0' }] } : {}) };
  const e = { inputs: { x: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 30 } } };
  const blocks = { d, e };
  const x = read === 'guard' ? `${HAS(k1, S)} ? uses.l.${k1}.v : 0`
    : read === 'sum' ? KEYS.map(k => `(${HAS(k, S)} ? uses.l.${k}.v : 0)`).join(' + ')
    : read === 'at' ? `at(at(uses.l, '${k1}', {}), 'v', 0)` : '0';
  const huses = [{ id: 'l', use: 'd', key: 'item', items: LIST(S), with: { it: 'index' } }, ...(read !== 'none' ? [{ id: 's', use: 'e', with: { x } }] : [])];
  if (l2) huses.push({ id: 'l2', use: 'e', key: 'item', items: `${HAS(k1, S)} && uses.l.${k1}.v > 3 ? ['x'] : []` });
  const acts = press === 'events' ? seq.map((_, i) => ({ id: `t${i}`, emit: `t${i}` })) : seq.map((v, i) => ({ id: `w${i}`, set: 'm', to: String(v) }));
  const scene = { values: { m: num(7, m0) }, uses: [], controls: { cycle: { kind: 'button', target: 'go', label: 'Cycle', event: 'cycle' } }, on: { cycle: [{ id: 'cy', actions: acts }] } };
  if (press === 'events') seq.forEach((v, i) => { scene.on[`t${i}`] = [{ id: `h${i}`, actions: [{ id: `h${i}a`, set: 'm', to: String(v) }] }]; });
  if (loc === 'S') scene.uses.push(...huses);
  else {
    const mm = { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 7 };
    blocks.p = { inputs: { mm }, uses: huses };
    if (loc === 'P1') scene.uses.push({ id: 'pp', use: 'p', with: { mm: 'm' } });
    else { blocks.w = { inputs: { mm }, uses: [{ id: 'inner', use: 'p', with: { mm: 'mm' } }] }; scene.uses.push({ id: 'o', use: 'w', key: 'item', items: "['r']", with: { mm: 'm' } }); }
  }
  return { seed, loc, read, l2, rowWrite, press, files: expFiles('sib', {}, blocks, { one: scene }) };
}
// After the press every use's inputs are what its with gives on the final state, and every list's keys what it gives.
function settled(p) {
  for (const [a, b] of Object.entries(p.state.blocks)) {
    if (b.kind !== 'component' || !b.parent) continue;
    const m = /\/([^/[]+)(\[([^\]]*)\])?$/.exec(a); const u = (p.def(b.parent).uses || []).find(x => x.id === m[1]);
    const row = u.items ? p.listRows(b.parent, u).find(x => x.key === m[3]) : undefined;
    for (const [k, v] of Object.entries(p.useInputs(b.parent, u, row))) if (k in (p.def(a).inputs || {}) && JSON.stringify(v) !== JSON.stringify(b.inputs[k])) return `stale input ${a}.${k}`;
  }
  for (const [a, b] of Object.entries(p.state.blocks)) for (const e of b.uses || []) if (e.keys) {
    const want = p.listRows(a, (p.def(a).uses || []).find(x => x.id === e.id)).map(x => x.key).filter(k => !(e.held || []).includes(k));
    if (JSON.stringify(want) !== JSON.stringify(e.keys)) return `stale keys ${a}#${e.id}`;
  }
  return null;
}
export function playSib(c) {
  try {
    const p = new Player(structuredClone(load(c.files)), {});
    const s = p.start();
    if (!s.ok) return `start ${s.fault?.code}`;
    const r1 = p.activate('one', 'cycle');
    if (!r1.ok) return `press ${r1.fault?.code} ${String(r1.fault?.message).slice(0, 60)}`;
    return invariants(p, {})[0] || settled(p);
  } catch (e) { return `threw ${String(e?.message ?? e).slice(0, 80)}`; }
}
