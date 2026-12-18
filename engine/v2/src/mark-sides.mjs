// A part's side and keep words in data-hsvg-role (src/marks.mjs says the words): what the checker reads. Not in the core
// player, which reads only the role (roleOf).
import { SIDES, KEEPS } from './marks.mjs';

const words = (a) => String(a?.['data-hsvg-role'] ?? '').split(/\s+/).filter(Boolean);
export const sideOf = (a) => words(a).find(w => SIDES.includes(w)) ?? null;
export const keepOf = (a) => { const w = words(a); const k = KEEPS.filter(x => w.includes(x)); return k.length ? k.join(' ') : null; };
