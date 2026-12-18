// W-HUMAN-ONLY-PATH (5.15.4) on the paths that run an action list from no person: a timed link that leaves a scene,
// a timer that leaves (or enters) a machine state, the start (the start scene's entry and initial states), and a
// row that a list starts or ends from one of those, the blocks those put on the page, and the states inside a timed
// one. Each of these faults E-HUMAN-ONLY when played; the checker warns.
// A person's press on the same lists is not warned.
import { eq } from './helpers.mjs';
import { mapSource, schemas } from './helpers.mjs';
import { checkExperience } from '../check/index.mjs';
import { expFiles } from './rows-make.mjs';

const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 9 };
const setk = (id) => ({ id, call: 'player.setting', with: { n: '1' } });
const show = { show: { type: 'boolean', initial: true } };
const list = [{ id: 'row', use: 'c', key: 'item', items: "show ? ['K'] : []" }];
const hide = { id: 'h', set: 'show', to: 'false' };
function warned(scenes, c = {}, links = [], more = {}, computed = null) {
  const f = expFiles('hp', { n: knob }, { c, ...more }, scenes);
  if (links.length) f['experience.json'].story.links = links;
  if (computed) f['experience.json'].computed = computed;
  return checkExperience(mapSource(f), schemas()).diags.filter(d => d.code === 'W-HUMAN-ONLY-PATH').map(d => `${d.file}${d.path}`);
}

export const tests = {
  'an exit that a timed link leaves by'() {
    eq(warned({ one: { exit: [setk('ex')] }, two: {} }, {}, [{ from: 'one', to: 'two', afterMs: 1000 }]), ['scenes/one/scene.json/exit/0']);
  },
  "a state's exit when its own timer leaves it, and the entry of the state the timer goes to"() {
    eq(warned({ one: { machines: [{ id: 'm', initial: 'a', states: { a: { exit: [setk('sx')], after: [{ id: 't', delayMs: 1000, target: 'b' }] }, b: { entry: [setk('bx')] } } }] } }),
      ['scenes/one/scene.json/machines/m/states/a/exit/0', 'scenes/one/scene.json/machines/m/states/b/entry/0']);
  },
  "the start scene's entry and its initial state's entry"() {
    eq(warned({ one: { entry: [setk('se')], machines: [{ id: 'm', initial: 'a', states: { a: { entry: [setk('ae')] } } }] }, two: {} }),
      ['scenes/one/scene.json/entry/0', 'scenes/one/scene.json/machines/m/states/a/entry/0']);
  },
  "a row's exit when a timer, or the start, takes it off its list"() {
    const timer = { values: show, uses: list, machines: [{ id: 'm', initial: 'a', states: { a: { after: [{ id: 't', delayMs: 1000, target: 'b' }] }, b: { entry: [hide] } } }] };
    eq(warned({ one: timer }, { exit: [setk('cx')] }), ['blocks/c/component.json/exit/0']);
    eq(warned({ one: { values: show, uses: list, entry: [hide] } }, { exit: [setk('cx')] }), ['blocks/c/component.json/exit/0']);
  },
  'blocks the start or a timed scene puts on the page run their entry and initial states from it'() {
    eq(warned({ one: { uses: [{ id: 'u', use: 'c' }] } }, { entry: [setk('ce')] }), ['blocks/c/component.json/entry/0']);
    eq(warned({ one: { uses: [{ id: 'row', use: 'c', key: 'item', items: "['K']" }] } }, { entry: [setk('ce')] }), ['blocks/c/component.json/entry/0']);
    eq(warned({ one: { uses: [{ id: 'u', use: 'c' }] } }, { machines: [{ id: 'm', initial: 'a', states: { a: { entry: [setk('ae')] } } }] }), ['blocks/c/component.json/machines/m/states/a/entry/0']);
    eq(warned({ one: {}, two: { uses: [{ id: 'u', use: 'c' }] } }, { entry: [setk('ce')] }, [{ from: 'one', to: 'two', afterMs: 1000 }]), ['blocks/c/component.json/entry/0']);
    // a list that starts empty puts no row on the page at the start
    eq(warned({ one: { values: { show: { type: 'boolean', initial: false } }, uses: list } }, { entry: [setk('ce')] }), []);
  },
  'rows a timer drops through an input, a computed value, active() or an outer row'() {
    const tick = { machines: [{ id: 'tm', initial: 'a', states: { a: { after: [{ id: 't', delayMs: 1000, target: 'b' }] }, b: { entry: [hide] } } }] };
    const bool = { kind: 'content', type: 'boolean', initial: true };
    eq(warned({ one: { values: show, uses: [{ id: 'w', use: 'w', with: { s: 'show' } }], ...tick } }, { exit: [setk('cx')] }, [],
      { w: { inputs: { s: bool }, uses: [{ id: 'row', use: 'c', key: 'item', items: "s ? ['K'] : []" }] } }), ['blocks/c/component.json/exit/0']);
    eq(warned({ one: { values: show, computed: { vis: 'show' }, uses: [{ id: 'row', use: 'c', key: 'item', items: "vis ? ['K'] : []" }], ...tick } }, { exit: [setk('cx')] }), ['blocks/c/component.json/exit/0']);
    eq(warned({ one: { uses: [{ id: 'row', use: 'c', key: 'item', items: "active('a') ? ['K'] : []" }], machines: [{ id: 'tm', initial: 'a', states: { a: { after: [{ id: 't', delayMs: 1000, target: 'b' }] }, b: {} } }] } }, { exit: [setk('cx')] }), ['blocks/c/component.json/exit/0']);
    eq(warned({ one: { values: show, uses: [{ id: 'row', use: 'x', key: 'item', items: "show ? ['K'] : []" }], ...tick } }, {}, [],
      { x: { uses: [{ id: 'in', use: 'd', key: 'item', items: "['J']" }] }, d: { exit: [setk('dx')] } }), ['blocks/d/component.json/exit/0']);
  },
  "the states inside one a timer leaves or enters"() {
    eq(warned({ one: { machines: [{ id: 'm', initial: 'a', states: { a: { initial: 'a1', after: [{ id: 't', delayMs: 1000, target: 'b' }], states: { a1: { exit: [setk('x1')] } } }, b: {} } }] } }),
      ['scenes/one/scene.json/machines/m/states/a/states/a1/exit/0']);
    eq(warned({ one: { machines: [{ id: 'm', initial: 'a', states: { a: { after: [{ id: 't', delayMs: 1000, target: 'b' }] }, b: { initial: 'b1', states: { b1: { entry: [setk('e1')] }, b2: { entry: [setk('e2')] } } } } }] } }),
      ['scenes/one/scene.json/machines/m/states/b/states/b1/entry/0']);
  },
  'rows a list starts or ends when the host sets a knob, also through a component input'() {
    eq(warned({ one: { uses: [{ id: 'row', use: 'c', key: 'item', items: "n === 1 ? ['K'] : []" }] } }, { entry: [setk('ce')] }), ['blocks/c/component.json/entry/0']);
    eq(warned({ one: { uses: [{ id: 'w', use: 'w', with: { g: 'n' } }] } }, { exit: [setk('cx')] }, [],
      { w: { inputs: { g: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } }, uses: [{ id: 'row', use: 'c', key: 'item', items: "g === 1 ? ['K'] : []" }] } }),
      ['blocks/c/component.json/exit/0']);
  },
  "rows a list starts or ends when the host sets a knob through the experience's computed value, a use's output or only its key"() {
    // the lists sit in a scene a press goes to, so only the host starts or ends their rows from no person
    const q = { q: { inputs: { g: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } }, outputs: { o: { kind: 'result', type: 'number', minimum: 0, maximum: 9, value: 'g' } } } };
    const one = { controls: { add: { kind: 'button', target: 'go', label: 'Go', event: 'add' } }, on: { add: [{ id: 'a', actions: [{ id: 'g', emit: 'leave' }] }] } };
    const at = (uses, more = {}, computed = null) => warned({ one, two: { uses } }, { entry: [setk('ce')] }, [{ from: 'one', to: 'two', on: 'leave' }], more, computed);
    eq(at([{ id: 'row', use: 'c', key: 'item', items: "on ? ['K'] : []" }], {}, { on: 'n === 1' }), ['blocks/c/component.json/entry/0']);
    eq(at([{ id: 'row', use: 'c', key: 'item', items: "uses.qq.o === 1 ? ['K'] : []" }, { id: 'qq', use: 'q', with: { g: 'n' } }], q), ['blocks/c/component.json/entry/0']);
    eq(at([{ id: 'row', use: 'c', key: "item + '-' + n", items: "['K']" }]), ['blocks/c/component.json/entry/0']);
    eq(at([{ id: 'row', use: 'c', key: 'item', items: "uses.qq.o === 1 ? ['K'] : []" }, { id: 'qq', use: 'q', with: { g: '1' } }], q), []);
    eq(at([{ id: 'row', use: 'c', key: 'item', items: "['K']" }]), []);
  },
  'the same lists run by a press are not warned'() {
    const press = { controls: { add: { kind: 'button', target: 'go', label: 'Add', event: 'add' } }, on: { add: [{ id: 'a', actions: [hide] }] } };
    eq(warned({ one: { values: show, uses: list, ...press } }, { exit: [setk('cx')] }), []);
    eq(warned({ one: { exit: [setk('ex')], ...press, on: { add: [{ id: 'a', actions: [{ id: 'g', emit: 'leave' }] }] } }, two: {} }, {}, [{ from: 'one', to: 'two', on: 'leave' }]), []);
  },
};
