// Start inputs for a restart (10.6, added after 2.0.0-next.2): restart(inputs) starts the experience again from its
// start, as a new mount with these inputs would: the named inputs take the given values as their initial values, and
// every other input takes its own initial again. Shared by the host API (host.mjs), a fed restart move
// (logic-core.mjs) and the asset mounts (web/asset-lean.mjs). Plain ES module; no network.
import { checkValue, checkContent } from './runtime.mjs';

// A plain object {name: value}: made with {} or Object.create(null). An array, a Map, a Date or a class's instance is
// not, so it is never read as no inputs at all.
export function isPlain(x) {
  if (!x || typeof x !== 'object') return false;
  const p = Object.getPrototypeOf(x);
  return p === Object.prototype || p === null;
}

// What is wrong with starts for the declared inputs decls, as [code, message], or null when nothing is. starts is a
// plain object {name: value}; each name a knob or content field (not a trigger), each value of its type and bounds;
// only player.picture names a host picture.
export function startInputsProblem(decls, starts) {
  if (!isPlain(starts)) return ['E-TYPE', 'restart takes the start inputs as a plain object {name: value}'];
  for (const [name, v] of Object.entries(starts)) {
    const d = Object.hasOwn(decls || {}, name) ? decls[name] : null;
    if (!d || d.kind === 'trigger') return ['E-REF-UNKNOWN', `${name} is not a knob or content field of the experience`];
    const bad = d.kind === 'content' ? checkContent(d, v) : checkValue(d, v);
    if (bad) return [bad[0], `${name}: ${bad[1]}`];
    // As host.restart checks them (host.mjs): only player.picture names a host picture.
    if (d.contentType === 'picture' && typeof v === 'string' && v.startsWith('host:')) return ['E-TYPE', `${name}: only player.picture names a host picture`];
  }
  return null;
}
