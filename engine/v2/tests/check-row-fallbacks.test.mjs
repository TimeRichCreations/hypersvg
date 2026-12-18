// The checker's proofs on a with or a list that reads a row through at(): the fallback stands in for a row that is
// not there, so it must fit wherever the row's member would (5.6.7), and a formula that may give several types fits
// only where all of them fit. A use's with whose proven range lies wholly outside the input's bounds is refused (5.1).
import { eq } from './helpers.mjs';
import { mapSource, schemas } from './helpers.mjs';
import { checkExperience } from '../check/index.mjs';
import { expFiles } from './rows-make.mjs';

const c = { values: { v: { type: 'number', initial: 1, minimum: 0, maximum: 1 } }, outputs: { v: { kind: 'result', type: 'number', minimum: 0, maximum: 1, value: 'v' } } };
const input = (type) => ({ y: type === 'number' ? { kind: 'content', type, initial: 0, minimum: 0, maximum: 1 } : { kind: 'content', type, initial: false } });
// The codes the checker gives for a use q of d whose input y (of the type given) reads the formula.
function codes(y, type = 'number') {
  const f = expFiles('fb', {}, { c, d: { inputs: input(type) } }, { one: { values: { show: { type: 'boolean', initial: true } },
    uses: [{ id: 'row', use: 'c', key: 'item', items: "show ? ['k'] : []" }, { id: 'q', use: 'd', with: { y } }] } });
  return [...new Set(checkExperience(mapSource(f), schemas()).diags.filter(d => d.code.startsWith('E-')).map(d => d.code))].sort();
}

// The codes for a scene whose row-reading formula sits in an action (`act`) or a computed value (`value`).
function sceneCodes(where, formula) {
  const scene = { values: { show: { type: 'boolean', initial: true }, n: { type: 'number', initial: 0, minimum: 0, maximum: 1 } },
    uses: [{ id: 'row', use: 'c', key: 'item', items: "show ? ['k'] : []" }] };
  if (where === 'act') Object.assign(scene, { controls: { go: { kind: 'button', target: 'go', label: 'Go', event: 'go' } },
    on: { go: [{ id: 'g', actions: [{ id: 'g1', set: 'n', to: formula }] }] } });
  else scene.computed = { m: formula };
  const f = expFiles('fb', {}, { c }, { one: scene });
  return [...new Set(checkExperience(mapSource(f), schemas()).diags.filter(d => d.code.startsWith('E-')).map(d => d.code))].sort();
}

export const tests = {
  'a plain read of a row by key is refused wherever it stands, as its key can leave the list; at() passes'() {
    for (const y of ['uses.row.k.v', "uses.row['k'].v"]) eq(codes(y).includes('E-REF-UNKNOWN'), true, y);
    for (const where of ['act', 'value']) {
      eq(sceneCodes(where, 'uses.row.k.v').includes('E-REF-UNKNOWN'), true, where);
      eq(sceneCodes(where, "at(at(uses.row, 'k', {}), 'v', 0)"), [], where);
    }
  },
  'a fallback object whose member fits passes'() {
    eq(codes("at(at(uses.row, 'k', {}), 'v', 0)"), []);
    eq(codes("at(at(uses.row, 'k', {'v': 1}), 'v', 0)"), []);
  },
  'a fallback member of another type is refused, also inside a condition, an index or a nested at()'() {
    for (const y of ["at(at(uses.row, 'k', {'v': 'x'}), 'v', 0)", "at(at(uses.row, 'k', {'v': true}), 'v', 0)",
      "at(at(uses.row, 'k', show ? {} : {'v': 'x'}), 'v', 0)", "at(uses.row, 'k', {'v': 'x'})['v']", "at(uses.row, 'k', {'v': 'x'}).v",
      "at(at(uses.row, 'k', at(uses.row, 'j', {'v': 'x'})), 'v', 0)"]) eq(codes(y).length > 0, true, y);
  },
  'a member that may be a number, a word or a boolean does not fit a boolean'() {
    eq(codes("at(at(uses.row, 'k', show ? {'v': true} : {'v': 'x'}), 'v', true)", 'boolean').length > 0, true);
    eq(codes("at(at(uses.row, 'k', show ? {'v': true} : {'v': false}), 'v', true)", 'boolean'), ['E-TYPE']);
  },
  "a with wholly outside the input's bounds is refused; one that may fit is not"() {
    eq(codes('5').length > 0, true);
    eq(codes("at(at(uses.row, 'k', {}), 'v', 5)"), []);
    eq(codes('show ? 1 : 0'), []);
  },
};
