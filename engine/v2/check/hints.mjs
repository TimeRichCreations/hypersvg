// Hints: findings that point to a simpler or safer way to write something. A hint never fails a check: the checker
// returns hints apart from its findings (checkExperience(...).hints), check.mjs prints them as HINT lines, and they
// never change the exit code. Their codes start with H- and have the severity `hint` in spec/2.0/errors.json.
//
//   H-FORMULA-REPEATED  the same formula, of some size, in three or more bindings of one block: name it once in
//                       `computed` (5.2). One hint per formula, naming every binding.
//   H-COLOR-ROLE-FAINT  a host colour role (accent, accent-2) that paints almost nothing at rest: its parts are faint,
//                       tiny or hidden in the resting pose, and no other variant (6.2.4) draws it large, so a host's
//                       colour barely shows (6.2.3, 7.7.1). A stroke counts its width times its length.
//
// The interlock hint (H-INTERLOCK-PATH) is in interlock.mjs.
import { parse } from '../src/formula.mjs';
import { blockSites, siteTrees } from './formula/sites.mjs';
import { parseXmlShared } from './xml-shared.mjs';
import { IDENTITY, mul, apply, parseTransform, shapeBox, transformBox, isEmpty, scaleOf } from './paint/geometry.mjs';

// ---------- H-FORMULA-REPEATED ----------

// A formula worth a name: one that computes something (an operator, a call or a choice), not a bare name or literal.
const computes = (n) => !!n && typeof n === 'object' && (['bin', 'un', 'call', 'if'].includes(n.k) || Object.values(n).some(v => (Array.isArray(v) ? v.some(computes) : computes(v))));
// A flip of one name (!open) or one active() call reads one thing: nothing in it can drift.
const single = (t) => (t.k === 'un' && t.v?.k === 'name') || (t.k === 'call' && t.f === 'active');
// The size of a formula: its operators, calls, names and literals. A small one (current === 0) reads as easily as a
// name, and two copies are often a part and its twin (a text and its label): the hint waits for three.
export const MIN_COPIES = 3;
export const MIN_SIZE = 5;
const size = (n) => (Array.isArray(n) ? n.reduce((x, v) => x + size(v), 0) : n && typeof n === 'object' ? (n.k ? 1 : 0) + Object.values(n).reduce((x, v) => x + size(v), 0) : 0);
const canon = (t) => (computes(t) && !single(t) && size(t) >= MIN_SIZE ? JSON.stringify(t) : null);

export function repeatedFormulas(doc) {
  const groups = new Map(); // canonical -> {src, sites: [{path, binding}]}
  let sites = [];
  try { sites = blockSites(doc, { experience: doc.kind === 'experience' }); } catch { return []; }
  for (const s of sites) {
    const m = /^\/bindings\/(\d+)\//.exec(s.path);
    if (!m || typeof s.src !== 'string') continue;
    for (const f of siteTrees(s)) {
      const k = canon(f.tree);
      if (!k) continue;
      if (!groups.has(k)) groups.set(k, { src: f.src, sites: [] });
      groups.get(k).sites.push({ path: s.path, binding: Number(m[1]) });
    }
  }
  const named = new Map();
  for (const [name, f] of Object.entries(doc.computed || {})) { let k = null; try { k = typeof f === 'string' ? canon(parse(f.trim())) : null; } catch { /* the formula family reports it */ } if (k && !named.has(k)) named.set(k, name); }
  const out = [];
  for (const [k, g] of groups) {
    const bindings = [...new Set(g.sites.map(s => s.binding))];
    if (bindings.length < MIN_COPIES) continue;
    const names = bindings.map(i => doc.bindings[i]?.id ?? `bindings[${i}]`);
    out.push({ path: g.sites[0].path, src: g.src, names, computed: named.get(k) ?? null });
  }
  return out;
}

// ---------- H-COLOR-ROLE-FAINT ----------

// The host colour roles this hint looks at: the colours a host passes for its brand (7.7.1).
export const HOST_ROLES = ['accent', 'accent-2'];
// A role barely shows when what it paints at rest, weighted by opacity, is under 1% of the drawing's area.
export const SHOWS_SHARE = 0.01;
// A part is faint under this opacity, and tiny under this share of the drawing.
export const FAINT = 0.35;
export const TINY = 0.002;

const SKIP = new Set(['defs', 'symbol', 'clipPath', 'mask', 'filter', 'marker', 'pattern', 'linearGradient', 'radialGradient', 'title', 'desc', 'metadata', 'style', 'script']);
const styleOf = (s) => { const out = {}; for (const part of String(s ?? '').split(';')) { const i = part.indexOf(':'); if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim(); } return out; };
const num = (v, d) => { const x = parseFloat(v); return Number.isFinite(x) ? x : d; };
const share = (v) => { const s = String(v ?? '').trim(); const x = parseFloat(s); return Number.isFinite(x) ? (s.endsWith('%') ? x / 100 : x) : 1; };
// A colour mark (6.2.3): a bare role is the fill; "fill:a stroke:b" names each.
function rolesOf(v) {
  if (typeof v !== 'string' || !v.trim()) return null;
  const out = {};
  for (const w of v.trim().split(/\s+/)) { const m = /^(fill|stroke):(.+)$/.exec(w); if (m) out[m[1]] = m[2]; else out.fill = w; }
  return out;
}
const viewArea = (root) => {
  const v = String(root.attrs.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
  if (v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0) return v[2] * v[3];
  const w = num(root.attrs.width, 0); const h = num(root.attrs.height, 0);
  return w > 0 && h > 0 ? w * h : 0;
};

// The length a stroke runs along, in the drawing's units: exact for a line, a polyline and a polygon; the box's
// outline for the rest (a level path's box has no height, so the area below also caps it).
function strokeLength(name, attrs, m, b) {
  if (name === 'line') { const [x1, y1] = apply(m, num(attrs.x1, 0), num(attrs.y1, 0)); const [x2, y2] = apply(m, num(attrs.x2, 0), num(attrs.y2, 0)); return Math.hypot(x2 - x1, y2 - y1); }
  if (name === 'polyline' || name === 'polygon') {
    const v = String(attrs.points ?? '').trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const pts = []; for (let i = 0; i + 1 < v.length; i += 2) pts.push(apply(m, v[i], v[i + 1]));
    if (name === 'polygon' && pts.length > 2) pts.push(pts[0]);
    let n = 0; for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return n;
  }
  const w = b.x1 - b.x0; const h = b.y1 - b.y0;
  return name === 'circle' || name === 'ellipse' ? (Math.PI * (w + h)) / 2 : 2 * (w + h);
}

// What each host colour role paints in one drawing: {role: [{id, area, alpha, hidden, variant}]}, area a share of the
// drawing. `variant` names the variant (6.2.4) the paint is drawn in when that is not the rest variant: it shows when
// a binding or an interaction chooses it, not at rest.
export function rolePaint(root, local = (id) => id) {
  const total = viewArea(root);
  if (!total) return {};
  const ids = new Map();
  const index = (n) => { if (!n.name) return; if (n.attrs.id) ids.set(n.attrs.id, n); n.children.forEach(index); };
  index(root);
  const out = {};
  const walk = (n, ctm, inh, depth) => {
    if (!n.name || SKIP.has(n.name) || depth > 40) return;
    const st = styleOf(n.attrs.style);
    const get = (k) => st[k] ?? n.attrs[k];
    const s = { ...inh };
    const own = rolesOf(n.attrs['data-hsvg-color']);
    for (const p of ['fill', 'stroke']) {
      const v = get(p);
      if (own?.[p]) s[`${p}Role`] = own[p];
      else if (v !== undefined) s[`${p}Role`] = null; // its own paint keeps it (6.2.3)
      if (v !== undefined) s[p] = v;
    }
    for (const p of ['fill-opacity', 'stroke-opacity', 'stroke-width', 'font-size']) if (get(p) !== undefined) s[p] = get(p);
    if (get('visibility') !== undefined) s.visibility = get('visibility');
    s.alpha = inh.alpha * Math.max(0, Math.min(1, share(get('opacity') ?? 1)));
    const variant = n.attrs['data-hsvg-variant'];
    if (variant && get('display') === 'none' && !inh.hidden && !inh.variant) s.variant = String(variant);
    else if (get('display') === 'none') s.hidden = 'display none';
    else if (s.visibility === 'hidden' || s.visibility === 'collapse') s.hidden = 'visibility hidden';
    else if (s.alpha === 0 && !inh.hidden) s.hidden = 'opacity 0';
    if (n.attrs.id) s.id = local(n.attrs.id);
    const m = mul(ctm, parseTransform(n.attrs.transform) ?? IDENTITY);
    if (n.name === 'use') {
      const t = ids.get(String(n.attrs.href ?? n.attrs['xlink:href'] ?? '').replace(/^#/, ''));
      if (t) walk(t, mul(m, [1, 0, 0, 1, num(n.attrs.x, 0), num(n.attrs.y, 0)]), s, depth + 1);
      return;
    }
    let box = shapeBox(n.name, n.attrs);
    if (!box && n.name === 'text') {
      const text = (function t(x) { return x.name ? x.children.map(t).join('') : x.text || ''; })(n).trim();
      const fs = num(s['font-size'], 16); const x = num(String(n.attrs.x ?? '0').split(/[\s,]+/)[0], 0); const y = num(String(n.attrs.y ?? '0').split(/[\s,]+/)[0], 0);
      if (text) box = { x0: x, y0: y - fs, x1: x + fs * 0.55 * text.length, y1: y };
    }
    if (box && !isEmpty(box)) {
      const b = transformBox(m, box);
      const area = Math.max(0, (b.x1 - b.x0) * (b.y1 - b.y0)) / total;
      for (const p of ['fill', 'stroke']) {
        const role = s[`${p}Role`];
        if (!role || !HOST_ROLES.includes(role)) continue;
        const paint = s[p] ?? (p === 'fill' ? 'black' : 'none');
        if (paint === 'none' || (p === 'fill' && n.name === 'line')) continue;
        let a = area;
        if (p === 'stroke') {
          // Width times length, at most the box grown by the stroke: a straight line has a box of no area.
          const w = num(s['stroke-width'], 1) * scaleOf(m);
          a = Math.min((b.x1 - b.x0 + w) * (b.y1 - b.y0 + w), strokeLength(n.name, n.attrs, m, b) * w) / total;
        }
        (out[role] ??= []).push({ id: s.id ?? n.name, area: a, alpha: s.alpha * Math.max(0, Math.min(1, share(s[`${p}-opacity`] ?? 1))), hidden: s.hidden ?? null, variant: s.variant ?? null });
      }
    }
    if (n.name !== 'text') for (const c of n.children) walk(c, m, s, depth + 1);
  };
  walk(root, IDENTITY, { alpha: 1, hidden: null, variant: null }, 0);
  return out;
}

const pct = (x) => (x <= 0 ? '0%' : `${x < 0.001 ? (x * 100).toFixed(2) : (x * 100).toFixed(1)}%`);
// The hints of one drawing: [{role, shows, why: [text]}]. A role barely shows when what it paints at rest, plus the
// most each part paints in one of its other variants (a chip's `selected`, a button's `focus`), is under SHOWS_SHARE:
// a role drawn large in a variant shows whenever that variant is chosen.
export function faintRoles(root, local) {
  const out = [];
  for (const [role, items] of Object.entries(rolePaint(root, local))) {
    const seen = (x) => (x.hidden ? 0 : x.area * x.alpha);
    const shows = items.reduce((n, x) => n + (x.variant ? 0 : seen(x)), 0);
    const inVariant = new Map(); // part -> variant -> what it paints there
    for (const x of items) if (x.variant) { const v = inVariant.get(x.id) ?? new Map(); v.set(x.variant, (v.get(x.variant) ?? 0) + seen(x)); inVariant.set(x.id, v); }
    const chosen = [...inVariant.values()].reduce((n, v) => n + Math.max(...v.values()), 0);
    if (shows + chosen >= SHOWS_SHARE) continue;
    const parts = new Map();
    for (const x of items) {
      const p = parts.get(x.id) ?? { id: x.id, area: 0, alpha: 0, hidden: null, rest: false, shown: false, variants: [] };
      p.area += x.area; p.alpha = Math.max(p.alpha, x.alpha);
      if (x.variant) { if (!p.variants.includes(x.variant)) p.variants.push(x.variant); } else { p.rest = true; if (x.hidden) p.hidden ??= x.hidden; else p.shown = true; }
      parts.set(x.id, p);
    }
    const what = (p) => (p.alpha < FAINT ? `faint (opacity ${p.alpha.toFixed(2)})` : p.area < TINY ? `tiny (${pct(p.area)} of the drawing)` : `(${pct(p.area)} of the drawing)`);
    const why = [...parts.values()].slice(0, 6).map(p => (!p.rest ? `${p.id} only in its ${p.variants.join(', ')} variant${p.variants.length > 1 ? 's' : ''}${what(p).startsWith('(') ? ' ' : ', '}${what(p)}` : !p.shown ? `${p.id} hidden at rest (${p.hidden})` : `${p.id} ${what(p)}`));
    if (parts.size > 6) why.push(`${parts.size - 6} more`);
    out.push({ role, shows, why });
  }
  return out;
}

export function check(ctx) {
  const hint = ctx.hint ?? (() => {});
  const exp = ctx.experience;
  const docs = [exp, exp.shell, ...Object.values(exp.scenes || {}), ...Object.values(exp.blocks || {})].filter(e => e?.doc);
  const seen = new Set();
  for (const o of docs) {
    for (const r of repeatedFormulas(o.doc)) {
      const name = r.computed ? `it is already the computed value ${r.computed}: read ${r.computed} there` : 'give it a name in computed and read that name there';
      hint('H-FORMULA-REPEATED', o.file, r.path, `the formula ${JSON.stringify(r.src)} is written in ${r.names.length} bindings (${r.names.join(', ')}): ${name}, so the copies cannot drift apart (5.2)`);
    }
    const ns = o.doc.id;
    const local = (id) => (id === ns ? id : String(id).startsWith(`${ns}__`) ? id.slice(ns.length + 2) : id);
    for (const d of Object.values(o.drawings || {})) {
      if (!d?.file || seen.has(d.file) || typeof d.text !== 'string') continue;
      seen.add(d.file);
      let root;
      try { root = parseXmlShared(d.text); } catch { continue; }
      for (const f of faintRoles(root, local)) {
        hint('H-COLOR-ROLE-FAINT', d.file, '', `the colour role ${f.role} paints ${pct(f.shows)} of the drawing at rest, so a host's ${f.role} colour barely shows: ${f.why.join(', ')}. Put ${f.role} on a larger part that shows at rest, or make its parts more opaque (6.2.3, 7.7.1)`);
      }
    }
  }
}
