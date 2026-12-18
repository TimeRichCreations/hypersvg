// Sliders and dials on scaled pages: CSS zoom on an ancestor and scaled wrappers (transform: scale). No browser.
// The player turns a pointer's clientX and clientY into a part's units with its parent's screen matrix. A browser's
// getScreenCTM may leave out an ancestor's CSS zoom or CSS scale; getBoundingClientRect and clientX never disagree.
// screenFix checks the matrix against a probe's getBoundingClientRect and puts the missing scale and shift in front.
// Each case: the true matrix T (the parent's units to client px, as the page draws it) and the matrix M a browser may
// give. A drag moves the pointer from the handle to where a point 80 units along the travel is drawn: the handle must
// move 80 units. A dial turn takes the pointer a quarter turn round the pivot as drawn: the dial must turn 90 degrees.
import { screenFix } from '../web/drag-web.mjs';
import { eq, ok } from './helpers.mjs';

// Matrices as [a, b, c, d, e, f]; mul(A, B) applies B, then A.
const mul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const inv = (M) => { const det = M[0] * M[3] - M[1] * M[2]; return [M[3] / det, -M[1] / det, -M[2] / det, M[0] / det, (M[2] * M[5] - M[3] * M[4]) / det, (M[1] * M[4] - M[0] * M[5]) / det]; };
const apply = (M, [x, y]) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
const obj = (M) => ({ a: M[0], b: M[1], c: M[2], d: M[3], e: M[4], f: M[5] });
const arr = (o) => [o.a, o.b, o.c, o.d, o.e, o.f];
const scale = (s) => [s, 0, 0, s, 0, 0];
const move = (x, y) => [1, 0, 0, 1, x, y];
const turn = (deg) => { const r = deg * Math.PI / 180; return [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]; };
const about = (M, [x, y]) => mul(move(x, y), mul(M, move(-x, -y)));

// What getBoundingClientRect gives for a box drawn with T: the bounds of its four corners.
function rectOf(T, box) {
  const pts = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]].map(p => apply(T, p));
  const xs = pts.map(p => p[0]); const ys = pts.map(p => p[1]);
  return { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
}
// The player's probe (screenOf in input-web.mjs): a 100 by 40 CSS px rect at the parent's origin, as M tells its size.
function checked(M, T) {
  const u = 1 / Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2]));
  const box = { x: 0, y: 0, width: 100 * u, height: 40 * u };
  const f = screenFix(obj(M), box, rectOf(T, box));
  return f ? mul(arr(f), M) : M;
}
// A slider drag (follow): the handle moves by the pointer's way in the parent's units, read with the matrix used.
function slid(used, T, from = [30, 12], by = 80) {
  const down = apply(T, from); const to = apply(T, [from[0] + by, from[1]]);
  return apply(inv(used), to)[0] - apply(inv(used), down)[0];
}
// A dial turn (turnTo): the pointer goes a quarter turn round the pivot as drawn, 60 CSS px out, in 18 steps; the
// turn is the angles round the pivot the matrix places on screen, added up.
function turned(used, T, pivot = [50, 50]) {
  const c = apply(T, pivot); const seen = apply(used, pivot);
  let sum = 0; let last;
  for (let i = 0; i <= 18; i++) {
    const a = i * 5 * Math.PI / 180;
    const p = [c[0] + 60 * Math.cos(a), c[1] + 60 * Math.sin(a)];
    const now = Math.atan2(p[1] - seen[1], p[0] - seen[0]) * 180 / Math.PI;
    if (last !== undefined) sum += ((now - last) % 360 + 540) % 360 - 180;
    last = now;
  }
  return sum;
}
const close = (a, b, d, msg) => ok(Math.abs(a - b) <= d, `${msg}: ${a.toFixed(3)}, want ${b}`);

// The SVG part (exact in every browser): the stage fits the drawing at 0.8 and the slot sits at (160, 300).
const SVG = mul(scale(0.8), move(160, 300));
const PAGE = move(40, 120); // where the <svg> box starts in the page

export const tests = {
  'a plain page: the matrix agrees and is kept'() {
    const T = mul(PAGE, SVG);
    eq(screenFix(obj(T), { x: 0, y: 0, width: 125, height: 50 }, rectOf(T, { x: 0, y: 0, width: 125, height: 50 })), null);
    close(slid(checked(T, T), T), 80, 1e-9, 'drag');
    close(turned(checked(T, T), T), 90, 1e-9, 'dial');
  },
  'CSS zoom 1.5 on an ancestor that getScreenCTM leaves out (scale and origin)'() {
    const T = mul(scale(1.5), mul(PAGE, SVG));
    const M = mul(scale(1 / 1.5), T); // the zoom divided back out, as older Chromium did
    close(slid(M, T), 80 * 1.5, 1e-9, 'unchecked, the handle runs 1.5 times ahead');
    ok(Math.abs(turned(M, T) - 90) > 5, 'unchecked, the dial turns round the wrong point');
    close(slid(checked(M, T), T), 80, 1e-6, 'checked drag');
    close(turned(checked(M, T), T), 90, 1e-6, 'checked dial');
  },
  'transform: scale(0.5) on a wrapper: the origin placed right, the scale left out'() {
    const wrapper = about(scale(0.5), [0, 0]);
    const T = mul(wrapper, mul(PAGE, SVG));
    const o = apply(T, [0, 0]);
    const M = mul(about(scale(2), o), T); // the scale undone about the drawn origin
    close(slid(M, T), 40, 1e-9, 'unchecked, the handle moves half as far as the pointer');
    close(slid(checked(M, T), T), 80, 1e-6, 'checked drag');
    close(turned(checked(M, T), T), 90, 1e-6, 'checked dial');
  },
  'nested: zoom 2 on <html>, scale(0.75) on <body>, scale(0.6) on the player, all left out'() {
    const T = mul(scale(2), mul(about(scale(0.75), [480, 0]), mul(about(scale(0.6), [10, 10]), mul(PAGE, SVG))));
    const M = mul(PAGE, SVG);
    close(slid(checked(M, T), T), 80, 1e-6, 'checked drag');
    close(turned(checked(M, T), T), 90, 1e-6, 'checked dial');
  },
  'a rotated group in the drawing inside a scaled wrapper: the rotation is the drawing\'s and stays'() {
    const svg = mul(SVG, about(turn(30), [50, 50]));
    const T = mul(about(scale(0.5), [0, 0]), mul(PAGE, svg));
    const M = mul(PAGE, svg); // the wrapper's scale left out
    const used = checked(M, T);
    for (let i = 0; i < 6; i++) close(used[i], T[i], 1e-6, `matrix entry ${i}`);
    close(turned(used, T), 90, 1e-6, 'checked dial');
  },
  'getScreenCTM that already has the zoom and the CSS scale (the standard): kept as it is'() {
    const T = mul(scale(1.25), mul(about(scale(0.5), [0, 0]), mul(PAGE, SVG)));
    eq(checked(T, T), T);
  },
  'a CSS rotation that getScreenCTM leaves out is not guessed'() {
    const T = mul(about(turn(90), [400, 300]), mul(PAGE, SVG));
    const M = mul(PAGE, SVG);
    eq(screenFix(obj(M), { x: 0, y: 0, width: 125, height: 50 }, rectOf(T, { x: 0, y: 0, width: 125, height: 50 })), null);
  },
  'a CSS rotation getScreenCTM keeps: kept'() {
    const T = mul(about(turn(20), [400, 300]), mul(PAGE, SVG));
    eq(checked(T, T), T);
  },
  'rounding of a few tenths of a pixel, a part not drawn and a box of no size change nothing'() {
    const T = mul(PAGE, SVG); const box = { x: 0, y: 0, width: 125, height: 50 };
    const r = rectOf(T, box);
    eq(screenFix(obj(T), box, { ...r, left: r.left + 0.3, width: r.width - 0.2 }), null, 'rounding');
    eq(screenFix(obj(T), box, { left: 0, top: 0, width: 0, height: 0 }), null, 'display none');
    eq(screenFix(obj(T), { x: 0, y: 0, width: 0, height: 0 }, r), null, 'no box');
    eq(screenFix(null, box, r), null, 'no matrix');
  },
  'a scroll offset that getScreenCTM leaves in: the shift is put right'() {
    const T = mul(PAGE, SVG);
    const M = mul(move(0, 300), T);
    const used = checked(M, T);
    for (let i = 0; i < 6; i++) close(used[i], T[i], 1e-6, `matrix entry ${i}`);
  },
};
