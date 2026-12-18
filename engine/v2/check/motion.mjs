// The motion capability's channels (6.7, capabilities/motion.json) and the points binding (6.8), as far as files show
// them. Per block and frame, for clip tracks and channel bindings on local targets:
// - route: the `route` key names a part drawn with data-hsvg-route (E-REF-UNKNOWN); the target has a placement point,
//   its data-hsvg-pivot (E-PIVOT);
// - morph: the target and the part named by `to` are <path> parts with the same commands and count of numbers
//   (E-TYPE);
// - fill, stroke: the target draws a paint of that kind that is not none (E-TYPE); a key or value written as a
//   string literal is a #rrggbb colour (E-TYPE);
// - dash: the target is a stroked shape or path (<path>, <circle>, <ellipse>, <line>, <polyline>, <polygon>, <rect>
//   with a stroke that is not none) that carries pathLength="1" (E-TYPE);
// - wipe: the target draws no clip-path of its own: the channel owns it (E-WRITER);
// - points: the target is a <polyline> and `area` names a drawn <rect> (E-PLACE).
// Per drawing, the motion bounds (6.2.1, W-MOTION-BOUNDS, a review finding: check.mjs --review): a part's ranges, as
// far as the block's writers use them, with those of the parts it moves with, must not carry it out of the viewBox or
// out of a clip above it (motionOutside, motionReach).
// Per file, the curve of a cubic-bezier() easing (6.7, E-RANGE): x1 and x2 in 0..1 and y1 and y2 in -4..4, as the
// array form's schema says; browsers refuse a curve whose x leaves 0..1 (badCurves).
// Per block, the idle jump (6.7, W-IDLE-JUMP, a review finding): a looping clip that starts on the block's entry and
// whose first frame moves a part more than 5% away from its drawn pose (idleJumps).
// The value types and ranges are checked with the formulas (formula/sites.mjs); needs by the schemas.
import { channelOf, wordOf, valueOf } from '../src/binding-words.mjs';
import { parseXmlShared } from './xml-shared.mjs';
import { isHex } from '../src/paint-channels.mjs';
import { resultLiterals, eachString } from './refs/walk.mjs';
import { optional } from './optional.mjs';
import { growthSites, growthOf } from './builtins.mjs';
import { parseMotion, motionEntries, markChannel } from '../src/physics.mjs';
import { IDENTITY, parseTransform, transformBox, emptyBox, addPoint, mul, apply } from './paint/geometry.mjs';
import { drawnBox } from './pivots.mjs';

// D39: an add-on channel's writer sets the part channels its manifest's onto lists; the engine keeps each inside the
// target part's drawn motion range. A part with no drawn range for a channel it would move is E-ADDON (opacity needs
// none: it stays 0..1).
const INNER = { x: 'translate-x', y: 'translate-y', rotate: 'rotate', scale: 'scale' };
function growthRanges(ctx, o, frames) {
  for (const g of growthSites(o.doc)) {
    if (g.slot !== 'paints') continue;
    const { decl } = growthOf(ctx.experience, g.value, 'paints');
    if (!decl) continue;
    const src = g.at[0] === 'bindings' ? o.doc.bindings[g.at[1]] : o.doc.clips[g.at[1]].tracks[g.at[3]];
    const path = g.at.map((k, i) => (typeof k === 'number' ? `[${k}]` : (i ? '.' : '') + k)).join('');
    for (const target of [src.target, ...(src.stagger?.targets || [])]) for (const f of frames) {
      const n = f.nodes.get(target);
      if (!n) continue;
      const have = parseMotion(n.attrs['data-hsvg-motion']);
      const free = String(n.attrs['data-hsvg-motion'] || '');
      for (const on of decl.onto) if (INNER[on] && !have[INNER[on]] && !new RegExp(`(^|;)\\s*${on === 'x' || on === 'y' ? 'translate' : on}[\\w-]*\\s+\\*`).test(free)) ctx.report('E-ADDON', o.file, path, `${g.value} sets ${on} on ${target}, which has no drawn ${on === 'x' || on === 'y' ? `translate-${on}` : on} range in layout ${f.layout}: draw one (data-hsvg-motion), so the engine keeps the add-on's writer inside it (D39)`);
    }
  }
}

// morph is the motion add-on's channel (D28): its shape check comes with the add-on's code. Without it (the core
// release) a morph needs an add-on the release does not hold, and check/index.mjs says so before this family runs.
const motionCode = await optional(new URL('../src/capabilities/motion.mjs', import.meta.url).href);
const morphMismatch = motionCode?.morphMismatch ?? (() => null);

const local = (t) => typeof t === 'string' && !/[./]/.test(t);

// [{layout, file, nodes: Map(localId -> node)}] for one block.
function frameNodes(o) {
  const ns = o.doc.id;
  const id = (x) => (x === ns ? x : x.startsWith(`${ns}__`) ? x.slice(ns.length + 2) : x);
  const out = [];
  for (const [layout, d] of Object.entries(o.drawings || {})) {
    let root;
    try { root = parseXmlShared(d.text); } catch { continue; }
    const nodes = new Map();
    const walk = (n, parent) => { if (!n.name) return; if (n.parent !== parent) n.parent = parent; if (n.attrs.id) nodes.set(id(n.attrs.id), n); n.children.forEach(c => walk(c, n)); };
    walk(root, null);
    out.push({ layout, file: d.file, nodes, root });
  }
  return out;
}
// A paint drawn on the part or, for a group, on what it holds.
function drawsPaint(n, kind) {
  const own = (x) => { const v = x.attrs[kind] ?? (/(?:^|;)\s*([a-z-]+)\s*:/.test(x.attrs.style || '') ? new RegExp(`(?:^|;)\\s*${kind}\\s*:\\s*([^;]+)`).exec(x.attrs.style)?.[1]?.trim() : undefined); return v !== undefined && v !== 'none'; };
  if (own(n)) return true;
  return n.name === 'g' && n.children.some(c => c.name && drawsPaint(c, kind));
}

const DASH_SHAPES = new Set(['path', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'rect']);
// The stroke a shape draws: its own, else one inherited from a group above it.
function strokeOf(n) {
  for (let x = n; x; x = x.parent) {
    const v = x.attrs?.stroke ?? new RegExp('(?:^|;)\\s*stroke\\s*:\\s*([^;]+)').exec(x.attrs?.style || '')?.[1]?.trim();
    if (v !== undefined) return v !== 'none';
  }
  return false;
}
// W-MOTION-BOUNDS (6.2.1): nothing leaves the stage at any frame. Each part's outline (the corners of what it draws) is
// swept by its own ranges and those of the parts above it (nesting is movement), around each one's pivot, and carried
// through each transform exactly, so a part that slides along a tilted group slides along the tilt. It is compared
// with the stage (a screen drawing's viewBox; a component's box is no stage) and with a clip drawn on a group above it
// (in that group's coordinates, swept by the motion below the group only). A cut counts by more than 1% of the
// drawing and more than 10% of the part's own size on that axis, only where the part crosses the edge inside the
// stage's span on the other axis (what passes the top edge far left of the stage is not seen), and only while part of
// the part stays in view. Art drawn past an edge on purpose (a
// bleed, a scrolling strip), what a clip hides at rest (an eyelid above the eye) and a part that can leave whole (an
// exit) are not judged on that axis. The sweep is an estimate: rotations of the corners, then scale, lean and moves. A
// part that spins (rotate *, or a range of a full turn or more: a wheel) is swept by the square around its pivot that
// its box fits in. Follow (6.2.1) and whole-component moves are not swept.
// A range is the room a part may use; the block's writers say what it does use (motionReach): a clip track with
// number keys reaches from its lowest key to its highest (and the drawn pose), a binding with a number its number. A
// channel no writer moves is not swept. A part named anywhere else in the block (a control, an add-on, a formula, an
// action, in quotes in a formula) or moved by a formula is swept by its whole range.
const r1 = (x) => Math.round(x * 10) / 10;
const MOVES = new Set(['move-x', 'move-y', 'rotate', 'scale', 'scale-x', 'scale-y', 'lean']);
const REST_OF = (ch) => (ch.startsWith('scale') ? 1 : 0);
const cornersOf = (b) => [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
const boxOfPoints = (pts) => { const b = emptyBox(); for (const [x, y] of pts) addPoint(b, x, y); return b; };
// The convex hull of points (monotone chain), in order round the outline.
function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const h = []; for (const q of list) { while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return half(p).concat(half([...p].reverse()));
}
// The part of a convex outline between lo and hi on one axis (0: x, 1: y).
function clipBand(poly, ax, lo, hi) {
  let p = poly;
  for (const [s, v] of [[1, lo], [-1, hi]]) {
    const inside = (q) => s * (q[ax] - v) >= 0;
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i]; const b = p[(i + 1) % p.length];
      if (inside(a)) out.push(a);
      if (inside(a) !== inside(b)) { const t = (v - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
    }
    p = out;
    if (!p.length) break;
  }
  return p;
}
// The writers of a block (its clips and bindings) as a reach: (local part id) -> null when the part's whole ranges
// count, else Map(channel -> {lo, hi} or 'any'); a channel missing from the map is not moved.
const QUIET = new Set(['opacity', 'fill', 'stroke', 'dash', 'wipe', 'look', 'stroke-width', 'morph']);
const PAINTS = new Set(['text', 'label', 'visible', 'variant', 'color', 'draw']);
export function motionReach(doc) {
  const reach = new Map(); const whole = new Set(); const named = new Set();
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : null);
  const write = (o, values, targets) => {
    const ch = channelOf(o); const mark = ch ? markChannel(ch) : null;
    for (const t of targets) {
      if (typeof t !== 'string') continue;
      if (mark && MOVES.has(mark)) {
        const m = reach.get(t) ?? new Map(); reach.set(t, m);
        const vs = values.map(num);
        const cur = m.get(mark);
        if (cur === 'any') continue;
        if (vs.some(v => v === null)) { m.set(mark, 'any'); continue; }
        const lo = Math.min(REST_OF(mark), ...vs, cur?.lo ?? Infinity); const hi = Math.max(REST_OF(mark), ...vs, cur?.hi ?? -Infinity);
        m.set(mark, { lo, hi });
      } else if (!QUIET.has(ch) && !(ch === null && PAINTS.has(wordOf(o)))) whole.add(t); // a route, a box scale, an add-on word
    }
  };
  // Every other place the block names a part: a whole string (a control's target, an add-on body), a name in quotes
  // inside a formula (physics.kick with body 'ball'), or a key. Words in sentences are not names.
  const names = (v, skip) => {
    if (typeof v === 'string') { named.add(v.trim()); for (const m of v.matchAll(/(['"])([A-Za-z_][A-Za-z0-9_-]*)\1/g)) named.add(m[2]); return; }
    if (Array.isArray(v)) { v.forEach(x => names(x)); return; }
    if (!v || typeof v !== 'object') return;
    for (const [k, x] of Object.entries(v)) { if (skip?.has(k)) continue; names(k); names(x); }
  };
  // Declarations hold data, never a part's name (a value's enum of words, an output's type).
  const DATA = new Set(['about', 'values', 'inputs', 'outputs']);
  const SKIP_TRACK = new Set(['target', 'stagger']); const SKIP_BINDING = new Set(['target']);
  for (const [k, v] of Object.entries(doc && typeof doc === 'object' ? doc : {})) {
    if (k === 'clips' && v && typeof v === 'object') {
      for (const [cid, clip] of Object.entries(v)) {
        names(cid);
        if (!clip || typeof clip !== 'object') continue;
        for (const [ck, cv] of Object.entries(clip)) {
          if (ck !== 'tracks' || !Array.isArray(cv)) { names(ck); names(cv); continue; }
          for (const t of cv) {
            if (!t || typeof t !== 'object') continue;
            names(t, SKIP_TRACK); names(t.stagger, new Set(['targets']));
            write(t, (Array.isArray(t.keys) ? t.keys : []).map(x => (Array.isArray(x) ? x[1] : null)), [t.target, ...(Array.isArray(t.stagger?.targets) ? t.stagger.targets : [])]);
          }
        }
      }
    } else if (k === 'bindings' && Array.isArray(v)) {
      for (const b of v) { if (!b || typeof b !== 'object') continue; names(b, SKIP_BINDING); write(b, [valueOf(b)], [b.target]); }
    } else if (!DATA.has(k)) { names(k); names(v); }
  }
  return (id) => (typeof id !== 'string' || named.has(id) || whole.has(id) ? null : reach.get(id) ?? new Map());
}
// A part's moves: its declared ranges, narrowed to what the block's writers reach (when reach knows the part).
function movesOf(n, reach, local = (x) => x) {
  const out = new Map();
  for (const e of motionEntries(n.attrs?.['data-hsvg-motion']) || []) if (MOVES.has(e.channel)) out.set(e.channel, e);
  const r = reach && out.size ? reach(local(n.attrs.id)) : null;
  if (!r) return out;
  for (const [ch, e] of out) {
    const w = r.get(ch);
    if (!w) out.delete(ch);
    else if (w !== 'any') { const lo = e.free ? w.lo : Math.max(e.lo, w.lo); const hi = e.free ? w.hi : Math.min(e.hi, w.hi); out.set(ch, { channel: ch, lo: lo <= hi ? lo : w.lo, hi: lo <= hi ? hi : w.hi }); }
  }
  return out;
}
// A swept region is a list of convex outlines (their union). A turn keeps one outline per 5 degrees of its range (and
// one at each end), so a long strip that tilts about its pivot stays narrow near the pivot; the hull of all the turned
// outlines would fill the wedge between them. Past REGION_MAX outlines, neighbours merge into their hull.
const REGION_MAX = 8;
const merged = (region, max = REGION_MAX) => { if (region.length <= max) return region; const k = Math.ceil(region.length / max); const out = []; for (let i = 0; i < region.length; i += k) out.push(hull(region.slice(i, i + k).flat())); return out; };
const each = (region, f) => region.map(f);
const turned = (pts, px, py, a) => { const t = a * Math.PI / 180; const c = Math.cos(t); const s = Math.sin(t); return pts.map(([x, y]) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]); };
// The region (in the coordinates n's children are drawn in) swept by n's moves m.
// [px, py]: n's pivot, or (a part that turns needs one, E-PIVOT) the centre of what it draws, else of box b.
function pivotOf(n, b) {
  const pv = String(n.attrs['data-hsvg-pivot'] ?? '').trim().split(/[\s,]+/).map(Number);
  if (pv.length === 2 && pv.every(Number.isFinite)) return pv;
  const d = drawnBox(n) ?? b;
  return [(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2];
}
const anglesOf = (rot) => { const steps = Math.max(1, Math.ceil((rot.hi - rot.lo) / 5)); return Array.from({ length: steps + 1 }, (_, i) => rot.lo + ((rot.hi - rot.lo) * i) / steps); };
const spins = (rot) => rot && (rot.free || rot.hi - rot.lo >= 360);
const scaleFactors = (m) => {
  const sc = m.get('scale'); const sx = m.get('scale-x'); const sy = m.get('scale-y');
  const factors = [];
  if (sc && !sx && !sy) factors.push([sc.lo, sc.lo], [sc.hi, sc.hi]);
  else if (sc || sx || sy) for (const fx of sx || sc ? [(sx ?? sc).lo, (sx ?? sc).hi] : [1]) for (const fy of sy || sc ? [(sy ?? sc).lo, (sy ?? sc).hi] : [1]) factors.push([fx, fy]);
  return factors;
};
// The box b swept by n's moves m around pivot [px, py], as a box: a quick bound that holds the exact sweep's region
// (the same angles, factors and moves on the box's corners), so a part whose bound stays on the stage needs no more.
function sweepBox(b, m, [px, py]) {
  const rot = m.get('rotate');
  if (spins(rot)) {
    const r = Math.max(Math.abs(b.x0 - px), Math.abs(b.x1 - px), Math.abs(b.y0 - py), Math.abs(b.y1 - py));
    b = { x0: Math.min(b.x0, px - r), y0: Math.min(b.y0, py - r), x1: Math.max(b.x1, px + r), y1: Math.max(b.y1, py + r) };
  } else if (rot) b = boxOfPoints(anglesOf(rot).flatMap(a => turned(cornersOf(b), px, py, a)));
  const factors = scaleFactors(m);
  if (factors.length) b = boxOfPoints(factors.flatMap(([fx, fy]) => cornersOf(b).map(([x, y]) => [px + (x - px) * fx, py + (y - py) * fy])));
  const lean = m.get('lean');
  if (lean) b = boxOfPoints([lean.lo, lean.hi].flatMap(a => cornersOf(b).map(([x, y]) => [x + Math.tan(a * Math.PI / 180) * (y - py), y])));
  const mx = m.get('move-x'); const my = m.get('move-y');
  return { x0: b.x0 + Math.min(0, mx?.lo ?? 0), x1: b.x1 + Math.max(0, mx?.hi ?? 0), y0: b.y0 + Math.min(0, my?.lo ?? 0), y1: b.y1 + Math.max(0, my?.hi ?? 0) };
}
function sweep(region, n, m, [px, py] = pivotOf(n, boxOfPoints(region.flat()))) {
  const b = boxOfPoints(region.flat());
  const rot = m.get('rotate');
  if (spins(rot)) {
    const r = Math.max(Math.abs(b.x0 - px), Math.abs(b.x1 - px), Math.abs(b.y0 - py), Math.abs(b.y1 - py));
    region = [cornersOf({ x0: Math.min(b.x0, px - r), y0: Math.min(b.y0, py - r), x1: Math.max(b.x1, px + r), y1: Math.max(b.y1, py + r) })];
  } else if (rot) {
    const angles = anglesOf(rot);
    region = merged(region, Math.max(1, Math.floor(REGION_MAX / angles.length))).flatMap(pts => angles.map(a => turned(pts, px, py, a)));
  }
  // A scale grows both axes together; scale-x and scale-y each their own.
  const factors = scaleFactors(m);
  if (factors.length) region = each(region, (pts) => { const out = []; for (const [fx, fy] of factors) for (const [x, y] of pts) out.push([px + (x - px) * fx, py + (y - py) * fy]); return hull(out); });
  const lean = m.get('lean');
  if (lean) region = each(region, (pts) => { const out = []; for (const a of [lean.lo, lean.hi]) for (const [x, y] of pts) out.push([x + Math.tan(a * Math.PI / 180) * (y - py), y]); return hull(out); });
  const mx = m.get('move-x'); const my = m.get('move-y');
  if (mx || my) region = each(region, (pts) => { const out = []; for (const dx of mx ? [mx.lo, mx.hi] : [0]) for (const dy of my ? [my.lo, my.hi] : [0]) for (const [x, y] of pts) out.push([x + dx, y + dy]); return hull(out); });
  return merged(region);
}
// A cut counts when it takes more than this share of the part's size on that axis (a sliver of a wide cloud layer at
// the edge is not seen).
const CUT = 0.1;
const EDGES = [['left', 'x0', -1], ['top', 'y0', -1], ['right', 'x1', 1], ['bottom', 'y1', 1]];
// How far `moving` passes each edge of `frame`: [{edge, by}] over tol. Only what passes an edge inside the frame's
// span on the other axis is seen cut off. A range that can take the whole part past the edge is an exit or a drag's
// room, made on purpose (confetti falls away, a card is dragged anywhere): only a part that stays partly in view while
// cut off is judged. A part drawn past either edge of an axis at rest is a strip that slides through the frame (a
// scrolling layer, a counter's digits behind a window): that axis is not judged.
// `slid` is the rest outline swept by the moves alone: the part leaves whole when they take it all past the edge
// (inside the frame's span on the other axis too).
function past(rest, moving, slid, frame, tol) {
  const out = [];
  const rb = boxOfPoints(rest.flat());
  const over = (b, k, s) => Math.max(0, s * (b[k] - frame[k]));
  for (const [edge, k, s] of EDGES) {
    const x = k[0] === 'x';
    if (over(rb, x ? 'x0' : 'y0', -1) > tol || over(rb, x ? 'x1' : 'y1', 1) > tol) continue;
    const size = x ? rb.x1 - rb.x0 : rb.y1 - rb.y0;
    const band = (region) => region.map(p => clipBand(p, x ? 1 : 0, x ? frame.y0 : frame.x0, x ? frame.y1 : frame.x1)).flat();
    const seen = band(moving);
    if (!seen.length) continue;
    const by = over(boxOfPoints(seen), k, s);
    const sb = boxOfPoints(band(slid));
    if (by > tol && by > CUT * size && over(sb, k, s) < size) out.push({ edge, by });
  }
  return out;
}
// [{id, moves, where, edges: [{edge, by}]}]: the parts whose motion carries them out of the viewBox or a clip above.
// A part under one that is already reported is not reported again. reach (motionReach) narrows each part's ranges to
// what its block's writers use; local maps a drawn id to the block's name for it.
export function motionOutside(root, reach = null, local = (x) => x) {
  const out = [];
  const vbv = String(root.attrs.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
  if (vbv.length !== 4 || !vbv.every(Number.isFinite) || vbv[2] <= 0 || vbv[3] <= 0) return out;
  const vb = { x0: vbv[0], y0: vbv[1], x1: vbv[0] + vbv[2], y1: vbv[1] + vbv[3] };
  const tol = 0.01 * Math.max(vbv[2], vbv[3]);
  // A screen drawing's viewBox is the stage. A component's is not: mounted in a slot, it draws past its box.
  const stage = root.attrs['data-hsvg-kind'] === 'screen';
  const byId = new Map();
  (function index(n) { if (!n.name) return; if (n.attrs.id) byId.set(n.attrs.id, n); n.children.forEach(index); })(root);
  const clipOf = (n) => {
    const ref = /^\s*url\(\s*#([^)\s]+)\s*\)\s*$/.exec(n.attrs['clip-path'] ?? '')?.[1];
    const c = ref && byId.get(ref);
    if (!c || c.name !== 'clipPath' || c.attrs.clipPathUnits === 'objectBoundingBox') return null;
    const b = drawnBox(c);
    return b ? transformBox(parseTransform(c.attrs.transform) ?? IDENTITY, b) : null;
  };
  const moves = new Map();
  const movesAt = (x) => { if (!moves.has(x)) moves.set(x, x === root ? new Map() : movesOf(x, reach, local)); return moves.get(x); };
  const walk = (n, chain) => {
    if (!n.name || n.name === 'defs' || n.name === 'clipPath' || n.name === 'mask' || n.name === 'symbol') return;
    const own = movesAt(n);
    if (own.size) {
      const box = drawnBox(n);
      const found = box && judge(n, box, chain);
      if (found) { out.push({ id: n.attrs.id ?? null, moves: n.attrs['data-hsvg-motion'], ...found }); return; }
    }
    n.children.forEach(c => walk(c, [n, ...chain]));
  };
  // The outline of box b of node n, swept by n and each node above it up to the root; the viewBox and each clip on
  // the way.
  const pivots = new Map();
  const pivotAt = (x, b) => { if (!pivots.has(x)) pivots.set(x, pivotOf(x, b)); return pivots.get(x); };
  const inside = (b, f) => b.x0 >= f.x0 - tol && b.y0 >= f.y0 - tol && b.x1 <= f.x1 + tol && b.y1 <= f.y1 + tol;
  // The quick bound first: a part whose swept box stays inside every clip on the way and the stage is not cut off.
  const quiet = (n, b, chain) => {
    for (const x of [n, ...chain]) {
      if (x === root) break;
      if (x !== n) { const c = clipOf(x); if (c && !inside(b, c)) return false; }
      const m = movesAt(x);
      if (m.size) b = sweepBox(b, m, pivotAt(x, b));
      b = transformBox(parseTransform(x.attrs.transform) ?? IDENTITY, b);
    }
    return !stage || inside(b, vb);
  };
  const judge = (n, b, chain) => {
    if (quiet(n, b, chain)) return null;
    let rest = [cornersOf(b)]; let moving = rest; let slid = rest;
    for (const x of [n, ...chain]) {
      if (x === root) break;
      if (x !== n) { const c = clipOf(x); if (c) { const e = past(rest, moving, slid, c, tol); if (e.length) return { where: `the clip of ${x.attrs.id ?? `<${x.name}>`}`, frame: c, edges: e }; } }
      const m = movesAt(x);
      if (m.size) { const pv = pivotAt(x, boxOfPoints(moving.flat())); moving = sweep(moving, x, m, pv); slid = sweep(slid, x, new Map([...m].filter(([k]) => k.startsWith('move-'))), pv); }
      const t = parseTransform(x.attrs.transform) ?? IDENTITY;
      const tf = (region) => region.map(pts => pts.map(([px, py]) => apply(t, px, py)));
      rest = tf(rest); moving = tf(moving); slid = tf(slid);
    }
    if (!stage) return null;
    const e = past(rest, moving, slid, vb, tol);
    return e.length ? { where: 'the viewBox', frame: vb, edges: e } : null;
  };
  walk(root, []);
  return out;
}

// ---- W-IDLE-JUMP (6.7) ----
// A looping clip that starts when its block is entered (a `play` in the block's `entry`, or in the entry of a
// machine's initial states) is the block's idle motion. The page first shows the drawing as it is drawn (the still);
// when the player takes over, each track holds its first key. A first key away from the drawn pose makes the picture
// jump. How far counts: the part's box corners move more than IDLE_JUMP of its size (its longer side) and more than
// 0.5% of the drawing's viewBox, or its opacity or drawn share changes by more than IDLE_JUMP, or another variant shows.
export const IDLE_JUMP = 0.05;
// The drawn (rest) value of each channel a clip can start away from. Colours, routes, wipes, morphs and line widths
// are not judged.
const REST = { 'translate-x': 0, 'translate-y': 0, rotate: 0, skew: 0, scale: 1, 'scale-x': 1, 'scale-y': 1, dash: 1 };
const GEOMETRY = new Set(['translate-x', 'translate-y', 'rotate', 'skew', 'scale', 'scale-x', 'scale-y']);

// The clips a block plays when it is entered: its own entry list and the entry of each machine's initial states.
export function entryClips(doc) {
  const out = new Set();
  const list = (arr) => { if (Array.isArray(arr)) for (const a of arr) { if (!a || typeof a !== 'object') continue; if (typeof a.play === 'string') out.add(a.play); list(a.then); list(a.else); } };
  list(doc?.entry);
  const machines = Array.isArray(doc?.machines) ? doc.machines : Object.values(doc?.machines && typeof doc.machines === 'object' ? doc.machines : {});
  for (const m of machines) {
    if (!m || typeof m !== 'object') continue;
    list(m.entry);
    for (let n = m, k = 0; typeof n?.initial === 'string' && n.states?.[n.initial] && k < 64; k++) { n = n.states[n.initial]; list(n?.entry); }
  }
  return out;
}
// A key's value as a literal: a number, a text in quotes (a variant's name), or undefined for any other formula.
function literal(v) {
  if (typeof v === 'number') return v;
  if (typeof v !== 'string') return undefined;
  if (v.trim() !== '' && Number.isFinite(Number(v))) return Number(v);
  const lits = resultLiterals(v);
  return lits && lits.length === 1 && /^\s*(['"]).*\1\s*$/.test(v) ? lits[0] : undefined;
}
function drawnOpacity(n) {
  const s = /(?:^|;)\s*opacity\s*:\s*([^;]+)/.exec(n.attrs.style || '')?.[1] ?? n.attrs.opacity;
  const v = parseFloat(s);
  return Number.isFinite(v) ? v : 1;
}
const hidden = (c) => c.attrs.display === 'none' || /(?:^|;)\s*display\s*:\s*none/.test(c.attrs.style || '');
const shownVariant = (n) => n.children.find(c => c.name && 'data-hsvg-variant' in c.attrs && !hidden(c))?.attrs['data-hsvg-variant'];

// Whether the still shows part n: no display none, visibility hidden or opacity 0 on it or above it, and, in a screen
// drawing, its box (through every transform above it) reaches into the viewBox. A part no one sees at rest (confetti
// waiting above the stage, a hidden card) cannot jump when its clip starts.
const parentsOf = new WeakMap();
function seenAtRest(n, root) {
  let up = parentsOf.get(root);
  if (!up) { up = new Map(); (function link(x, p) { if (!x.name) return; up.set(x, p); x.children.forEach(c => link(c, x)); })(root, null); parentsOf.set(root, up); }
  const style = (x, k) => new RegExp(`(?:^|;)\\s*${k}\\s*:\\s*([^;]+)`).exec(x.attrs.style || '')?.[1]?.trim() ?? x.attrs[k];
  let m = IDENTITY;
  for (let x = n; x && x !== root; x = up.get(x)) {
    if (style(x, 'display') === 'none' || style(x, 'visibility') === 'hidden' || parseFloat(style(x, 'opacity')) === 0) return false;
    m = mul(parseTransform(x.attrs.transform) ?? IDENTITY, m);
  }
  if (root?.attrs?.['data-hsvg-kind'] !== 'screen') return true;
  const vb = String(root.attrs.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
  const b = drawnBox(n);
  if (!b || vb.length !== 4 || !vb.every(Number.isFinite)) return true;
  const t = transformBox(m, b);
  return t.x1 > vb[0] && t.y1 > vb[1] && t.x0 < vb[0] + vb[2] && t.y0 < vb[1] + vb[3];
}

// [{clip, target, path, share, starts: [[channel, first, rest]]}]: each part a looping entry clip moves away from its
// drawn pose in its first frame, by more than `jump` (the largest over the frames). Parts the still does not show are
// left out (seenAtRest). frames: [{root, nodes: Map(id -> node)}].
export function idleJumps(doc, frames, jump = IDLE_JUMP) {
  const out = [];
  const plays = entryClips(doc);
  for (const [cid, clip] of Object.entries(doc?.clips && typeof doc.clips === 'object' ? doc.clips : {})) {
    if (!plays.has(cid) || !clip || typeof clip !== 'object') continue;
    if (!(clip.loop === true || (typeof clip.loop === 'number' && clip.loop > 1))) continue;
    // Per target: the first value of each channel, and the path of its first track.
    const firsts = new Map();
    (Array.isArray(clip.tracks) ? clip.tracks : []).forEach((t, i) => {
      if (!t || typeof t !== 'object' || !Array.isArray(t.keys) || !Array.isArray(t.keys[0])) return;
      const ch = channelOf(t);
      if (!(ch in REST) && ch !== 'opacity' && ch !== 'look') return;
      const v = literal(t.keys[0][1]);
      if (v === undefined || (ch === 'look') !== (typeof v === 'string')) return;
      for (const target of [t.target, ...(Array.isArray(t.stagger?.targets) ? t.stagger.targets : [])]) {
        if (!local(target)) continue;
        const e = firsts.get(target) ?? { path: `/clips/${cid}/tracks/${i}`, ch: {} };
        if (!(ch in e.ch)) e.ch[ch] = v;
        firsts.set(target, e);
      }
    });
    for (const [target, e] of firsts) {
      let worst = null;
      for (const f of frames) {
        const n = f.nodes.get(target);
        if (!n || !seenAtRest(n, f.root)) continue;
        const starts = []; let share = 0;
        const c = e.ch;
        if (Object.keys(c).some(k => GEOMETRY.has(k))) {
          const b = drawnBox(n);
          if (b) {
            const [px, py] = String(n.attrs['data-hsvg-pivot'] ?? '0 0').trim().split(/[\s,]+/).map(Number).map(x => (Number.isFinite(x) ? x : 0));
            const r = ((c.rotate ?? 0) * Math.PI) / 180; const k = Math.tan(((c.skew ?? 0) * Math.PI) / 180);
            const sx = c.scale ?? c['scale-x'] ?? 1; const sy = c.scale ?? c['scale-y'] ?? 1;
            let m = [1, 0, 0, 1, (c['translate-x'] ?? 0) + px, (c['translate-y'] ?? 0) + py];
            m = mul(m, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
            m = mul(m, [1, 0, k, 1, 0, 0]);
            m = mul(m, [sx, 0, 0, sy, -sx * px, -sy * py]);
            let d = 0;
            for (const [x, y] of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) { const [x2, y2] = apply(m, x, y); d = Math.max(d, Math.hypot(x2 - x, y2 - y)); }
            const size = Math.max(b.x1 - b.x0, b.y1 - b.y0);
            const vb = String(f.root?.attrs?.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
            const floor = vb.length === 4 && vb.every(Number.isFinite) ? 0.005 * Math.max(vb[2], vb[3]) : 0;
            if (size > 0 && d > floor) share = Math.max(share, d / size);
            for (const ch of Object.keys(c)) if (GEOMETRY.has(ch) && c[ch] !== REST[ch]) starts.push([ch, c[ch], REST[ch]]);
          }
        }
        if ('opacity' in c) { const rest = drawnOpacity(n); share = Math.max(share, Math.abs(c.opacity - rest)); if (c.opacity !== rest) starts.push(['opacity', c.opacity, rest]); }
        if ('dash' in c) { share = Math.max(share, Math.abs(c.dash - 1)); if (c.dash !== 1) starts.push(['dash', c.dash, 1]); }
        if ('look' in c) { const rest = shownVariant(n); if (rest !== undefined && rest !== c.look) { share = 1; starts.push(['look', c.look, rest]); } }
        if (share > jump && (!worst || share > worst.share)) worst = { share, starts };
      }
      if (worst) out.push({ clip: cid, target, path: e.path, share: worst.share, starts: worst.starts });
    }
  }
  return out;
}

// [{path, text, why}]: each cubic-bezier() easing string in doc whose numbers leave the curve's bounds (6.7): x1 and
// x2 in 0..1 (time runs forward; a browser refuses the curve), y1 and y2 in -4..4.
const CURVE = /^\s*cubic-bezier\(([^)]*)\)\s*$/;
export function badCurves(doc) {
  const out = [];
  eachString(doc, (text, path) => {
    const m = CURVE.exec(text);
    if (!m) return;
    const n = m[1].split(',').map(x => Number(x.trim()));
    if (n.length !== 4 || !n.every(Number.isFinite)) return; // the schema's pattern reports it
    const why = [];
    [['x1', n[0], 0, 1], ['y1', n[1], -4, 4], ['x2', n[2], 0, 1], ['y2', n[3], -4, 4]].forEach(([k, v, lo, hi]) => { if (v < lo || v > hi) why.push(`${k} ${v} is outside ${lo}..${hi}`); });
    if (why.length) out.push({ path, text: text.trim(), why });
  });
  return out;
}

export function check(ctx) {
  const { experience: exp, report } = ctx;
  const owners = [...Object.values(exp.scenes), ...Object.values(exp.blocks)];
  if (exp.shell) owners.push(exp.shell);
  for (const o of [{ file: exp.file, doc: exp.doc }, ...owners]) {
    for (const c of badCurves(o.doc)) report('E-RANGE', o.file, c.path, `easing ${c.text}: ${c.why.join(', ')}. A cubic-bezier() easing takes x1 and x2 in 0..1 (browsers refuse any other) and y1 and y2 in -4..4 (6.7)`);
  }
  for (const o of owners) {
    const doc = o.doc;
    const frames = frameNodes(o);
    growthRanges(ctx, o, frames);
    // A review finding (check.mjs --review): many drawings that check clean today would gain it.
    const reach = ctx.opts?.review === true ? motionReach(doc) : null;
    const strip = (x) => (typeof x === 'string' && x.startsWith(`${doc.id}__`) ? x.slice(doc.id.length + 2) : x);
    if (reach) for (const d of Object.values(o.drawings || {})) {
      let root; try { root = parseXmlShared(d.text); } catch { continue; }
      for (const p of motionOutside(root, reach, strip)) {
        const edges = p.edges.map(e => `${r1(e.by)} past the ${e.edge} edge`).join(', ');
        report('W-MOTION-BOUNDS', d.file, p.id ?? '', `part ${p.id ?? '(no id)'}: its motion (${p.moves}), with the parts it moves with, can carry it ${edges} of ${p.where} (${r1(p.frame.x0)} ${r1(p.frame.y0)} to ${r1(p.frame.x1)} ${r1(p.frame.y1)}), so it is cut off at some frames; narrow the range, move the part inward, or give the stage more room (6.2.1)`);
      }
    }
    // A review finding too: many sample scenes start their loops away from the drawing (6.7).
    if (ctx.opts?.review === true) for (const j of idleJumps(doc, frames)) {
      const said = j.starts.map(([ch, first, rest]) => `${ch === 'look' ? 'variant' : markChannel(ch)} ${typeof first === 'string' ? `'${first}'` : r1(first)} (drawn ${typeof rest === 'string' ? `'${rest}'` : r1(rest)})`).join(', ');
      report('W-IDLE-JUMP', o.file, j.path, `clip ${j.clip} loops from the block's entry, and its first frame moves ${j.target} ${j.share >= 1 ? 'more than its own size' : `about ${Math.round(j.share * 100)}%`} away from the drawn pose: ${said}. The page shows the drawing first, so the part jumps when the clip starts; start the clip at the drawn pose, or draw the part as the clip starts it (6.7)`);
    }
    const writers = [];
    for (const [cid, clip] of Object.entries(doc.clips || {})) {
      (Array.isArray(clip?.tracks) ? clip.tracks : []).forEach((t, i) => {
        if (!t || typeof t !== 'object') return;
        for (const target of [t.target, ...(t.stagger?.targets || [])]) writers.push({ src: t, target, path: `/clips/${cid}/tracks/${i}`, what: `clip ${cid}, track ${t.id ?? `#${i}`}`, values: (t.keys || []).map((k, j) => [`/keys/${j}/1`, Array.isArray(k) ? k[1] : undefined]) });
      });
    }
    (Array.isArray(doc.bindings) ? doc.bindings : []).forEach((b, i) => {
      if (!b || typeof b !== 'object') return;
      if (channelOf(b)) writers.push({ src: b, target: b.target, path: `/bindings/${i}`, what: `binding ${b.id ?? `#${i}`}`, values: [[`/${wordOf(b)}`, valueOf(b)]] });
      if (b.draw !== undefined && b.as === 'points' && local(b.target)) {
        for (const f of frames) {
          const n = f.nodes.get(b.target); const a = f.nodes.get(b.area);
          if (n && n.name !== 'polyline') report('E-PLACE', o.file, `/bindings/${i}/target`, `binding ${b.id ?? `#${i}`}: a points binding draws a <polyline>; ${b.target} is a <${n.name}> in layout ${f.layout} (6.8)`);
          if (n && a?.name !== 'rect') report('E-PLACE', o.file, `/bindings/${i}/area`, `binding ${b.id ?? `#${i}`}: the area ${b.area} is ${a ? `a <${a.name}>` : 'not drawn'} in layout ${f.layout}; it must be a drawn <rect> (6.8)`);
        }
      }
    });
    for (const w of writers) {
      const ch = channelOf(w.src);
      if (!['route', 'morph', 'fill', 'stroke', 'dash', 'wipe'].includes(ch) || !local(w.target)) continue;
      if (ch === 'fill' || ch === 'stroke') {
        // Every text the formula can give (each branch of a conditional) is #rrggbb: a theme role here faults while
        // playing. A theme role goes through color as marked and a colour mark (6.8, 6.2.3).
        for (const [p, v] of w.values) {
          const lit = typeof v === 'string' ? (resultLiterals(v) || []).find(x => !isHex(x)) ?? null : null;
          if (lit === null && (v === undefined || typeof v === 'string')) continue;
          const role = lit !== null && !lit.startsWith('#') ? `. For a theme role, use color as marked (the default: leave out "as") with a colour mark on the part, data-hsvg-color="${ch}:${lit}"` : '';
          report('E-TYPE', o.file, `${w.path}${p}`, `${w.what}: a ${ch} value is a #rrggbb colour, not ${JSON.stringify(lit ?? v)}${role}; else write a #rrggbb value, such as '#5a3a30' (6.7, 6.8)`);
        }
      }
      for (const f of frames) {
        const n = f.nodes.get(w.target);
        if (!n) continue; // the target check reports a missing part
        if (ch === 'wipe') {
          if (n.attrs['clip-path'] !== undefined) report('E-WRITER', o.file, `${w.path}/target`, `${w.what}: the wipe channel owns the clip path of ${w.target}, which draws its own clip-path in layout ${f.layout}; clip a group inside it instead (6.7, 9.3)`);
        } else if (ch === 'dash') {
          const why = !DASH_SHAPES.has(n.name) ? `${w.target} is a <${n.name}>` : !strokeOf(n) ? `${w.target} has no stroke` : n.attrs.pathLength !== '1' ? `${w.target} has no pathLength="1"` : null;
          if (why) report('E-TYPE', o.file, `${w.path}/target`, `${w.what}: draw paints a share of a stroked shape or path that carries pathLength="1"; ${why} in layout ${f.layout} (6.7)`);
        } else if (ch === 'route') {
          const r = f.nodes.get(w.src.route);
          if (!r || r.attrs['data-hsvg-route'] === undefined || !['path', 'line', 'polyline'].includes(r.name)) report('E-REF-UNKNOWN', o.file, `${w.path}/route`, `${w.what}: ${w.src.route} is not a drawn route (data-hsvg-route on a <path>, <line> or <polyline>) in layout ${f.layout} (6.7)`);
          if (n.attrs['data-hsvg-pivot'] === undefined) report('E-PIVOT', o.file, `${w.path}/target`, `${w.what}: ${w.target} follows a route by its placement point; give it data-hsvg-pivot (6.2.1) in layout ${f.layout}`);
        } else if (ch === 'morph') {
          const to = f.nodes.get(w.src.to);
          const why = n.name !== 'path' ? `${w.target} is a <${n.name}>` : !to ? `${w.src.to} is not drawn` : to.name !== 'path' ? `${w.src.to} is a <${to.name}>` : morphMismatch(n.attrs.d, to.attrs.d);
          if (why) report('E-TYPE', o.file, `${w.path}/to`, `${w.what}: morph needs two <path> parts with the same commands; ${why} in layout ${f.layout} (6.7)`);
        } else if (!drawsPaint(n, ch)) report('E-TYPE', o.file, `${w.path}/target`, `${w.what}: ${w.target} draws no ${ch} (or none) in layout ${f.layout}; a ${ch} channel blends a drawn paint (6.7)`);
      }
    }
  }
}
