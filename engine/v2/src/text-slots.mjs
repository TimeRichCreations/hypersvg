// Text slots (D31.1): the checker's and the tools' reading of a slot's source. Not in the core player.
import { parseTemplate } from './formula.mjs';

// A slot whose declaration is text (type string: a text value, input or setting) holds words: a plain string is the
// text, and {{ }} brings in a formula, as a text binding's template does. Numbers, yes/no values, lists and conditions
// stay formulas. Decided by the declaration, never by the string.
export const isTextDecl = (d) => d !== null && typeof d === 'object' && d.type === 'string';
// What a text slot's source holds: {text} (plain words, \{{ read as {{), {formula} (exactly one {{ f }}: its value as
// it is), or {template} (words with {{ }} inside: always text). Faults like a template on an unclosed {{.
export function textSlot(src) {
  const spans = parseTemplate(src);
  if (spans.every(s => typeof s === 'string')) return { text: spans.join('') };
  if (spans.length === 1) return { formula: src.slice(2, -2).trim() };
  return { template: src };
}
