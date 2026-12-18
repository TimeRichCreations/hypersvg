// Theme and host colours switched in place (7.7.1; experimental host.colors): a switch that changes only colours
// re-colours the marked paints of the drawing on the screen. No element is made again, the paint attributes change,
// and after one paint the drawing is the one a new drawing for the same colours would be. A theme that changes more
// (spacing, icons, easing) is left to a new drawing. The page's part (focus kept, timing) is in
// browser/host-colors-browser.mjs. No browser.
import { Player } from '../src/story.mjs';
import { Drawing } from '../src/drawing.mjs';
import { onlyColours, recolorDrawing, hostColors } from '../src/host-colors.mjs';
import { eq, ok } from './helpers.mjs';

const DAY = { surface: '#fff4d8', ink: '#153b4b', accent: '#e6af42', success: '#2e7d4f', danger: '#b3261e' };
const NIGHT = { surface: '#10212b', ink: '#fff4d8', accent: '#93c5fd', success: '#6fcf97' }; // no danger: the drawn paint comes back
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" data-hsvg-version="2.0" data-hsvg-kind="screen">
  <rect id="ground" width="200" height="100" data-hsvg-color="surface" fill="#000000"/>
  <rect id="badge" data-hsvg-kind="part" width="40" height="20" data-hsvg-color="fill:accent stroke:ink" fill="#000000" stroke="#000000"/>
  <text id="title" data-hsvg-kind="part" x="4" y="90" data-hsvg-color="ink" fill="#000000">Title</text>
  <g id="dot" data-hsvg-kind="part"><circle cx="180" cy="10" r="6" data-hsvg-color="danger" fill="#123456"/></g>
  <path id="logo" data-hsvg-kind="part" d="M0 0h10v10z" fill="#e30613"/>
</svg>`;

// A day and a night theme that differ only in colours, and a roomy one that also changes spacing.
function expOf(bindings = [{ target: 'title', color: "'success'" }]) {
  return {
    doc: { format: 'hsvg/2.0', kind: 'experience', id: 't', language: 'en', theme: 'day', themes: { day: { colorRoles: { ...DAY }, spacing: { gap: 8 } }, night: { colorRoles: { ...NIGHT }, spacing: { gap: 8 } }, roomy: { extends: 'day', spacing: { gap: 24 } } }, story: { start: 'one', scenes: { one: 'one.json' } } },
    words: { en: {} }, data: {},
    scenes: { one: { doc: { format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg', bindings }, drawings: { main: { text: SVG } }, words: {} } },
    blocks: {},
  };
}
// A DOM stand-in that counts the elements made and the attribute writes.
function fakeDocument(count) {
  const el = (ns, name) => {
    count.made++;
    return { name, attrs: {}, getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }, setAttribute(k, v) { count.set++; this.attrs[k] = String(v); }, setAttributeNS(ns2, k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { count.set++; delete this.attrs[k]; }, appendChild() {}, replaceChildren() { count.made += 1000; }, set textContent(t) { this.text = t; }, ownerDocument: null };
  };
  return { createElementNS: el, createTextNode: () => { count.made++; return {}; } };
}
// A drawing of the scene for a theme and host colours, on the stand-in DOM, painted once.
function drawn(theme, colors = null, bindings) {
  const p = new Player(expOf(bindings));
  ok(p.start().ok);
  const d = new Drawing(p, { layouts: {}, theme, colors });
  d.mountScene('one');
  const count = { made: 0, set: 0 };
  d.toDom(fakeDocument(count));
  d.paint();
  const node = (local) => d.frames.one.byLocal.get(local);
  const fill = (local) => node(local).attrs.fill;
  const els = () => { const out = []; const walk = (n) => { if (!n.name) return; out.push(n.dom); n.children.forEach(walk); }; walk(d.root); return out; };
  return { d, p, count, node, fill, els };
}

export const tests = {
  'onlyColours: themes that differ in colours alone switch in place; spacing, icons, motion or type roles do not'() {
    ok(onlyColours({ colorRoles: { ink: '#000000' }, spacing: { gap: 8 } }, { spacing: { gap: 8 }, colorRoles: { ink: '#ffffff' }, extends: 'day' }), 'colours and extends only');
    ok(onlyColours({ spacing: { a: 1, b: 2 } }, { spacing: { b: 2, a: 1 } }), 'key order does not count');
    ok(!onlyColours({ spacing: { gap: 8 } }, { spacing: { gap: 24 } }), 'spacing');
    ok(!onlyColours({ icons: 'line' }, { icons: 'solid' }), 'icons');
    ok(!onlyColours({ motion: { easing: 'linear' } }, { motion: { easing: 'ease-out' } }), 'easing');
    ok(!onlyColours({}, { typeRoles: { body: { font: 'sans' } } }), 'type roles');
    ok(onlyColours(null, {}), 'no theme and an empty one');
  },
  'a theme switch re-colours the marked paints in place: no element is made again, every element stays'() {
    const t = drawn('day');
    const before = t.els(); const made = t.count.made;
    eq([t.fill('ground'), t.fill('badge'), t.node('badge').attrs.stroke, t.fill('logo')], [DAY.surface, DAY.accent, DAY.ink, '#e30613']);
    ok(recolorDrawing(t.d, { theme: 'night' }), 'night changes only colours');
    t.d.paint();
    eq(t.count.made, made, 'no element made');
    const after = t.els();
    eq(after.length, before.length, 'as many elements');
    ok(after.every((e, i) => e === before[i]), 'the same elements');
    eq([t.fill('ground'), t.fill('badge'), t.node('badge').attrs.stroke, t.fill('logo')], [NIGHT.surface, NIGHT.accent, NIGHT.ink, '#e30613'], 'marked fills and strokes take the night colours; the unmarked logo keeps its paint');
    eq(t.node('ground').dom.attrs.fill, NIGHT.surface, 'written to the element');
    eq(t.d.frames.one.root.children.find(n => n.attrs?.id === 'one__dot').children.find(n => n.name).attrs.fill, '#123456', 'a role the night lacks gives the drawn paint back');
    eq(t.fill('title'), NIGHT.success, 'the colour binding paints the new success on the next paint');
    eq(t.d.theme.colorRoles.surface, NIGHT.surface, 'the drawing holds the new theme');
  },
  'after one paint the re-coloured drawing is the drawing a new mount for the same colours makes'() {
    const host = { accent: '#d84315' };
    for (const [from, to, colors] of [['day', 'night', null], ['night', 'day', null], ['day', 'day', host], ['day', 'night', host]]) {
      const t = drawn(from);
      ok(recolorDrawing(t.d, { theme: to, colors }), `${from} to ${to}`);
      t.d.paint();
      const fresh = drawn(to, colors);
      eq(t.d.serialize(t.d.root), fresh.d.serialize(fresh.d.root), `${from} to ${to} ${colors ? 'with host colours' : ''}`);
    }
  },
  'host colours on top of the theme, then cleared: the theme colours come back'() {
    const t = drawn('day'); const made = t.count.made;
    ok(recolorDrawing(t.d, { theme: 'day', colors: { accent: '#d84315', surface: '#ffffff' } }));
    eq([t.fill('badge'), t.fill('ground'), t.node('badge').attrs.stroke], ['#d84315', '#ffffff', DAY.ink]);
    ok(recolorDrawing(t.d, { theme: 'day', colors: null }));
    eq([t.fill('badge'), t.fill('ground')], [DAY.accent, DAY.surface]);
    eq(t.count.made, made, 'no element made');
  },
  'a paint a binding writes keeps the binding\'s value after a switch, and the new role colour is what it goes back to'() {
    // The badge is marked fill:accent; a colour binding writes its fill (a channel) with the same value at every paint.
    const t = drawn('day', null, [{ target: 'badge', color: "'#123456'", as: 'fill' }]);
    eq(t.fill('badge'), '#123456', 'the binding wins at the first paint');
    ok(recolorDrawing(t.d, { theme: 'night' }));
    t.d.paint();
    eq([t.fill('badge'), t.node('badge').dom.attrs.fill], ['#123456', '#123456'], 'still the binding\'s value after the switch');
    eq(t.node('badge').attrs.stroke, NIGHT.ink, 'the unbound stroke takes the night ink');
    ok(recolorDrawing(t.d, { theme: 'day', colors: { accent: '#d84315' } }));
    t.d.paint();
    eq(t.fill('badge'), '#123456', 'and after host colours');
    eq(t.node('badge').motionBase.fill, '#d84315', 'the host accent is what the part goes back to when the binding stops');
    const u = drawn('day', null, [{ target: 'badge', color: "'#123456'", as: 'fill' }]);
    ok(recolorDrawing(u.d, { theme: 'night' }));
    u.d.paint();
    // The binding no longer writes (a new drawing state with no channel for the badge): restore gives the night accent.
    u.d.restore(u.node('badge'));
    eq(u.fill('badge'), NIGHT.accent, 'restored to the night accent, not the day accent it was drawn with');
  },
  'host.colors(set) (the mounts\' call, src/host-colors.mjs attach): a refused set changes nothing, null clears, null once stopped'() {
    const t = drawn('day');
    const exp = t.p.exp;
    const state = { host: {}, drawing: t.d, picks: { experience: { theme: 'day' } }, colors: null };
    const heard = [];
    // As web/player-web.mjs checkedColors: the warnings are reported; a set that is not refused is kept.
    const checked = (set) => { const hc = hostColors(exp, set, undefined); if (!hc.refused) { state.colors = hc.roles; state.colorCheck = hc; } heard.push(...hc.warnings.map(w => w.code)); return hc; };
    let drawnAgain = 0;
    hostColors.attach({ state, exp, checked, paint: () => t.d.paint(), relayout: () => { drawnAgain++; }, box: () => ({ width: 0, height: 0 }) });
    eq(state.host.colors({ accent: '#d84315' }), { roles: { accent: '#d84315' }, dropped: [] });
    eq(t.fill('badge'), '#d84315');
    eq(state.host.colors({ accent: 'orange' }), { roles: { accent: '#d84315' }, dropped: [], refused: true }, 'refused: the earlier colours stay in use');
    eq([t.fill('badge'), state.colors, heard], ['#d84315', { accent: '#d84315' }, ['W-HOST-COLOR-VALUE']], 'still painted, still kept, the host heard why');
    eq(state.host.still === undefined, false);
    eq(state.host.colors(null), { roles: null, dropped: [] });
    eq([t.fill('badge'), state.colors, state.colorCheck], [DAY.accent, null, null], 'cleared: the theme accent');
    eq(drawnAgain, 0, 'all in place');
    state.stopped = true;
    eq(state.host.colors({ accent: '#d84315' }), null, 'null once stopped');
  },
  'a theme that changes spacing is not done in place: the drawing is left as it was'() {
    const t = drawn('day'); const sets = t.count.set; const theme = t.d.theme;
    ok(!recolorDrawing(t.d, { theme: 'roomy' }), 'roomy changes spacing');
    eq([t.d.theme === theme, t.d.opts.theme, t.d.opts.colors, t.count.set], [true, 'day', null, sets], 'nothing written');
  },
};
