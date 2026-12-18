// Bindings keep their results (runtime bound()): a binding is evaluated again only when a name it read changed, as a
// computed is (5.2). The tests compare every paint with a paint that evaluates every binding (bindCache false), count
// the evaluations a change makes, and cover the reads that cannot be known ahead (a branch, words, computeds, the
// clock, uses' outputs), which must never give a stale result.
import { Player } from '../src/story.mjs';
import { Drawing } from '../src/drawing.mjs';
import { eq, ok } from './helpers.mjs';

const N = (initial = 0) => ({ type: 'number', initial, minimum: -1e6, maximum: 1e6 });
const parts = (n) => Array.from({ length: n }, (_, i) => `<text id="t${i}" data-hsvg-kind="part">-</text>`).join('');
const svg = (n) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-hsvg-version="2.0" data-hsvg-kind="screen"><g id="world" data-hsvg-layer="content">${parts(n)}<g id="sign" data-hsvg-kind="part"><rect width="5" height="5"/></g><g id="face" data-hsvg-kind="part"><g data-hsvg-variant="a"><path d="M0 0h2"/></g><g data-hsvg-variant="b" display="none"><circle r="1"/></g></g><rect id="wheel" data-hsvg-kind="part" data-hsvg-pivot="5 5" data-hsvg-motion="rotate *" width="10" height="10"/><g id="kid-slot" data-hsvg-kind="part" data-hsvg-slot="kid" transform="translate(50 50)"/></g></svg>`;
const KID_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" data-hsvg-version="2.0" width="10" height="10"><g id="kid" data-hsvg-kind="component"><text id="kid__label" data-hsvg-kind="part">x</text></g></svg>';

// The tricky reads, one binding each (targets t0..): a branch, words that read a name, a computed of a computed, a
// role-prefixed content read, many names in one call, a machine state, the clock, a use's result output, the language.
const TRICKY = [
  "{{ flag ? a : b }}",
  '{{ words.hi }}',
  '{{ twice }}',
  '{{ max(a, b, c, a + b, c - a) }}',
  "{{ active('on') ? 'on' : 'off' }}",
  '{{ floor(elapsed / 1000) }}',
  '{{ uses.kid.doubled }}',
  "{{ language }}",
  "{{ sum([a, b, c], item * 2) }}",
  "{{ name }}",
];
export function scene(extra = 0) {
  const bindings = TRICKY.map((text, i) => ({ id: `b${i}`, target: `t${i}`, text }));
  for (let i = 0; i < extra; i++) bindings.push({ id: `x${i}`, target: `t${TRICKY.length + i}`, text: `{{ v${i % 10} * 2 + ${i} }}` });
  bindings.push({ id: 'vis', target: 'sign', visible: 'flag' }, { id: 'look', target: 'face', variant: "c > 0 ? 'b' : 'a'" }, { id: 'turn', target: 'wheel', rotate: 'a * 10' });
  const values = { a: N(1), b: N(2), c: N(0), flag: { type: 'boolean', initial: true }, name: { type: 'string', maxLength: 20, initial: 'Ada' } };
  for (let i = 0; i < 10; i++) values[`v${i}`] = N(i);
  return {
    doc: { format: 'hsvg/2.0', kind: 'experience', id: 't', language: 'en', story: { start: 'one', scenes: { one: 'one.json' } } },
    words: { en: { hi: 'Hello {{ name }}' }, fr: { hi: 'Bonjour {{ name }}' } }, data: {},
    scenes: { one: { doc: { format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg', values,
      computed: { total: 'a + b', twice: 'total * 2' },
      machines: { m: { initial: 'off', states: { off: { on: { flip: [{ target: 'on' }] } }, on: { on: { flip: [{ target: 'off' }] } } } } },
      uses: [{ id: 'kid', use: 'kid', into: 'kid', with: { n: 'a' } }],
      bindings,
      on: { go: [{ id: 'g', actions: [{ id: 'x', set: 'a', to: 'a + 1' }] }] },
    }, drawings: { main: { text: svg(TRICKY.length + extra) } }, words: {} } },
    blocks: { kid: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'kid', drawing: 'kid.svg', inputs: { n: { kind: 'knob', type: 'number', initial: 0, minimum: -1e6, maximum: 1e6 } },
      outputs: { doubled: { kind: 'result', value: 'n * 2' } }, bindings: [{ id: 'kl', target: 'label', text: '{{ n }}' }] }, drawings: { main: { text: KID_SVG } }, words: {} } },
  };
}
// Two players side by side: one keeps binding results, one evaluates every binding every time.
function pair(extra = 0) {
  const make = (cache) => {
    const p = new Player(scene(extra));
    if (!cache) p.bindCache = false;
    ok(p.start().ok);
    const d = new Drawing(p);
    d.mountScene('one');
    p.bindingPhase(() => d.paint());
    return { p, d, paint: () => p.bindingPhase(() => d.paint(p.takeDirty())) };
  };
  return [make(true), make(false)];
}
const lit = (v) => (typeof v === 'string' ? `'${v}'` : String(v));
const set = (p, n, v) => ok(p.transaction('host', () => p.runActions('one', [{ set: n, to: lit(v) }], 'test')).ok);
const texts = (d) => Object.fromEntries([...d.frames.one.byLocal].filter(([k]) => /^t\d+$/.test(k)).map(([k, n]) => [k, n.children[0]?.text]));
// Counts the formula and template evaluations fn makes.
function evaluations(p, fn) {
  let n = 0; const ev = p.eval; const tp = p.template;
  p.eval = function (...a) { n++; return ev.apply(this, a); }; p.template = function (...a) { n++; return tp.apply(this, a); };
  try { fn(); } finally { p.eval = ev; p.template = tp; }
  return n;
}
// The same steps on both players; after each, the drawings must be the same.
function same(steps, extra = 0) {
  const [kept, full] = pair(extra);
  eq(kept.d.serialize(), full.d.serialize(), 'the first paint');
  steps.forEach((step, i) => {
    for (const x of [kept, full]) { step(x.p); x.paint(); }
    eq(kept.d.serialize(), full.d.serialize(), `after step ${i + 1}`);
  });
  return kept;
}

export const tests = {
  'bind index: every paint is the paint that evaluates every binding, over writes, events, words, language, machine and clock'() {
    const kept = same([
      (p) => set(p, 'b', 5), // only read through the branch's other side: no change shows
      (p) => set(p, 'flag', false), // the branch now reads b
      (p) => set(p, 'b', 7),
      (p) => set(p, 'name', 'Bo'), // read through words.hi
      (p) => set(p, 'a', 3), // read through twice, total, the use's knob and its output
      (p) => p.send('one', 'go'),
      (p) => p.send('one', 'flip'), // active('on')
      (p) => ok(p.setLanguage('fr').ok),
      (p) => p.advance(2500), // elapsed
      (p) => set(p, 'c', 4),
      (p) => set(p, 'flag', true),
    ]);
    eq(texts(kept.d).t0, '4', 'the branch reads a again');
    eq(texts(kept.d).t1, 'Bonjour Bo');
    eq(texts(kept.d).t2, '22');
    eq(texts(kept.d).t5, '2');
    eq(texts(kept.d).t6, '8');
  },
  'bind index: a change evaluates again only the bindings that read it'() {
    const [kept] = pair(100);
    const { p } = kept;
    const all = evaluations(p, () => { p.bindCache = false; set(p, 'v3', 30); kept.paint(); p.bindCache = undefined; });
    set(p, 'v3', 31); kept.paint(); // keeps the results again
    const one = evaluations(p, () => { set(p, 'v3', 32); kept.paint(); });
    ok(all > 2 * 110, `without the index every binding is evaluated twice (${all})`);
    // v3 is read by 10 of the 100 extra bindings, each evaluated in the compute phase and once more by the paint
    // (the paint takes the compute phase's result); the clock and uses' bindings every time.
    ok(one <= 2 * (10 + 4), `with the index only the readers of v3 and the always-evaluated ones (${one})`);
    eq(texts(kept.d).t13, String(32 * 2 + 3));
  },
  'bind index: a binding that reads the clock or a use\'s output is evaluated every time'() {
    const [kept] = pair();
    const { p } = kept;
    const seen = [];
    const tp = p.template;
    p.template = function (a, t, ...r) { seen.push(t); return tp.call(this, a, t, ...r); };
    try { p.advance(10); kept.paint(); p.bindingPhase(() => kept.d.paint('all')); } finally { p.template = tp; }
    ok(seen.includes(TRICKY[5]), 'elapsed');
    ok(seen.includes(TRICKY[6]), 'uses');
    ok(!seen.includes(TRICKY[3]), 'a binding that read nothing that changed is not evaluated again');
  },
  'bind index: a change that is rolled back leaves no stale result'() {
    const [kept, full] = pair();
    const r = kept.p.transaction('host', () => kept.p.runActions('one', [{ set: 'name', to: "'Zed'" }, { set: 'nothing', to: '1' }], 'test'));
    eq(r.ok, false, 'the second action faults, so the first is rolled back');
    for (const x of [kept, full]) x.paint();
    eq(texts(kept.d).t9, 'Ada');
    set(kept.p, 'name', 'Zed'); kept.paint();
    eq(texts(kept.d).t9, 'Zed');
    // A direct change of state (a test, a host restoring state) is seen too.
    kept.p.state.blocks.one.values.name = 'Ida';
    kept.p.bindingPhase(() => kept.d.paint('all'));
    eq(texts(kept.d).t9, 'Ida');
  },
  'bind index: a binding fault is still found in the compute phase, and the change rolls back'() {
    const [kept] = pair();
    const { p } = kept;
    const doc = p.def('one');
    doc.bindings.push({ id: 'bad', target: 't0', visible: "a > 100 ? missing : true" });
    set(p, 'a', 2);
    const r = p.transaction('control', () => p.runActions('one', [{ set: 'a', to: '200' }], 'test'));
    eq(r.ok, false);
    eq(p.read('one', 'a'), 2, 'the change rolled back');
  },
};
