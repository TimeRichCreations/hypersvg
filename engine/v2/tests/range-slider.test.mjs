// The two-handle range slider of a form (A6.1): its pure helpers (steps, keys, no crossing, the handle a pointer
// takes), the schema of a range item and the checker's E-WIDGET-RANGE. The page parts are in
// tests/browser/range-slider-browser.mjs.
import { checkExperience } from '../check/index.mjs';
import { schemas, eq, ok, mapSource, addonCode } from './helpers.mjs';
import { files } from './browser/range-fixture/files.mjs';
const W = await addonCode('../web/widgets-web.mjs', import.meta.url) ?? {};

const PRICE = { type: 'number', minimum: 0, maximum: 2000, step: 50 };
const run = (f) => checkExperience(mapSource(f), schemas(), {});
const codes = (f, code) => run(f).diags.filter(d => d.code === code);
const items = (f) => f['shell/frame.json'].addons.widgets.filter.form;

export const tests = {
  'range: values sit on the step lattice inside the bounds'() {
    eq(W.rangeSnap(PRICE, 512), 500);
    eq(W.rangeSnap(PRICE, 530), 550);
    eq(W.rangeSnap(PRICE, -80), 0);
    eq(W.rangeSnap(PRICE, 9000), 2000);
    eq(W.rangeStep({ type: 'number', minimum: 0, maximum: 10 }), 0.1, 'no step: a hundredth of the range');
    eq(W.rangeSnap({ type: 'number', minimum: 0, maximum: 1, step: 0.1 }, 0.30000000000000004), 0.3);
  },
  'range: the handles never cross'() {
    eq(W.rangeClamp(PRICE, 'low', 1800, 500, 1500), 1500, 'low stops at high');
    eq(W.rangeClamp(PRICE, 'high', 200, 500, 1500), 500, 'high stops at low');
    eq(W.rangeClamp(PRICE, 'low', 300, 500, 1500), 300);
    eq(W.rangeClamp(PRICE, 'high', 1700, 500, 1500), 1700);
  },
  'range: keys step, page, and go to each handle\'s own ends'() {
    const k = (which, key, rtl) => W.rangeKey(PRICE, which, key, 500, 1500, rtl);
    eq([k('low', 'ArrowRight'), k('low', 'ArrowUp'), k('low', 'ArrowLeft'), k('low', 'ArrowDown')], [550, 550, 450, 450]);
    eq([k('low', 'PageUp'), k('high', 'PageDown')], [700, 1300], 'a tenth of the range in whole steps');
    eq([k('low', 'Home'), k('low', 'End'), k('high', 'Home'), k('high', 'End')], [0, 1500, 500, 2000]);
    eq(k('low', 'Tab'), null, 'other keys are not taken');
    eq(W.rangeKey(PRICE, 'low', 'ArrowUp', 1500, 1500), 1500, 'a step toward the other handle stops there');
  },
  'range: in a right-to-left page Right and Left follow the screen; Up and Down keep their meaning'() {
    const k = (key) => W.rangeKey(PRICE, 'high', key, 500, 1500, true);
    eq([k('ArrowRight'), k('ArrowLeft'), k('ArrowUp'), k('ArrowDown')], [1450, 1550, 1550, 1450]);
  },
  'range: a pointer takes the nearer handle; a tie waits for the first move'() {
    eq(W.rangePick(600, 500, 1500), 'low');
    eq(W.rangePick(1400, 500, 1500), 'high');
    eq(W.rangePick(1000, 500, 1500), null);
    eq(W.rangePick(800, 800, 800), null);
  },
  'range: a press takes the handle nearest it, whichever knob lies on top; a tie waits for the direction of the first move'() {
    // Close handles (900 and 950) whose knobs overlap: a press on the low knob's centre takes the low handle.
    eq(W.rangePress(900, 900, 950, 30), { which: 'low', grab: 0 });
    eq(W.rangePress(910, 900, 950, 30), { which: 'low', grab: 10 }, 'grabbed where pressed: no jump');
    eq(W.rangePress(945, 900, 950, 30), { which: 'high', grab: -5 });
    eq(W.rangePress(925, 900, 950, 30), { which: null, grab: 0 }, 'the middle between them: the first move decides');
    eq(W.rangePress(1200, 900, 950, 30), { which: 'high', grab: 0 }, 'on the bare track the nearer handle comes to the press');
    // Both on one place: a press on the knob waits; one beside it takes that side.
    eq(W.rangePress(805, 800, 800, 30), { which: null, grab: 0 });
    eq([W.rangePress(700, 800, 800, 30).which, W.rangePress(900, 800, 800, 30).which], ['low', 'high']);
    eq(W.rangeFirstMove(805, 790, 800, 800, 30), { which: 'low', grab: 5 }, 'a first move down takes the low handle, grabbed where pressed');
    eq(W.rangeFirstMove(925, 940, 900, 950, 30), { which: 'high', grab: -25 }, 'a first move up takes the high one');
    eq(W.rangeFirstMove(925, 940, 900, 1950, 30), { which: 'high', grab: 0 }, 'from the bare track it comes to the pointer');
  },
  'range: values set from outside show clamped: in bounds, and a low above the high shows at the high'() {
    eq(W.rangeShown(PRICE, 500, 1500), { low: 500, high: 1500 });
    eq(W.rangeShown(PRICE, 1800, 1500), { low: 1500, high: 1500 }, 'low above high');
    eq(W.rangeShown(PRICE, -50, 9000), { low: 0, high: 2000 }, 'out of bounds');
    eq(W.rangeShown(PRICE, 2500, 1000), { low: 1000, high: 1000 });
    eq(W.rangeShown(PRICE, Number.NaN, undefined), { low: 0, high: 2000 }, 'no number: the ends');
  },
  'range: a form lists a range as its low entry and a part for its high input'() {
    eq(W.formEntries(['volume', { low: 'priceMin', high: 'priceMax', label: 'Price' }, 7]), [
      { id: 'volume', knob: 'volume', label: 'volume' },
      { id: 'priceMin', knob: 'priceMin', label: 'Price', high: 'priceMax' },
      { id: 'priceMax', knob: 'priceMax', part: true }]);
    ok(W.rangeFits(PRICE, { ...PRICE }), 'same bounds and step');
    ok(!W.rangeFits(PRICE, { ...PRICE, step: 10 }), 'another step');
    ok(!W.rangeFits(PRICE, { type: 'boolean' }), 'not a number');
  },
  'range: the fixture is clean: it loads, holds a range item the checker reads, and has no finding at all'() {
    const r = run(files());
    ok(r.ok && r.experience, 'the fixture loads');
    eq(r.diags.map(d => `${d.code} ${d.path} ${d.message}`), []);
    // The same check sees a broken range in this fixture: the widgets family runs on it.
    const f = files(); f['experience.json'].inputs.priceMin.initial = 1800;
    eq(run(f).diags.map(d => d.code), ['E-WIDGET-RANGE'], 'a low starting above high is the one finding');
  },
  'range: the schema takes {low, high, label} and refuses a missing high or another key'() {
    const a = files(); items(a).items = [{ low: 'priceMin' }];
    ok(codes(a, 'E-KEY-REQUIRED').length, 'high is required');
    const b = files(); items(b).items = [{ low: 'priceMin', high: 'priceMax', step: 5 }];
    ok(codes(b, 'E-KEY-UNKNOWN').length, 'a range item is closed');
  },
  'E-WIDGET-RANGE: low and high name one input'() {
    const f = files(); items(f).items = [{ low: 'priceMin', high: 'priceMin' }];
    eq(codes(f, 'E-WIDGET-RANGE').map(d => d.path), ['/addons/widgets/filter/form/items/0/high']);
  },
  'E-WIDGET-RANGE: an input the experience does not declare, or one that is not a bounded number'() {
    const f = files(); items(f).items = [{ low: 'priceMin', high: 'nope' }];
    ok(/not an input of the experience/.test(codes(f, 'E-WIDGET-RANGE')[0]?.message));
    const g = files(); g['experience.json'].inputs.priceMax = { kind: 'knob', type: 'boolean', initial: false };
    ok(/not a bounded number/.test(codes(g, 'E-WIDGET-RANGE')[0]?.message));
    const h = files(); h['experience.json'].inputs.priceMax = { kind: 'content', type: 'number', contentType: 'time', minimum: 0, maximum: 2000, initial: 1500 };
    ok(codes(h, 'E-WIDGET-RANGE').length, 'a time field is not a range value');
  },
  'E-WIDGET-RANGE: the two inputs need the same bounds and step'() {
    const f = files(); f['experience.json'].inputs.priceMax.maximum = 3000;
    ok(/same minimum, maximum and step/.test(codes(f, 'E-WIDGET-RANGE')[0]?.message));
    const g = files(); delete g['experience.json'].inputs.priceMax.step;
    eq(codes(g, 'E-WIDGET-RANGE').length, 1);
  },
  'E-WIDGET-RANGE: low starts above high'() {
    const f = files(); f['experience.json'].inputs.priceMin.initial = 1800;
    ok(/starts at 1800, above priceMax/.test(codes(f, 'E-WIDGET-RANGE')[0]?.message));
    const g = files(); g['experience.json'].inputs.priceMin.initial = 1500;
    eq(codes(g, 'E-WIDGET-RANGE'), [], 'equal is fine');
  },
  'E-WIDGET-RANGE: a range\'s input in another item of the form; plain items keep their old freedom'() {
    const f = files(); items(f).items.push('priceMax');
    eq(codes(f, 'E-WIDGET-RANGE').map(d => d.path), ['/addons/widgets/filter/form/items/1']);
    const g = files(); items(g).items = ['priceMin', 'priceMin'];
    eq(codes(g, 'E-WIDGET-RANGE'), [], 'no range item: not this rule');
  },
};
