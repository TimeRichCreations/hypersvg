// Host colours (7.7.1, 10.6; experimental): the contrast check at mount, only for roles that paint text or the focus
// ring, role by role (a failing pair drops one role, the others stay), and the drawing that takes a checked set on top
// of the active theme. Parts without a colour role keep their drawn paint.
import { Player } from '../src/story.mjs';
import { Drawing } from '../src/drawing.mjs';
import { hostColors, contrast, themeRoles, textRoles } from '../src/host-colors.mjs';
import { colorsText } from '../web/asset-lean.mjs';
import { eq, ok } from './helpers.mjs';

const DAY = { surface: '#fff4d8', ink: '#153b4b', accent: '#e6af42', 'accent-2': '#168e91', muted: '#4f6b73', success: '#2e7d4f', warning: '#8a5a00', danger: '#b3261e', 'on-accent': '#1d2238' };
const NIGHT = { surface: '#10212b', ink: '#fff4d8', muted: '#bfe4de', success: '#6fcf97', warning: '#f2c94c', danger: '#ff8a80' };
// ink and on-accent paint text (the title and the label); accent paints the badge; success paints a status dot only.
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" data-hsvg-version="2.0" data-hsvg-kind="screen">
  <rect id="ground" width="200" height="100" data-hsvg-color="surface" fill="#000000"/>
  <rect id="badge" data-hsvg-kind="part" width="40" height="20" data-hsvg-color="accent" fill="#000000"/>
  <text id="label" data-hsvg-kind="part" x="4" y="14" data-hsvg-color="on-accent" fill="#000000">Go</text>
  <text id="title" data-hsvg-kind="part" x="4" y="90" data-hsvg-color="ink" fill="#000000">Title</text>
  <circle id="dot" data-hsvg-kind="part" cx="180" cy="10" r="6" data-hsvg-color="success" fill="#000000"/>
  <path id="logo" data-hsvg-kind="part" d="M0 0h10v10z" fill="#e30613"/>
</svg>`;
const CONTROLS = { go: { kind: 'button', target: 'badge', event: 'went', label: 'Go' } };

// extra: keys of the experience document; scene: keys of the scene document; svg: the scene's drawing.
function expOf(extra = {}, { scene = {}, svg = SVG } = {}) {
  return {
    doc: { format: 'hsvg/2.0', kind: 'experience', id: 't', language: 'en', theme: 'day', themes: { day: { colorRoles: { ...DAY } }, night: { extends: 'day', colorRoles: { ...NIGHT } } }, story: { start: 'one', scenes: { one: 'one.json' } }, ...extra },
    words: { en: {} }, data: {},
    scenes: { one: { doc: { format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg', ...scene }, drawings: { main: { text: svg } }, words: {} } },
    blocks: {},
  };
}
const focusable = (extra) => expOf(extra, { scene: { controls: CONTROLS } });
function drawn(opts, extra) {
  const p = new Player(expOf(extra));
  ok(p.start().ok);
  const d = new Drawing(p, opts);
  d.mountScene('one');
  return (local) => d.frames.one.byLocal.get(local).attrs.fill;
}
const one = (r) => { eq(r.warnings.length, 1, JSON.stringify(r.warnings)); return r.warnings[0]; };
const svgWith = (more) => SVG.replace('</svg>', `${more}\n</svg>`);

export const tests = {
  'contrast is the WCAG 2.2 ratio of two six-digit hex colours; anything else is null'() {
    eq(Math.round(contrast('#000000', '#ffffff') * 100) / 100, 21);
    eq(contrast('#777777', '#777777'), 1);
    eq(contrast('#fff', '#000000'), null);
    eq(contrast('red', '#000000'), null);
  },
  'themeRoles follows extends (7.7)'() {
    const r = themeRoles(expOf().doc, 'night');
    eq(r.accent, DAY.accent); eq(r.surface, NIGHT.surface);
    eq(themeRoles(expOf().doc, 'none'), null);
  },
  'textRoles: a role paints text when a drawing marks a text, or an element that holds one, with it'() {
    const t = textRoles(expOf());
    eq([...t.roles].sort(), ['ink', 'on-accent']);
    eq([t.all, t.focus], [false, false]);
    const g = textRoles(expOf({}, { svg: svgWith('<g data-hsvg-color="stroke:warning fill:danger"><text>!</text></g><g data-hsvg-color="muted"><rect width="1" height="1"/></g>') }));
    ok(g.roles.has('warning') && g.roles.has('danger') && !g.roles.has('muted'), [...g.roles].join());
    const ts = textRoles(expOf({ addons: { 'rich-text': { styles: { note: { colorRole: 'muted' } } } } }, { svg: svgWith('<text data-hsvg-text-style="note">n</text>') }));
    ok(ts.roles.has('muted'), 'a text that names a text style paints with its colour');
  },
  'textRoles: rich text, widgets, spoken lines, controls and colour bindings'() {
    ok(textRoles(expOf({ addons: { 'rich-text': { styles: { mark: { colorRole: 'warning' } } } } })).roles.has('warning'), 'rich text: every style colour');
    const w = textRoles(expOf({ addons: { widgets: { panel: { settings: {} } } } }));
    ok(['ink', 'muted', 'on-accent'].every(r => w.roles.has(r)) && w.focus, 'the widgets show text in ink, muted and on-accent, and take focus');
    ok(textRoles(expOf({}, { svg: SVG.replace('data-hsvg-color="ink" ', ''), scene: { needs: ['lines'] } })).roles.has('ink'), 'spoken lines: captions in ink');
    eq(textRoles(focusable()).focus, true);
    eq(textRoles(expOf({}, { scene: { bindings: [{ target: 'label', color: "'accent'" }] } })).all, true, 'a colour binding on marked text may paint any role');
    eq(textRoles(expOf({}, { scene: { bindings: [{ target: 'badge', color: "'accent'" }] } })).all, false, 'on a shape it paints no text');
    eq(textRoles(expOf({}, { svg: '<svg><text>' })).all, true, 'a drawing that does not read counts every role');
  },
  'textRoles: a colour binding in a component names its marked text by the short id'() {
    // A component's drawing writes its ids as <component id>__<id>, but its bindings name the part by the short id.
    const exp = (target) => {
      const e = expOf();
      e.blocks.crate = {
        doc: { format: 'hsvg/2.0', kind: 'component', id: 'crate', drawing: 'crate.svg', bindings: [{ target, color: "'accent'" }] },
        drawings: { main: { text: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" data-hsvg-version="2.0"><g id="crate" data-hsvg-kind="component"><text id="crate__name" data-hsvg-kind="part" data-hsvg-color="ink">Box</text><rect id="crate__lid" data-hsvg-kind="part" width="1" height="1"/></g></svg>' } },
        words: {},
      };
      return e;
    };
    eq(textRoles(exp('name')).all, true, 'the binding on the component text may paint any role');
    eq(textRoles(exp('lid')).all, false, 'on the lid it paints no text');
  },
  'a passing set is accepted whole, with no warning'() {
    const r = hostColors(expOf(), { accent: '#bf360c', 'on-accent': '#ffffff' }, 'day');
    eq(r.warnings, []); eq(r.dropped, []);
    eq(r.roles, { accent: '#bf360c', 'on-accent': '#ffffff' });
  },
  'a role that only paints artwork is not held to a text ratio (unless the author\'s own contrast rule names it, below)'() {
    // A pastel status colour on the dot and a gold accent under a label that is not text: both 1.x:1, both kept.
    const art = expOf({}, { svg: SVG.replace('<text id="label"', '<rect id="label"').replace('>Go</text>', '/>') });
    const r = hostColors(art, { success: '#bfe6c4', accent: '#f2c14e', 'on-accent': '#ffffff' }, 'day');
    eq(r.warnings, []);
    eq(r.roles, { success: '#bfe6c4', accent: '#f2c14e', 'on-accent': '#ffffff' });
    // The same success colour on text is checked and dropped.
    const w = one(hostColors(expOf({}, { svg: svgWith('<text data-hsvg-color="success">ok</text>') }), { success: '#bfe6c4' }, 'day'));
    eq([w.role, w.pair], ['success', 'success on surface']);
  },
  'an accent or a kit\'s own role that paints text is checked on surface at 4.5:1 (the pale gold "Sale")'() {
    const sale = expOf({}, { svg: svgWith('<text id="sale" data-hsvg-kind="part" data-hsvg-color="accent">Sale</text>') });
    const r = hostColors(sale, { accent: '#f2d27a', 'on-accent': '#1d2238' }, 'day');
    eq(r.dropped, ['accent']);
    eq([one(r).pair, one(r).need], ['accent on surface', 4.5]);
    eq(hostColors(sale, { accent: '#8a5a00', 'on-accent': '#ffffff' }, 'day').dropped, [], 'a deep gold passes');
    // A kit's own role (gold) on text, and the same role on artwork only.
    const kit = (svg) => { const e = expOf({}, { svg }); e.doc.themes.day.colorRoles.gold = '#7a5200'; return e; };
    eq(hostColors(kit(svgWith('<text data-hsvg-color="gold">Sale</text>')), { gold: '#f2d27a' }, 'day').dropped, ['gold']);
    eq(hostColors(kit(svgWith('<rect data-hsvg-color="gold" width="1" height="1"/>')), { gold: '#f2d27a' }, 'day').dropped, [], 'artwork only');
  },
  'a failing pair drops only that role; every passing role is kept'() {
    const r = hostColors(expOf(), { accent: '#bf360c', 'on-accent': '#ffffff', ink: '#999999', success: '#a0d0a0' }, 'day');
    eq(r.roles, { accent: '#bf360c', 'on-accent': '#ffffff', success: '#a0d0a0' });
    eq(r.dropped, ['ink']);
    const w = one(r);
    eq(w.code, 'W-HOST-COLOR-CONTRAST'); eq(w.source, 'host');
    eq([w.role, w.pair, w.theme, w.need], ['ink', 'ink on surface', 'day', 4.5]);
    ok(w.ratio < 4.5 && w.ratio > 2, String(w.ratio));
    ok(w.message.startsWith('ink is not used: ink on surface') && w.message.includes(`${w.ratio.toFixed(2)}:1`) && w.message.includes('4.5:1'), w.message);
  },
  'the text side goes first; then the ground is checked against the author\'s text'() {
    // White under a lighter orange is 4.43:1: on-accent goes. The author's dark on-accent is 3.53:1 on it: accent goes.
    const r = hostColors(expOf(), { accent: '#d84315', 'on-accent': '#ffffff' }, 'day');
    eq(r.roles, null, 'nothing is left');
    eq(r.dropped, ['on-accent', 'accent']);
    eq(r.warnings.map(w => [w.role, w.pair]), [['on-accent', 'on-accent on accent'], ['accent', 'on-accent on accent']]);
    // A gold accent keeps the author's dark label readable: only the white label goes.
    const g = hostColors(expOf(), { accent: '#f2c14e', 'on-accent': '#ffffff' }, 'day');
    eq([g.roles, g.dropped], [{ accent: '#f2c14e' }, ['on-accent']]);
  },
  'a new surface must suit the author\'s text: the surface goes, the rest stays'() {
    const r = hostColors(expOf(), { surface: '#203040', accent: '#f2c14e' }, 'day');
    eq([r.roles, r.dropped], [{ accent: '#f2c14e' }, ['surface']]);
    eq(one(r).pair, 'ink on surface');
  },
  'only pairs with a host colour are checked: the author\'s own pairs are the checker\'s'() {
    const exp = expOf();
    exp.doc.themes.day.colorRoles.ink = '#bbbbbb'; // the author's own weak pair
    eq(hostColors(exp, { accent: '#f0a030' }, 'day').warnings, []);
  },
  'the focus colour needs 3:1 on surface when something takes focus'() {
    eq(hostColors(focusable(), { 'accent-2': '#c26a00' }, 'day').warnings, []); // about 3.2:1 on #fff4d8
    const w = one(hostColors(focusable(), { 'accent-2': '#e09030' }, 'day'));
    eq([w.role, w.pair, w.need], ['accent-2', 'accent-2 on surface', 3]);
    eq(hostColors(expOf(), { 'accent-2': '#e09030' }, 'day').warnings, [], 'nothing takes focus: no ring to check');
    const noRing = focusable(); delete noRing.doc.themes.day.colorRoles['accent-2'];
    eq(one(hostColors(noRing, { accent: '#f6d77a' }, 'day')).pair, 'accent on surface', 'without accent-2 the ring is the accent');
  },
  'on-<role> on <role> needs 4.5:1, from either side'() {
    const w = one(hostColors(expOf(), { accent: '#3a3f60' }, 'day'));
    eq([w.role, w.pair, w.need], ['accent', 'on-accent on accent', 4.5]);
    eq(one(hostColors(expOf(), { 'on-accent': '#c08a30' }, 'day')).role, 'on-accent');
  },
  'without a host theme pick, every declared theme is checked (an input may switch them at play)'() {
    const set = { 'accent-2': '#0b4f52', accent: '#bf360c', 'on-accent': '#ffffff' }; // the ring is fine on day, too dark on night
    eq(hostColors(focusable(), set, 'day').warnings, []);
    const r = hostColors(focusable(), set, undefined);
    eq([one(r).role, one(r).theme], ['accent-2', 'night']);
    eq(r.roles, { accent: '#bf360c', 'on-accent': '#ffffff' });
  },
  'a host theme pick comes first: the set is checked against that theme only'() {
    const set = { surface: '#000000', ink: '#ffffff', muted: '#cccccc', success: '#6fcf97', warning: '#f2c94c', danger: '#ff8a80', 'accent-2': '#40c0c0' };
    eq(hostColors(focusable(), set, 'night').warnings, []);
    eq(hostColors(focusable(), set, undefined).warnings, [], 'the set covers every pair, so both themes pass');
  },
  'text styles, with rich text: colour on surface and text on highlight at the strictest contrast rule (8.9)'() {
    const exp = expOf({ addons: { 'rich-text': { styles: { mark: { colorRole: 'ink', highlightRole: 'accent' } } } } });
    const w = one(hostColors(exp, { accent: '#7090b0' }, 'day')); // on-accent passes on it (4.71:1); ink does not
    eq([w.role, w.pair], ['accent', 'ink on accent']);
    eq(hostColors(expOf(), { accent: '#7090b0' }, 'day').warnings, [], 'no rich text: no highlight pair');
    const strict = expOf({ rules: [{ id: 'aaa', kind: 'contrast', ratio: 7 }], addons: { 'rich-text': {} } });
    const s = one(hostColors(strict, { ink: '#3d5a66' }, 'day')); // about 6:1 on the day surface
    eq([s.pair, s.need], ['ink on surface', 7]);
  },
  'a document\'s own contrast rule on two roles always counts, even for a role that paints only artwork'() {
    const exp = expOf({ rules: [{ id: 'own', kind: 'contrast', subject: 'color:success', against: 'surface', ratio: 3 }] });
    const w = one(hostColors(exp, { success: '#a0d0a0' }, 'day'));
    eq([w.role, w.pair, w.need], ['success', 'success on surface', 3]);
  },
  'an invalid value refuses the set: W-HOST-COLOR-VALUE names the role and the value'() {
    for (const bad of ['#fff', 'red', 'rgb(1,2,3)', '#12345g', '', 7, null]) {
      const r = hostColors(expOf(), { accent: '#d84315', ink: bad }, 'day');
      eq(r.roles, null);
      const w = one(r);
      eq(w.code, 'W-HOST-COLOR-VALUE'); eq(w.role, 'ink');
      ok(w.message.includes('six-digit hex'), w.message);
    }
  },
  'a role the experience does not have, or a set that is not an object, is W-HOST-COLOR-VALUE'() {
    const w = one(hostColors(expOf(), { brand: '#d84315' }, 'day'));
    eq([w.code, w.role], ['W-HOST-COLOR-VALUE', 'brand']);
    ok(w.message.includes('not one of the experience\'s colour roles'), w.message);
    for (const v of ['accent: #d84315', ['#d84315'], 3]) eq(one(hostColors(expOf(), v, 'day')).code, 'W-HOST-COLOR-VALUE');
    const plain = expOf(); delete plain.doc.themes; delete plain.doc.theme;
    ok(one(hostColors(plain, { accent: '#d84315' })).message.includes('it has none'), 'no themes: no roles to set');
  },
  'the drawing takes a checked set on top of the active theme; parts without a colour role stay as drawn'() {
    const fill = drawn({ colors: { accent: '#bf360c', 'on-accent': '#ffffff' } });
    eq(fill('badge'), '#bf360c');
    eq(fill('label'), '#ffffff');
    eq(fill('ground'), DAY.surface, 'a role the host did not set keeps the theme colour');
    eq(fill('logo'), '#e30613', 'a brand part with no colour role never takes a host colour');
  },
  'the theme first, then the colours: a host pick of night with a host accent'() {
    const fill = drawn({ theme: 'night', colors: { accent: '#ffb74d' } });
    eq(fill('ground'), NIGHT.surface);
    eq(fill('badge'), '#ffb74d');
  },
  'without colours the drawing is as before'() {
    const fill = drawn({});
    eq([fill('badge'), fill('ground'), fill('logo')], [DAY.accent, DAY.surface, '#e30613']);
  },
  'the element\'s colors text reads as an object; a malformed entry keeps an empty value for the check to name'() {
    eq(colorsText('accent: #d84315; surface:#ffffff;'), { accent: '#d84315', surface: '#ffffff' });
    eq(colorsText(' accent '), { accent: '' });
    eq(colorsText(null), null);
    eq(one(hostColors(expOf(), colorsText('accent #d84315'), 'day')).code, 'W-HOST-COLOR-VALUE');
  },
  'the drawing takes the kept roles only: a dropped role keeps the theme colour'() {
    const r = hostColors(expOf(), { accent: '#bf360c', 'on-accent': '#ffffff', ink: '#999999' }, 'day');
    const fill = drawn({ colors: r.roles });
    eq([fill('badge'), fill('label'), fill('title')], ['#bf360c', '#ffffff', DAY.ink]);
  },
};
