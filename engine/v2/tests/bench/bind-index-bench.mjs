// Time per change with about 100 text bindings in one block: a write to one value (read by 10 of them) and the paint
// that follows, as the page does. The players keep binding results (runtime bound()); --all evaluates every binding
// every time (bindCache false), as before. --every writes the value every binding reads (the index's worst case).
// No browser. Run alone: node engine/v2/tests/bench/bind-index-bench.mjs [bindings] [changes] [--all] [--every]
// Prints the median of 5 runs, in microseconds per change.
import { Player } from '../../src/story.mjs';
import { Drawing } from '../../src/drawing.mjs';

const N = (initial = 0) => ({ type: 'number', initial, minimum: -1e9, maximum: 1e9 });
function scene(count) {
  const values = {}; for (let i = 0; i < 10; i++) values[`v${i}`] = N(i);
  const bindings = Array.from({ length: count }, (_, i) => ({ id: `b${i}`, target: `t${i}`, text: `{{ numberText(v${i % 10} * 2 + ${i}, 0) }} of {{ max(v0, v${i % 10}) }}` }));
  const parts = Array.from({ length: count }, (_, i) => `<text id="t${i}" data-hsvg-kind="part">-</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-hsvg-version="2.0" data-hsvg-kind="screen"><g id="w" data-hsvg-layer="content">${parts}</g></svg>`;
  return {
    doc: { format: 'hsvg/2.0', kind: 'experience', id: 't', language: 'en', story: { start: 'one', scenes: { one: 'one.json' } } },
    words: { en: {} }, data: {},
    scenes: { one: { doc: { format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg', values, bindings }, drawings: { main: { text: svg } }, words: {} } },
    blocks: {},
  };
}
export function perChange(count = 100, changes = 2000, all = false, name = 'v3') {
  const runs = [];
  for (let run = 0; run < 5; run++) {
    const p = new Player(scene(count));
    if (all) p.bindCache = false;
    if (!p.start().ok) throw new Error('the bench scene does not start');
    const d = new Drawing(p);
    d.mountScene('one');
    p.bindingPhase(() => d.paint());
    const change = (i) => { p.transaction('host', () => p.runActions('one', [{ set: name, to: String(i) }], 'bench')); p.bindingPhase(() => d.paint(p.takeDirty())); };
    for (let i = 0; i < 200; i++) change(i); // warm up
    const t0 = process.hrtime.bigint();
    for (let i = 0; i < changes; i++) change(1000 + i);
    runs.push(Number(process.hrtime.bigint() - t0) / 1000 / changes);
  }
  return runs.sort((a, b) => a - b)[2];
}
if (process.argv[1] && process.argv[1].endsWith('bind-index-bench.mjs')) {
  const nums = process.argv.slice(2).filter(a => !a.startsWith('--')).map(Number);
  const all = process.argv.includes('--all');
  const every = process.argv.includes('--every');
  const us = perChange(nums[0] || 100, nums[1] || 2000, all, every ? 'v0' : 'v3');
  console.log(`${nums[0] || 100} bindings, ${all ? 'every binding evaluated' : 'kept results'}, a change read by ${every ? 'all' : 'a tenth'} of them: ${us.toFixed(1)} µs per change`);
}
