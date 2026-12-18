// Idle loops run by the browser (6.7). A plain looping clip can be handed to the page's Web Animations
// (Element.animate), so an idling piece writes nothing per frame from script and the page's sleep can start. This file
// is plain data work, with no DOM: which clips and runs may be handed over, and the keyframes that give the same pose
// as the drawing's own clip path (drawing.mjs clipTime and sampleKeys) at every moment. The page part is
// web/idle-web.mjs; without it, or where Element.animate is missing, every clip plays on the script path as before.
//
// A clip may be handed over when it is a plain idle loop:
// - it loops (loop true, or a count of 2 or more) and has no markers (no events on its frames);
// - every track moves, rotates, scales or fades a part (translate-x, translate-y, rotate, skew, scale, scale-x,
//   scale-y, opacity), with number keys (no formula) and no negative scale (a mirrored part turns its texts);
// - on one part, the tracks of one property (its transform, its opacity) share their key times, easings and delay,
//   since one browser keyframe list has one easing per step. Two tracks of one channel: the later wins, as in the
//   drawing; a scale and an axis scale: the scale wins, as in the drawing.
// A formula cannot read a clip's progress, so no binding depends on where the loop is.
// The functions answer with a short reason word when something stays on the script path (for tests), or the plan.
import { channelOf } from './binding-words.mjs';


// A key's easing as the drawing's ease() reads it: 0 (linear: undefined, linear and unknown words), 'hold', or a cubic
// Bézier's four numbers (the named easings are CSS's own curves; theme is the theme's motion easing). false: a curve
// CSS refuses (not four numbers, an x outside 0..1); such a clip stays on the script path.
const NAMED = { ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
function curve(e, theme) {
  if (e === 'hold') return e;
  if (e === 'theme') return curve(theme?.motion?.easing);
  const c = typeof e === 'string' && e.startsWith('cubic-bezier(') ? e.slice(13, -1).split(',').map(Number) : Array.isArray(e) ? e : Object.hasOwn(NAMED, e) && NAMED[e];
  return !c ? 0 : c.length === 4 && c.every(Number.isFinite) && c[0] >= 0 && c[0] <= 1 && c[2] >= 0 && c[2] <= 1 && c;
}
const css = (c) => (c === 'hold' ? 'steps(1, end)' : c ? `cubic-bezier(${c})` : c === 0 ? 'linear' : null);
// A key's easing as a CSS easing, or null for a curve CSS refuses.
export const cssEasing = (e, theme) => css(curve(e, theme));
// The first part of a step, from its start to s (0 < s < 1 of the step), as a whole step: [its curve, how far (0..1)
// the value has gone at s]. A Bézier's first part is a Bézier (de Casteljau), found at the curve parameter the drawing
// finds for s (the same bisection); false where its x leaves 0..1.
function head(c, s) {
  if (!c || c === 'hold') return [0, c ? 0 : s];
  const [x1, y1, x2, y2] = c;
  const bez = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0; let hi = 1;
  for (let i = 0; i < 48; i++) { const mid = (lo + hi) / 2; if (bez(mid, x1, x2) < s) lo = mid; else hi = mid; }
  const t = (lo + hi) / 2; const y = bez(t, y1, y2); const x = bez(t, x1, x2);
  if (Math.abs(y) < 1e-9) return [false, 0]; // back at the start there: no CSS curve fits, the script plays it
  const l = (a, b) => a + (b - a) * t;
  const q = [t * x1 / x, t * y1 / y, l(t * x1, l(x1, x2)) / x, l(t * y1, l(y1, y2)) / y];
  return [q[0] >= 0 && q[0] <= 1 && q[2] >= 0 && q[2] <= 1 && q, y];
}

// The browser's plan for a clip: {plan} or {why} (a reason word). plan: {durationMs, iterations, direction, fill,
// effects: [{target, property ('transform' or 'opacity'), keyframes}]}, each keyframe {offset, easing, channels}
// with the easing of the step that starts there. As on the script path, a track holds its first value before its
// first key (and through a stagger delay) and its last value after its last key, and a key's easing is the easing of
// the step that ends at it. A key past the clip's end (a late key, or a stagger delay) is never reached: the track
// stops where it is at the end, so its keys end there, the step that crosses the end cut to its first part.
export function idlePlan(clip, theme) {
  const dur = clip?.durationMs; const loops = clip?.loop === true ? Infinity : clip?.loop;
  if (!(dur > 0 && loops >= 2)) return { why: 'loop' };
  if (clip.markers?.length) return { why: 'markers' };
  const groups = new Map();
  for (const tr of clip.tracks || []) {
    const ch = channelOf(tr);
    // The property of the page each channel goes to: the part's transform or its opacity.
    const property = ch === 'opacity' ? ch : /^(translate|rotate|skew|scale)/.test(ch) && 'transform'; const keys = tr.keys || [];
    if (!property || !keys.length) return { why: 'channel' };
    if (keys.some(k => typeof k[1] !== 'number' || (k[1] < 0 && ch[1] === 'c'))) return { why: 'value' }; // a formula; a scale below 0 mirrors
    for (const [target, delay] of [[tr.target, 0], ...(tr.stagger?.targets || []).map((x, i) => [x, (i + 1) * tr.stagger.eachMs])]) {
      let ks = keys.map(k => [k[0] + delay, k[1], curve(k[2], theme)]);
      const i = ks.findIndex(k => k[0] > dur);
      if (i === 0) ks = [[0, ks[0][1], 0]];
      else if (i > 0) {
        const [t0, a] = ks[i - 1]; const [t1, b, c] = ks[i];
        const [cut, y] = t0 < dur ? head(c, (dur - t0) / (t1 - t0)) : [];
        ks = [...ks.slice(0, i), ...(t0 < dur ? [[dur, a + (b - a) * y, cut]] : [])];
      }
      if (ks.some(k => k[2] === false)) return { why: 'easing' };
      const sig = JSON.stringify(ks.map((k, j) => [k[0], j && css(k[2])]));
      const g = groups.get(target + property) || { target, property, sig, keys: ks.map(k => ({ offset: k[0] / dur, easing: 'linear', channels: {} })) };
      groups.set(target + property, g);
      if (g.sig !== sig) return { why: 'keys' };
      ks.forEach((k, j) => { g.keys[j].channels[ch] = k[1]; if (j) g.keys[j - 1].easing = css(k[2]); });
    }
  }
  const effects = [...groups.values()].map(({ target, property, keys }) => {
    const first = keys[0]; const last = keys[keys.length - 1];
    return { target, property, keyframes: [...(first.offset > 0 ? [{ ...first, offset: 0, easing: 'linear' }] : []), ...keys, ...(last.offset < 1 ? [{ ...last, offset: 1 }] : [])] };
  });
  if (!effects.length) return { why: 'channel' };
  return { plan: { durationMs: dur, iterations: loops, direction: clip.loopMode === 'ping-pong' ? 'alternate' : 'normal', fill: loops < Infinity ? 'forwards' : 'none', effects } };
}

const num = (x) => Math.round(x * 1e6) / 1e6; // the drawing's own rounding (fmt)
// A part's transform as CSS, from its channel values and its pivot [px, py]: the list the drawing writes (drawing.mjs
// write) with every function always there, so the browser blends each number on its own between two keyframes. A
// handed-over part has no drawn transform (a mover carries none, 6.2.1). The animated transform is the CSS property
// the transform attribute maps to, so the part's transform-origin and transform-box apply to both alike.
export function transformCss(ch, [px = 0, py = 0] = []) {
  const s = ch.scale;
  return `translate(${num(ch['translate-x'] ?? 0)}px, ${num(ch['translate-y'] ?? 0)}px) translate(${num(px)}px, ${num(py)}px) rotate(${num(ch.rotate ?? 0)}deg) skewX(${num(ch.skew ?? 0)}deg) scale(${num(s ?? ch['scale-x'] ?? 1)}, ${num(s ?? ch['scale-y'] ?? 1)}) translate(${num(-px)}px, ${num(-py)}px)`;
}
// One effect's keyframes as Element.animate takes them.
export const cssKeyframes = (effect, pivot) => effect.keyframes.map(({ offset, easing, channels }) => ({ offset, easing, [effect.property]: effect.property === 'opacity' ? String(num(channels.opacity)) : transformCss(channels, pivot) }));

const plans = new WeakMap(); // clip -> [theme, idlePlan's answer]
// The plan to hand a clip run over with now, or {why} (a reason word). The clip: idlePlan (cached per clip and theme).
// The parts in this frame (f: a mounted frame, byLocal: local id -> node; doc: the block's document): a part that is
// missing, an <svg> or drawn with a transform ('part'), that a binding ('binding') or a slider, dial or drag
// ('control') of the block names, that another clip run or kept pose of the block names ('clip'); a frame with a
// follow ('follow': a follower is placed from the written transforms). The run (run: the block's clips[cid]; addr and
// block: the block's address and state; reduced: the ambient reducedMotion; mouths: the engine's mouthLooks): kept,
// ended or partly taken over ('run'), shown as one pose under reduced motion ('reduced'), physics in the block
// ('physics'), a mouth on one of its parts ('mouth').
// Every string in a document part, at any depth: Set.
function leaves(o, out = new Set()) {
  if (typeof o === 'string') out.add(o);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) leaves(v, out);
  return out;
}
const named = new WeakMap(); // doc -> {bindings, controls, clips: Map(cid -> Set)}
export function handOver(clip, theme, { addr, cid, run, f, doc, block, reduced, mouths = [] }) {
  let c = plans.get(clip);
  if (!c || c[0] !== theme) plans.set(clip, (c = [theme, idlePlan(clip, theme)]));
  const { plan } = c[1];
  const no = (why) => ({ why });
  if (!plan) return c[1];
  if (!run || run.keptAt !== undefined || run.ended || run.dropped?.length) return no('run');
  if (reduced === true && clip.reducedMotion !== 'keep') return no('reduced');
  if (Object.keys(block?.physics?.bodies || {}).length) return no('physics');
  if ([...f.byLocal.values()].some(x => x.attrs['data-hsvg-follow'])) return no('follow');
  // A part is named where its id stands as a whole string (a target, a stagger target, a handle). The strings of the
  // block's bindings, moving controls and each clip are gathered once per document.
  let w = named.get(doc);
  if (!w) named.set(doc, (w = { bindings: leaves(doc.bindings), controls: leaves(Object.values(doc.controls || {}).filter(k => /^(slider|dial|drag)$/.test(k?.kind))), clips: new Map() }));
  const inClip = (c) => { if (!w.clips.has(c)) w.clips.set(c, leaves(doc.clips?.[c])); return w.clips.get(c); };
  const mine = plan.effects.map(e => e.target);
  for (const target of mine) {
    const n = f.byLocal.get(target);
    if (!n || n.name === 'svg' || n.base?.transform) return no('part');
    if (w.bindings.has(target)) return no('binding');
    if (w.controls.has(target)) return no('control');
    if (Object.keys(block.clips).some(c => c !== cid && inClip(c).has(target))) return no('clip');
  }
  return mouths.some(m => m.address === addr && mine.includes(m.target)) ? no('mouth') : { plan };
}
