// W-MOUNT-LIMIT (9.8): the checker estimates each scene's (and the shell's) filter surface from the files, as play
// measures it (src/limits-runtime.mjs filterSurface): the sum of the filter regions of every filtered element over the
// player box. A component used in a slot counts its own surface times the slot's share of the scene's area. Over the
// experience's filterSurface limit (4 by default, or as it raises it), play would refuse the mount with E-MOUNT-LIMIT;
// the checker warns first. It is an estimate: text and missing references are left out, as at play.
// W-BLUR-MOVING (6.2.1, a review finding: check.mjs --review): a blur filter drawn on or inside a part that moves
// (blurOnMovers), by more than a nudge. Phones redraw the blur on every frame the part moves, and the motion stutters.
import { parseXmlShared } from './xml-shared.mjs';
import { motionEntries } from '../src/physics.mjs';
import { filterSurface } from '../src/limits-runtime.mjs';
import { activeLimits, raisedLimits } from '../src/limits.mjs';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const parse = (text) => { try { return parseXmlShared(text); } catch { return null; } };
const vbArea = (root) => { const v = String(root?.attrs?.viewBox || '').trim().split(/[\s,]+/).map(Number); return v.length === 4 && v[2] > 0 && v[3] > 0 ? v[2] * v[3] : 0; };

// The surface of a block's drawing (its first frame), with its uses' surfaces in their slots. depth guards nesting.
function surface(entry, exp, frameText, depth = 0) {
  const root = parse(frameText);
  if (!root) return 0;
  let ratio = filterSurface(root).ratio;
  const area = vbArea(root);
  if (!area || depth > 4) return ratio;
  const slots = new Map();
  (function walk(n) { if (!n?.name) return; const s = n.attrs['data-hsvg-slot']; if (s && n.name === 'rect') slots.set(s, (Number(n.attrs.width) || 0) * (Number(n.attrs.height) || 0)); n.children.forEach(walk); })(root);
  for (const u of Array.isArray(entry.doc.uses) ? entry.doc.uses : []) {
    const def = exp.blocks?.[u?.use];
    const slot = slots.get(u?.into);
    const text = def && (def.drawings?.main?.text || Object.values(def.drawings || {})[0]?.text);
    if (!def || !slot || !text) continue;
    ratio += surface(def, exp, text, depth + 1) * (slot / area);
  }
  return ratio;
}

// Channels that move or reshape a part, so what it holds is drawn again each frame (opacity alone is left out). A
// range too small to see as motion (a nudge on a press: a move under 2% of the drawing, a turn or lean under 5 degrees,
// a scale under 0.05) is not counted; draw, line and wipe reshape at any size.
const MOVING = new Set(['move-x', 'move-y', 'rotate', 'scale', 'scale-x', 'scale-y', 'lean', 'draw', 'line', 'wipe']);
export const BLUR_MIN = { move: 0.02, turn: 5, scale: 0.05 };
const big = (e, side) => e.free || (e.channel.startsWith('move-') ? e.hi - e.lo >= BLUR_MIN.move * side : e.channel === 'rotate' || e.channel === 'lean' ? e.hi - e.lo >= BLUR_MIN.turn : e.channel.startsWith('scale') ? e.hi - e.lo >= BLUR_MIN.scale : true);
const styleFilter = (n) => /(?:^|;)\s*filter\s*:\s*([^;]+)/.exec(n.attrs.style || '')?.[1]?.trim();
// [{id, mover, channels, filter}]: each element that draws a blur (a <filter> with feGaussianBlur or feDropShadow, or a
// CSS blur()) while it is, or sits inside, a part that moves. A follower (data-hsvg-follow) moves with its leader.
export function blurOnMovers(root) {
  const out = [];
  const vb = String(root.attrs?.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
  const side = vb.length === 4 && vb.every(Number.isFinite) ? Math.max(vb[2], vb[3]) : 0;
  const movingChannels = (n) => (motionEntries(n.attrs?.['data-hsvg-motion']) || []).filter(e => MOVING.has(e.channel) && big(e, side)).map(e => e.channel);
  const byId = new Map();
  (function index(n) { if (!n.name) return; if (n.attrs.id) byId.set(n.attrs.id, n); n.children.forEach(index); })(root);
  const blurs = (f) => f?.name === 'filter' && (function has(x) {
    if (!x.name) return false;
    if (x.name === 'feGaussianBlur' && String(x.attrs.stdDeviation ?? '0').trim().split(/[\s,]+/).some(v => Number(v) > 0)) return true;
    if (x.name === 'feDropShadow' && String(x.attrs.stdDeviation ?? '2').trim().split(/[\s,]+/).some(v => Number(v) > 0)) return true;
    return x.children.some(has);
  })(f);
  const blurOf = (n) => {
    for (const v of [n.attrs.filter, styleFilter(n)]) {
      if (!v || v === 'none') continue;
      if (/\bblur\(/.test(v)) return 'blur()';
      const ref = /url\(\s*#([^)\s]+)\s*\)/.exec(v)?.[1];
      if (ref && blurs(byId.get(ref))) return `#${ref}`;
    }
    return null;
  };
  const parents = new Map();
  (function link(n, p) { if (!n.name) return; parents.set(n, p); n.children.forEach(c => link(c, n)); })(root, null);
  // The nearest part, from n up (through a follower's leader), that moves; null when none does.
  const moverOf = (n, seen = new Set()) => {
    for (let x = n; x && x !== root && !seen.has(x); x = parents.get(x)) {
      seen.add(x);
      if (movingChannels(x).length) return x;
      const lead = x.attrs['data-hsvg-follow'];
      if (lead) { const l = [...byId.values()].find(y => y.attrs.id === lead || y.attrs.id?.endsWith(`__${lead}`)); if (l) return moverOf(l, seen); }
    }
    return null;
  };
  const walk = (n) => {
    if (!n.name || ['defs', 'filter', 'clipPath', 'mask', 'symbol', 'pattern', 'marker'].includes(n.name)) return;
    const f = n !== root && blurOf(n);
    const m = f && moverOf(n);
    if (m) out.push({ id: n.attrs.id ?? null, tag: n.name, mover: m.attrs.id ?? null, channels: movingChannels(m), filter: f });
    n.children.forEach(walk);
  };
  walk(root);
  return out;
}

export function check(ctx) {
  const exp = ctx.experience;
  if (!exp) return;
  const limit = activeLimits(exp.raised ?? raisedLimits([exp.doc])).filterSurface;
  // A review finding (check.mjs --review): many drawings that check clean today would gain it.
  if (ctx.opts?.review === true) for (const o of [...Object.values(exp.scenes || {}), ...Object.values(exp.blocks || {}), ...(exp.shell ? [exp.shell] : [])]) {
    for (const d of Object.values(isObj(o.drawings) ? o.drawings : {})) {
      const root = typeof d?.text === 'string' ? parse(d.text) : null;
      if (!root) continue;
      for (const b of blurOnMovers(root)) {
        const what = b.id === b.mover ? `part ${b.mover}` : `${b.id ? b.id : `a <${b.tag}>`} inside part ${b.mover}`;
        ctx.report('W-BLUR-MOVING', d.file || o.file, b.id ?? b.mover ?? '', `${what} draws a blur (${b.filter}) and moves (${b.channels.join(', ')}): phones redraw the blur on every frame, and the motion stutters. Keep the blurred piece (a soft shadow) on a part that stays still, or draw the soft edge with a gradient instead of a filter (6.2.1)`);
      }
    }
  }
  const owners = [...Object.values(exp.scenes || {}), ...(exp.shell ? [exp.shell] : [])];
  for (const o of owners) {
    for (const [layout, d] of Object.entries(isObj(o.drawings) ? o.drawings : {})) {
      if (typeof d?.text !== 'string') continue;
      const r = surface(o, exp, d.text);
      if (r > limit) ctx.report('W-MOUNT-LIMIT', d.file || o.file, 'svg', `the filter surface of ${o.doc.id} (${layout}) is about ${r.toFixed(2)} times the player box, over the mount limit ${limit}; play would refuse it (E-MOUNT-LIMIT, 9.8)`);
    }
  }
}
