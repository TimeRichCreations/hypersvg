// The checker's proofs on members, at() and items: a member that may be null stays so until narrowed (5.6.2); a
// member, at() or fold of a value that may be of more than one kind fits only where every kind fits (5.6.1, 5.6.4); a
// repeated use's item has the type of the items formula's items (4.5); clamp with its low above its high faults (5.6.4);
// a computed value is a formula string (5.2).
import { eq } from './helpers.mjs';
import { mapSource, schemas } from './helpers.mjs';
import { checkExperience } from '../check/index.mjs';
import { expFiles } from './rows-make.mjs';

const num = { type: 'number', initial: 0, minimum: 0, maximum: 99 };
const text = { type: 'string', initial: 'a', maxLength: 20 };
const errors = (f) => [...new Set(checkExperience(mapSource(f), schemas()).diags.filter(d => d.code.startsWith('E-')).map(d => d.code))].sort();
// The codes for a press that sets the value of the kind given to the formula.
function set(kind, to) {
  const target = { num: 'n', text: 't', bool: 'show' }[kind];
  return errors(expFiles('mk', {}, {}, { one: { values: { n: num, t: text, show: { type: 'boolean', initial: true } },
    controls: { go: { kind: 'button', target: 'go', label: 'Go', event: 'go' } }, on: { go: [{ id: 'h', actions: [{ id: 'h1', set: target, to }] }] } } }));
}
// The codes for a repeated use whose with reads its item.
function row(items, w) {
  const c = { inputs: { x: { kind: 'content', ...num }, s: { kind: 'content', ...text } } };
  return errors(expFiles('mk', {}, { c }, { one: { values: { show: { type: 'boolean', initial: true } }, uses: [{ id: 'l', use: 'c', key: 'index', items, with: w }] } }));
}

export const tests = {
  'a member that may be null is refused until it is narrowed'() {
    for (const f of ["({'v': show ? 1 : null}).v", "(show ? {'v': 1} : {'v': null}).v", "(show ? {'v': 1} : {'v': null})['v']"]) eq(set('num', f), ['E-TYPE'], f);
    eq(set('num', "({'v': show ? 1 : null}).v === null ? 0 : 1"), []);
  },
  "at() on an object gives its member's type, or the fallback where it has none"() {
    eq(set('num', "at(show ? {'v': 1} : {'v': 'x'}, 'v', 0)"), ['E-TYPE']);
    eq(set('num', "at({'v': 'x'}, 'v', 0)"), ['E-TYPE']);
    eq(set('bool', "at({'v': 1}, 'v', true)"), ['E-TYPE']);
    eq(set('num', "at({'v': 1}, 'w', 'x')"), ['E-TYPE']);
    eq(set('num', "at({'v': 1}, 'v', 0)"), []);
    eq(set('num', "at({'v': 1}, 'w', 0)"), []);
  },
  'a member, at() or fold of a value that may be of more than one kind is refused where one kind faults'() {
    for (const f of ["(show ? {'v': 1} : 5).v", "(show ? {'v': 1} : [1]).v", "at(show ? [1] : {'a': 1}, 0, 0)", "fold(show ? [1] : ['x'], 0, acc + item)"]) eq(set('num', f), ['E-TYPE'], f);
    eq(set('text', "(show ? [1] : 'ab')[0]"), ['E-TYPE']);
    eq(set('text', "(show ? ['x'] : 'ab')[0]"), []);
    eq(set('num', "(show ? [1] : [2])[0]"), []);
    eq(set('num', 'fold([1, 2], 0, acc + item)'), []);
  },
  "a repeated use's item has the type of its items; + on a value of unknown kind proves no kind"() {
    eq(row("['a', 'b']", { x: 'item + 1' }), ['E-TYPE']);
    eq(row("['a', 'b']", { s: 'item + 1' }), []);
    eq(row("['a']", { s: "show ? (item + 1) : 'x'" }), []);
    eq(row('[1, 2]', { x: 'item + 1' }), []);
    eq(row('range(3)', { x: 'item' }), []);
  },
  'a computed value is a formula string, not an object (5.2)'() {
    eq(errors(expFiles('mk', {}, {}, { one: { values: { n: num }, computed: { c: { type: 'number', formula: 'n + 1' } } } })), ['E-TYPE']);
    eq(errors(expFiles('mk', {}, {}, { one: { values: { n: num }, computed: { c: 'n + 1' } } })), []);
  },
  'clamp with its low above its high is refused'() {
    eq(set('num', 'clamp(n, 5, 2)'), ['E-RANGE']);
    eq(set('num', 'clamp(n, 2, 5)'), []);
  },
};
