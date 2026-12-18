// A machine's after timers are checked inside 1..3600000 ms in every state entered, also in the parent states
// entered on the way down to a deep target (5.14).
// No browser.
import { Player } from '../src/story.mjs';
import { eq, ok } from './helpers.mjs';

// One scene with machine m: idle, and a parent `busy` with an after timer of `wait` ms and a child `deep`.
// press:go goes from idle straight to the deep child, through busy.
const play = (wait) => {
  const scene = {
    values: { wait: { type: 'number', initial: wait, minimum: 0, maximum: 1e9 } },
    machines: {
      m: {
        initial: 'idle',
        states: {
          idle: { on: { 'press:go': [{ id: 'go-deep', target: 'deep' }] } },
          busy: { initial: 'deep', after: [{ id: 'back', delayMs: 'wait', target: 'idle' }], states: { deep: {} } },
        },
      },
    },
  };
  const p = new Player({
    doc: { format: 'hsvg/2.0', kind: 'experience', id: 'x', language: 'en', story: { start: 'a', scenes: { a: 'a.json' } } },
    words: { en: {} }, data: {}, blocks: {},
    scenes: { a: { doc: { format: 'hsvg/2.0', kind: 'scene', id: 'a', drawing: 'a.svg', ...scene }, words: {} } },
  });
  ok(p.start().ok);
  return p;
};
const code = (r) => (r.ok ? null : r.fault.code);
const where = (p) => p.state.blocks.a.machines.m.join('/');

export const tests = {
  'a parent entered on the way to a deep target checks its timer range'() {
    for (const wait of [0, 3600001]) {
      const p = play(wait);
      eq(code(p.send('a', 'press:go')), 'E-RANGE', `delayMs ${wait}`);
      eq(where(p), 'idle', 'the fault rolls the step back');
    }
  },
  'a parent entered on the way to a deep target still arms a timer in range'() {
    const p = play(100);
    eq(code(p.send('a', 'press:go')), null);
    eq(where(p), 'busy/deep');
    p.advance(99);
    eq(where(p), 'busy/deep');
    p.advance(1);
    eq(where(p), 'idle', 'the parent timer fires once at 100 ms');
  },
};
