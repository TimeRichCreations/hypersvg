// Host colours (7.7.1, 10.6; experimental, added after 2.0.0-next.0): a host passes colours for some or all of the
// experience's colour roles at mount. They are checked here, before the first paint, against the contrast rules every
// declared theme keeps (7.7), but only where a role paints text or the focus ring, or where the author's own contrast
// rule names it: a role that only paints artwork is held to no ratio unless such a rule names it. Role by role: a failing pair drops one host role (the text side when the host set it,
// else the ground) and the check runs again; every role that passes is kept and applies on top of the active theme.
// The host hears one W-HOST-COLOR-CONTRAST warning for each dropped role.
// Pure functions: no DOM.
//
// hostColors(exp, colors, theme) -> {roles, dropped, warnings}
//   exp: the experience as the player holds it ({doc, scenes, blocks, shell}); colors: {role: '#rrggbb'};
//   theme: the host's theme pick, or undefined (then every declared theme with colour roles is checked, since an
//   input may switch between them at play).
//   roles: the accepted colours, or null when none is left; dropped: the host roles not used; refused: true when the
//   whole set is refused (W-HOST-COLOR-VALUE), else absent; warnings: [{code, message, source: 'host', ...}].
//   - W-HOST-COLOR-VALUE: colors is not an object of roles, a role is not one of the experience's colour roles, or a
//     value is not a six-digit hex colour. Names the role and the value. The whole set is refused.
//   - W-HOST-COLOR-CONTRAST: one for each dropped role. Names the role, the pair that dropped it, the theme, the
//     ratio and the needed ratio.
// The pairs (7.7): ink, muted, success, warning and danger on surface 4.5:1; every role on-<role> on <role> 4.5:1;
// any other role that paints text (an accent, a kit's own role) on surface 4.5:1; each text style's colour on surface
// and its text on its highlight at the text ratio (8.9: the strictest `contrast` rule without `against`, else
// 4.5:1), when the experience has rich text. A pair counts only when its first role paints text (textRoles below).
// The focus colour (accent-2, else accent) on surface 3:1, when something can take keyboard focus. Each of the
// documents' own `contrast` rules whose subject is `color:<role>` against a role always counts, whatever the role
// paints: the author declared it, and the author's rules win. Only pairs with a host colour on one side are checked:
// the others are the author's, proven by the checker.

import { parseXml } from '../schema/xml.mjs';
import { drawStill, describeDoc, startDrawing } from './still.mjs';

const HEX = /^#[0-9a-fA-F]{6}$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const own = (o, k) => isObj(o) && Object.hasOwn(o, k);
const BASE = [['ink', 'surface', 4.5], ['muted', 'surface', 4.5], ['success', 'surface', 4.5], ['warning', 'surface', 4.5], ['danger', 'surface', 4.5]];
const TEXT_TAGS = new Set(['text', 'tspan', 'textPath']);

// WCAG 2.2 contrast of two six-digit hex colours (8.9); null when either is not one.
export function contrast(a, b) {
  const lum = (hex) => {
    if (!HEX.test(String(hex))) return null;
    const c = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const x = lum(a); const y = lum(b);
  return x === null || y === null ? null : (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// A theme's colour roles, with `extends` (7.7), or null when it has none.
export function themeRoles(doc, name) {
  const t = doc?.themes?.[name];
  if (!isObj(t)) return null;
  const base = t.extends && isObj(doc.themes[t.extends]) ? doc.themes[t.extends].colorRoles : null;
  return isObj(t.colorRoles) || isObj(base) ? { ...(isObj(base) ? base : {}), ...(isObj(t.colorRoles) ? t.colorRoles : {}) } : null;
}

// Every document of the experience: its own, its scenes', its blocks' and its shell's.
const docsOf = (exp) => [exp?.doc, ...Object.values(exp?.scenes || {}).map(s => s?.doc), ...Object.values(exp?.blocks || {}).map(b => b?.doc), exp?.shell?.doc];
const ownersOf = (exp) => [...Object.values(exp?.scenes || {}), ...Object.values(exp?.blocks || {}), exp?.shell].filter(isObj);
const richText = (exp) => own(exp?.doc?.addons, 'rich-text');
const textStyles = (exp) => ({ strong: {}, emphasis: {}, ...(isObj(exp?.doc?.addons?.['rich-text']?.styles) ? exp.doc.addons['rich-text'].styles : {}) });

// The roles that paint text (7.7.1), from what the experience holds: {roles: Set, all, focus}.
// - a drawing marks a <text>, <tspan> or <textPath>, or an element that holds one, with the role (data-hsvg-color,
//   fill or stroke), or names a text style (data-hsvg-text-style) whose colour is the role;
// - with rich text, every text style's colour (ink when it names none);
// - with the player's own widgets (addons.widgets), ink, muted and on-accent (their text and the label on the
//   accent); with spoken lines (needs: lines), ink (the captions);
// - a colour binding (6.8) on a part that holds marked text may paint any role on it, so then every role counts
//   (all: true). A drawing that does not read counts the same way.
// focus: something can take keyboard focus (a control in any document, or the widgets), so the focus colour counts.
export function textRoles(exp) {
  const roles = new Set(); let all = false;
  const styles = textStyles(exp);
  const styleRole = (s) => (typeof s?.colorRole === 'string' ? s.colorRole : 'ink');
  const marks = (n) => String(n.attrs?.['data-hsvg-color'] || '').trim().split(/\s+/).filter(Boolean).map(p => (p.includes(':') ? p.slice(p.indexOf(':') + 1) : p));
  for (const o of ownersOf(exp)) {
    const markedText = new Set(); // ids of elements that hold marked text, as a binding names them
    // A component's drawing writes its ids as <component id>__<id>; its bindings name the part by the short id.
    const ns = o.doc?.kind === 'component' && typeof o.doc.id === 'string' ? o.doc.id + '__' : null;
    for (const d of Object.values(isObj(o.drawings) ? o.drawings : {})) {
      if (typeof d?.text !== 'string') continue;
      let root;
      try { root = parseXml(d.text); } catch { all = true; continue; }
      // walk: returns [holds text, holds marked text]
      const walk = (n) => {
        if (!n?.name) return [false, false];
        let text = TEXT_TAGS.has(n.name); let marked = false;
        for (const c of n.children || []) { const [t, m] = walk(c); text ||= t; marked ||= m; }
        const named = marks(n);
        if (text && named.length) { for (const r of named) roles.add(r); marked = true; }
        const ts = n.attrs?.['data-hsvg-text-style'];
        if (TEXT_TAGS.has(n.name) && typeof ts === 'string' && own(styles, ts)) roles.add(styleRole(styles[ts]));
        const id = n.attrs?.id;
        if (marked && typeof id === 'string') markedText.add(ns && id.startsWith(ns) ? id.slice(ns.length) : id);
        return [text, marked];
      };
      walk(root);
    }
    for (const bd of Array.isArray(o.doc?.bindings) ? o.doc.bindings : []) {
      if (isObj(bd) && 'color' in bd && (bd.as ?? 'marked') === 'marked' && markedText.has(bd.target)) all = true;
    }
  }
  const docs = docsOf(exp);
  if (richText(exp)) for (const s of Object.values(styles)) roles.add(styleRole(s));
  const widgets = isObj(exp?.doc?.addons?.widgets) && Object.keys(exp.doc.addons.widgets).length > 0;
  if (widgets) for (const r of ['ink', 'muted', 'on-accent']) roles.add(r);
  if (docs.some(d => Array.isArray(d?.needs) && d.needs.some(n => n === 'lines' || (typeof n === 'string' && n.startsWith('lines@'))))) roles.add('ink');
  const focus = widgets || docs.some(d => isObj(d?.controls) && Object.keys(d.controls).length > 0);
  return { roles, all, focus };
}

// The pairs a theme keeps, for the roles given: [[text, ground, ratio, why]]. why: 'text' (counts when the first role
// paints text), 'focus' or 'rule' (the documents' own contrast rules, always).
function pairsOf(exp, roles, painted = new Set()) {
  const rules = docsOf(exp).flatMap(d => (Array.isArray(d?.rules) ? d.rules : [])).filter(r => r?.kind === 'contrast' && typeof r.ratio === 'number' && r.ratio > 0);
  const text = Math.max(4.5, ...rules.filter(r => r.against === undefined).map(r => r.ratio));
  const out = BASE.map(p => [...p, 'text']);
  for (const r of Object.keys(roles)) if (r.startsWith('on-') && own(roles, r.slice(3))) out.push([r, r.slice(3), 4.5, 'text']);
  // Any other role a drawing paints text with (an accent or a kit's own role on a "Sale" label) sits on surface.
  for (const r of painted) if (own(roles, r) && r !== 'surface' && !(r.startsWith('on-') && own(roles, r.slice(3)))) out.push([r, 'surface', 4.5, 'text']);
  if (richText(exp)) {
    for (const s of Object.values(textStyles(exp))) {
      const ink = typeof s?.colorRole === 'string' ? s.colorRole : 'ink';
      out.push([ink, 'surface', text, 'text']);
      if (typeof s?.highlightRole === 'string') out.push([ink, s.highlightRole, text, 'text']);
    }
  }
  out.push([own(roles, 'accent-2') ? 'accent-2' : 'accent', 'surface', 3, 'focus']);
  for (const r of rules) {
    const m = /^color:(.+)$/.exec(typeof r.subject === 'string' ? r.subject : '');
    if (m && typeof r.against === 'string') out.push([m[1], r.against.replace(/^color:/, ''), r.ratio, 'rule']);
  }
  const most = new Map(); // one entry per pair and kind, at its highest ratio
  for (const [a, b, n, why] of out) { const k = `${a}\n${b}\n${why}`; most.set(k, Math.max(n, most.get(k) ?? 0)); }
  return [...most].map(([k, n]) => { const [a, b, why] = k.split('\n'); return [a, b, n, why]; });
}

export function hostColors(exp, colors, theme) {
  const doc = exp?.doc || {};
  const warn = (code, message, extra = {}) => ({ roles: null, dropped: [], refused: true, warnings: [{ code, message, source: 'host', ...extra }] });
  if (!isObj(colors)) return warn('W-HOST-COLOR-VALUE', `colors is an object of colour roles, such as {accent: '#d84315'}; it is ${colors === null ? 'null' : Array.isArray(colors) ? 'a list' : typeof colors}. The author's colours stay.`);
  const names = theme !== undefined && theme !== null ? [theme] : Object.keys(isObj(doc.themes) ? doc.themes : {});
  const themes = names.map(n => [n, themeRoles(doc, n)]).filter(([, r]) => r);
  const known = new Set(themes.flatMap(([, r]) => Object.keys(r)));
  for (const [role, value] of Object.entries(colors)) {
    if (!known.has(role)) return warn('W-HOST-COLOR-VALUE', `${JSON.stringify(role)} is not one of the experience's colour roles (${[...known].join(', ') || 'it has none'}). The author's colours stay.`, { role });
    if (typeof value !== 'string' || !HEX.test(value)) return warn('W-HOST-COLOR-VALUE', `${role}: ${JSON.stringify(value)} is not a six-digit hex colour such as #d84315. The author's colours stay.`, { role, value });
  }
  const paints = textRoles(exp);
  const counts = ([a, , , why]) => why === 'rule' || (why === 'focus' ? paints.focus : paints.all || paints.roles.has(a));
  // The first failing pair with a host colour on one side, over every theme checked, or null.
  const firstFail = (kept) => {
    for (const [name, roles] of themes) {
      const merged = { ...roles, ...kept };
      for (const p of pairsOf(exp, merged, paints.roles)) {
        const [a, b, need] = p;
        if ((!own(kept, a) && !own(kept, b)) || !counts(p)) continue;
        const ratio = contrast(merged[a], merged[b]);
        if (ratio !== null && ratio < need) return { pair: `${a} on ${b}`, role: own(kept, a) ? a : b, theme: name, ratio: Math.floor(ratio * 100) / 100, need };
      }
    }
    return null;
  };
  const kept = { ...colors }; const warnings = [];
  for (let f = firstFail(kept); f; f = firstFail(kept)) {
    delete kept[f.role];
    warnings.push({ code: 'W-HOST-COLOR-CONTRAST', message: `${f.role} is not used: ${f.pair} is ${f.ratio.toFixed(2)}:1 in theme ${f.theme}, under ${f.need}:1 (7.7). The other host colours apply.`, source: 'host', ...f });
  }
  return { roles: Object.keys(kept).length ? kept : null, dropped: warnings.map(w => w.role), warnings };
}

// ---------- re-colouring in place (7.7.1; experimental) ----------
// A theme switch that changes only colours, and the host's colours (host.colors), re-colour the marked paints of the
// drawing on the screen: no element is made again, so keyboard focus and every value stay. The paints a drawing marks
// with a colour role (data-hsvg-color="role" or "fill:role stroke:role") take the role's new colour; a role the new
// colours lack gives the paint back its drawn value. The player then paints once, so colour bindings, clips and rich
// text take the new roles too.
const PAINTS = { fill: 'fill', stroke: 'stroke' };
// A stable text of a JSON value, its keys in order, so two themes compare by what they hold.
const stable = (v) => (Array.isArray(v) ? `[${v.map(stable).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${stable(v[k])}`).join(',')}}` : JSON.stringify(v));
// True when two resolved themes differ in their colours at most: icons, spacing, motion (easing), type roles and
// outline are the same. Anything else needs a new drawing (icons and spacing are read as it is made).
export function onlyColours(a, b) {
  const rest = (t) => { const { colorRoles, extends: from, ...o } = t && typeof t === 'object' ? t : {}; return stable(o); };
  return rest(a) === rest(b);
}
// Re-colours a drawing (src/drawing.mjs Drawing) for a theme and host colours: true when done in place, false (the
// drawing unchanged) when the theme changes more than colours. Writes through the drawing, so the elements on the
// screen change their paint attributes only. A paint that a binding or a held animation writes (a colour channel)
// keeps that value: the new role colour becomes what the part goes back to when nothing writes it, and the part is
// written again at the next paint (drawing.mjs paints only parts whose channels changed).
export function recolorDrawing(d, { theme, colors = null }) {
  const was = { theme: d.opts.theme, colors: d.opts.colors };
  d.opts.theme = theme; d.opts.colors = colors;
  const next = d.themeOf();
  if (!onlyColours(d.theme, next)) { d.opts.theme = was.theme; d.opts.colors = was.colors; return false; }
  d.theme = next;
  const roles = next.colorRoles || {};
  const seen = new Set();
  const walk = (n) => {
    if (!n?.name || seen.has(n)) return;
    seen.add(n);
    const r = n.attrs['data-hsvg-color'];
    // Only the drawn nodes (n.base, kept as they were before any theme): an icon's copied symbol keeps its own paint.
    if (r && n.base) for (const part of r.trim().split(/\s+/)) {
      const [paint, role] = part.includes(':') ? part.split(':') : ['fill', part];
      const attr = PAINTS[paint];
      if (!attr) continue;
      const v = typeof role === 'string' && Object.hasOwn(roles, role) && roles[role] ? roles[role] : n.base[attr];
      d.set(n, attr, v);
      if (n.motionBase && attr in n.motionBase) { n.motionBase[attr] = v; n.touched = false; }
    }
    n.children.forEach(walk);
    if (n.iconDrawn?.kids && n.iconDrawn.kids !== n.children) n.iconDrawn.kids.forEach(walk); // the drawn icon, while another shows
  };
  for (const f of Object.values(d.frames)) walk(f.root);
  walk(d.root);
  return true;
}

// ---------- the mounts' host calls (7.7.1, 10.14; experimental) ----------
// The mounts pass hostColors to the player as checkColors; the player calls hostColors.attach(ctx) once its paint is
// ready, and gets the in-place re-colouring (state.recolour), host.colors(set), host.still() and host.describe() from
// here. A packed page, which passes no colour check, carries none of them: its theme switches draw again, with focus
// back on the control of the same id (7.3).
// ctx: {state, exp, theme, checked(set) (the mount's check: reports the warnings, keeps a set it does not refuse),
// paint(), relayout(force, rebuild), box() (the player's box), experience (as loaded), options, language, modules,
// capabilities}.
function attach({ state, exp, theme, checked, paint, relayout, box, experience, options, language, modules, capabilities }) {
  const noTheme = (p) => JSON.stringify(p, (k, v) => (k === 'theme' ? undefined : v));
  // Re-colour in place: the marked paints take the theme picked now and the host's colours, then one paint. false: the
  // theme changes icons, spacing, easing or more, and the caller draws again.
  const recolour = () => {
    const d = state.drawing;
    if (!d || !recolorDrawing(d, { theme: state.picks.experience.theme, colors: state.colors || null })) return false;
    d.opts.picks = state.picks;
    paint();
    state.input?.sync();
    state.widgets?.sync();
    state.captions?.sync?.();
    return true;
  };
  // A pick changed from was to next: in place when only the theme pick changed and the theme changes only colours.
  state.recolour = (was, next) => noTheme(was) === noTheme(next) && recolour();
  const host = state.host;
  const off = () => state.destroyed || state.stopped;
  // colors(set): the host's colours again, checked as at mount (role by role; each dropped role and a refused set are
  // reported the same way), applied in place. null clears them. A refused set changes nothing: the earlier colours
  // stay. Returns {roles, dropped} (and refused: true for a refused set): the host colours in use (null for none) and
  // the roles dropped; null once stopped.
  host.colors = (set) => {
    if (off()) return null;
    let hc = { roles: null, dropped: [] };
    if (set === null || set === undefined) state.colors = state.colorCheck = null;
    else if ((hc = checked(set)).refused) return { roles: state.colors ? { ...state.colors } : null, dropped: [], refused: true };
    if (!recolour()) relayout(true, true);
    return { roles: hc.roles ? { ...hc.roles } : null, dropped: [...hc.dropped] };
  };
  // still(opts) (10.14, src/still.mjs): the first paint as plain SVG, drawn by a fresh engine at the starting values
  // (the host's inputs, or opts.inputs over them), with the host's theme and colours (opts.colors: another set,
  // checked as colors() checks it, neither reported nor kept). opts.size: the box, by default the player's own.
  // Returns {svg, roles, dropped, warnings} (for the host's own colours, the roles dropped and why, as stillOf() gives
  // them); null once stopped.
  host.still = ({ inputs = null, colors: set, size = null } = {}) => {
    if (off()) return null;
    const none = { roles: null, dropped: [], warnings: [] };
    const hc = set === undefined ? { ...(state.colorCheck || none), roles: state.colors || null } : set === null ? none : hostColors(exp, set, theme);
    const b = size || box();
    const { svg } = drawStill(experience, { inputs, theme: theme ?? null, colors: hc.roles, size: b.width > 0 && b.height > 0 ? b : null, options, language, modules, capabilities });
    return { svg, roles: hc.roles ? { ...hc.roles } : null, dropped: [...hc.dropped], warnings: hc.warnings };
  };
  host.describe = () => describeDoc(exp.doc.id, exp.doc, startDrawing(exp));
}
hostColors.attach = attach;
