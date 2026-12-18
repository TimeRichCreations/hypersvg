// Controls a person drags (sliders, dials and drag items) on a page (added for 2.0 final). A page part, like the audio
// code: a packed page carries it only when its experience has such a control, and a HyperSVG page loads it only then
// (src/on-demand.mjs usesDrags). Without it the controls still work: only what this file adds is missing.
// - Calmer events (src/host.mjs calmEvents): a person's drag can change an input many times in one frame. With this
//   part a page hears hsvg.changed at most once per input per frame (the first change of a frame at once, the latest of
//   the rest in the next frame), and each output event of the asset (a declared event of the experience or its shell)
//   at most OUTPUT_EVENTS_PER_SECOND times in a second; over it, the latest waits until the second has room and the
//   ones between are not heard. The host's own set is always heard at once; records and built-in outputs are never
//   held back. The engine, its state and its moves are the same: only what listeners hear changes.
// - A person's hold (hsvg.settled): while a person holds a slider, dial or drag item (the pointer, or keys on a slider
//   or dial until KEY_QUIET_MS after the last key), each change they make is heard with held: true; when they let go,
//   each input they changed is heard once as hsvg.settled {name, value}, its last value, after its last change.
// - Arrow keys on a slider drawn backwards (keyStep): Left and Right follow the handle on screen. key(code, item) gives
//   the step, or null when the travel is not known (then web/input-web.mjs takes the plain direction).
// - The pointer under scaled pages (web/input-web.mjs): getScreenCTM may leave out an ancestor's CSS zoom or CSS
//   scale, or place the origin apart, while a pointer's clientX and getBoundingClientRect agree with the page. A hidden
//   probe measured in the part's parent finds the scale and shift to put in front (screenFix).
// It gives itself to the player when it loads (player-web.mjs drag). Plain ES module; no network.
import { drag } from './player-web.mjs';

// The most times one output event of the asset is heard in one second.
export const OUTPUT_EVENTS_PER_SECOND = 30;
// Keys on a slider or dial hold it until this long after the last key.
export const KEY_QUIET_MS = 500;

// The hostApi option calmEvents for a page's frame (fn => requestAnimationFrame(fn)) and clock (() => ms). hostApi
// calls it with its deliver(list), assetEvent(name) and the player; it sets player.onPersonHold(down) (a person's hold
// starts or ends) and returns calmed(list) (the notices heard now; the rest wait) and stop().
export const calmEvents = (frame, clock) => (deliver, assetEvent, player = {}) => {
  const sent = new Set(); const later = new Map(); const windows = new Map();
  let queued = false; let dead = false; let holds = 0; const held = new Map();
  const next = () => { if (!queued && !dead) { queued = true; frame(tick); } };
  // Whether a notice may be heard now; counts it when so.
  const free = ([name, d], now) => {
    if (name === 'hsvg.changed') { if (d.by !== 'host' && sent.has(d.name)) return false; sent.add(d.name); return true; }
    if (!assetEvent(name)) return true;
    let w = windows.get(name);
    if (!w || now - w[0] >= 1000) windows.set(name, w = [now, 0]);
    return w[1] < OUTPUT_EVENTS_PER_SECOND && ++w[1] > 0;
  };
  const keyOf = ([name, d]) => (name === 'hsvg.changed' ? ` ${d.name}` : name);
  function tick() {
    queued = false;
    if (dead) return;
    sent.clear();
    const now = clock(); const list = [];
    for (const [k, x] of later) if (free(x, now)) { later.delete(k); list.push(x); }
    deliver(list);
    if (later.size || list.length) next();
  }
  const calm = {
    calmed(list) {
      const now = clock();
      return list.filter((x) => {
        const k = keyOf(x);
        if (holds && k[0] === ' ' && x[1].by === 'person') { x[1].held = true; held.set(x[1].name, x[1].value); }
        next();
        if ((k[0] === ' ' || !later.has(k)) && free(x, now)) { later.delete(k); return true; }
        later.set(k, x);
        return false;
      });
    },
    // At the release the waiting input notices are heard first, so the last value comes before hsvg.settled.
    hold(down) {
      if (dead || (down && ++holds) || !holds || --holds) return;
      const list = [];
      for (const [k, x] of later) if (k[0] === ' ') { later.delete(k); sent.add(x[1].name); list.push(x); }
      for (const [name, value] of held) list.push(['hsvg.settled', { name, value }]);
      held.clear();
      deliver(list);
    },
    stop() { dead = true; later.clear(); },
  };
  player.onPersonHold = calm.hold;
  return calm;
};

// The holds of one player's controls (web/input-web.mjs): hold(what, down) for the slider the pointer holds ('slide'),
// the item picked up ('drag') and keys on a slider or dial ('key': each key holds it again until KEY_QUIET_MS after
// it), each told once to player.onPersonHold; hold() lets every timer go.
export const holds = (player, win) => {
  const on = new Set(); let quiet = 0;
  const hold = (what, down) => {
    if (what === 'key' || !what) { win.clearTimeout(quiet); if (down) quiet = win.setTimeout(() => hold('key', false), KEY_QUIET_MS); }
    if (what && on.has(what) !== down) { on[down ? 'add' : 'delete'](what); player.onPersonHold?.(down); }
  };
  return hold;
};

// A part's screen matrix, checked against the page. A pointer's clientX and clientY and getBoundingClientRect share one
// space in every browser, also under CSS zoom where zoom follows the standard (Chromium 128+, Firefox 126+) and inside
// CSS-transformed wrappers. getScreenCTM may leave out an ancestor's CSS zoom or CSS scale, or place the origin apart.
// m: what getScreenCTM gave ({a, b, c, d, e, f}, the units of an element to client px); box: a shape in those units
// ({x, y, width, height}: no stroke, no transform of its own); rect: its getBoundingClientRect(). Returns null when m
// already agrees (each edge within half a CSS px, or 0.5% of the size), or when the page and m differ by more than one
// even scale and a shift (a CSS rotation that m left out: not guessed); else that scale and shift ({a, b, c, d, e, f})
// to put in front of m.
export function screenFix(m, box, rect) {
  if (!m || !box || !rect || !(box.width > 0) || !(box.height > 0)) return null;
  const xs = []; const ys = [];
  for (const [x, y] of [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]]) {
    xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f);
  }
  const p = { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
  const pw = p.right - p.left; const ph = p.bottom - p.top;
  const rw = rect.width; const rh = rect.height; const rl = rect.left; const rt = rect.top;
  if (![pw, ph, rw, rh, rl, rt].every(Number.isFinite) || !(rw > 0.5 || rh > 0.5)) return null; // not drawn now
  const tol = Math.max(0.5, 0.005 * Math.max(rw, rh, pw, ph));
  if (Math.abs(p.left - rl) <= tol && Math.abs(p.top - rt) <= tol && Math.abs(p.right - (rl + rw)) <= tol && Math.abs(p.bottom - (rt + rh)) <= tol) return null;
  const sx = pw > 1 && rw > 1 ? rw / pw : null; const sy = ph > 1 && rh > 1 ? rh / ph : null;
  if (sx === null && sy === null) return null;
  if (sx !== null && sy !== null && Math.abs(sx / sy - 1) > 0.02) return null;
  const s = sx !== null && sy !== null ? (rw + rh) / (pw + ph) : (sx ?? sy);
  if (!(s > 0.02 && s < 50)) return null;
  return { a: s, b: 0, c: 0, d: s, e: rl + rw / 2 - s * (p.left + pw / 2), f: rt + rh / 2 - s * (p.top + ph / 2) };
}

// screen(parent): the parent's getScreenCTM checked against the page. A hidden probe, a 100 by 40 CSS px rect
// (not square, so a left-out rotation shows), is measured in the parent and taken out at once. The answer is kept
// while getScreenCTM gives the same matrix, until the next press or key (a pointer move does not measure again).
let screens = new WeakMap(); // parent element -> {key, m}
function screen(parent) {
  const m = parent?.getScreenCTM?.();
  if (!m) return m;
  const key = [m.a, m.b, m.c, m.d, m.e, m.f].join();
  const was = screens.get(parent);
  if (was?.key === key) return was.m;
  const u = 1 / (Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1);
  const box = { x: 0, y: 0, width: 100 * u, height: 40 * u };
  const probe = parent.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'rect');
  for (const [k, v] of Object.entries({ width: box.width, height: box.height, 'pointer-events': 'none', 'aria-hidden': 'true', style: 'fill:none;stroke:none;visibility:hidden;transform:none' })) probe.setAttribute(k, String(v));
  let rect = null;
  try { parent.appendChild(probe); rect = probe.getBoundingClientRect(); } catch { rect = null; } finally { probe.remove(); }
  const f = screenFix(m, box, rect);
  const fixed = f ? new DOMMatrix([f.a, f.b, f.c, f.d, f.e, f.f]).multiply(m) : m;
  screens.set(parent, { key, m: fixed });
  return fixed;
}
// Each press or key on the page measures again: the page may have scrolled or zoomed with the same getScreenCTM.
const fresh = () => { screens = new WeakMap(); };
for (const type of ['pointerdown', 'keydown']) globalThis.addEventListener?.(type, fresh, true);

// Which way a key moves a slider's value (5.11): +1 more, -1 less. Up, Down, Home, End and the page keys mean more and
// less, as browsers do for their own sliders. Left and Right follow the handle on screen: on a slider drawn backwards
// (its travel runs right to left, such as range [200, 0]) Right moves the handle right, which is less.
// travel: the way the handle moves on screen as the value grows ({x, y}), or null when not known. travel reads it
// from getScreenCTM, so a mirrored drawing (a flip by transform or a right-to-left layout) already turns it around:
// nothing else may flip the key's direction again.
export function keyStep(code, travel) {
  const dir = code === 'ArrowLeft' || code === 'ArrowDown' || code === 'Home' || code === 'PageDown' ? -1 : 1;
  const sideways = code === 'ArrowLeft' || code === 'ArrowRight';
  return sideways && travel && Math.abs(travel.x) > Math.abs(travel.y) && travel.x < 0 ? -dir : dir;
}

// The way a slider's handle moves on screen as its value grows ({x, y} in CSS px), or null: its travel through the
// parent (an item of web/input-web.mjs: {el, c}).
export const travel = (it) => {
  const pm = it.el.parentNode?.getScreenCTM?.();
  if (!pm) return null;
  const [a, b] = it.c.range || [0, 1];
  return it.c.axis === 'y' ? { x: pm.c * (b - a), y: pm.d * (b - a) } : { x: pm.a * (b - a), y: pm.b * (b - a) };
};

drag.part = ({ calm: calmEvents((fn) => requestAnimationFrame(fn), () => performance.now()), screen, holds, key: (code, it) => { const t = travel(it); return t && keyStep(code, t); } });
