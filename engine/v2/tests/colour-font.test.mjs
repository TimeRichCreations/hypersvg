// Colour-font (COLRv1) text in an experience (7.7, rich-text add-on): a text style's colorFont and palette.
// The decision (src/richtext-draw.mjs colorFontAttrs), the page part's pure helpers (web/richtext-web.mjs), the drawn
// runs in Node with and without a page that draws COLRv1, and the checker's rules (check/richtext.mjs). The real
// browser paths are tests/browser/colour-font-browser.mjs.
const { colorFontAttrs, setColorFontPage, colorFontPageOf } = await addonCode('../src/richtext-draw.mjs', import.meta.url) ?? {};
const { colorFontsOf, colrSupported, attachColorFonts, isWoff2 } = await addonCode('../web/richtext-web.mjs', import.meta.url) ?? {};
import { loadExperience } from '../src/load.mjs';
import { Player } from '../src/story.mjs';
import { Drawing } from '../src/drawing.mjs';
import { checkExperience } from '../check/index.mjs';
import { files, THEME } from './richtext-fixture/files.mjs';
import { eq, ok, mapSource, schemas, addonCode } from './helpers.mjs';
import { testFont } from './font-bytes.mjs';

const FONT = { kind: 'font', file: 'resources/fonts/badge-colr.woff2', family: 'Badge Colour', digest: `sha256:${'0'.repeat(64)}`, license: 'OFL-1.1', source: 'test' };
// The fixture with a colour-font style on its legal text: a font resource, a palette of two roles.
const coloured = (change = () => {}) => {
  const f = structuredClone(files);
  const exp = f['experience.json'];
  exp.resources = { 'badge-colr': FONT };
  exp.addons['rich-text'].styles.legal = { colorRole: 'muted', italic: true, colorFont: 'badge-colr', palette: ['accent', 'sun'] };
  change(f);
  return f;
};
const page = (over = {}) => ({ colr: true, ready: new Map([['badge-colr', 'hsvg-colr-1-badge-colr']]), palette: (family, colours) => `--p-${colours.join('-').replace(/#/g, '')}`, ...over });

function play(f) {
  const { experience, diags } = loadExperience(mapSource(f), schemas());
  ok(experience, `the fixture loads: ${JSON.stringify(diags)}`);
  const p = new Player(experience);
  ok(p.start().ok, 'the fixture starts');
  return p;
}
const legal = (p, record) => {
  if (record !== undefined) setColorFontPage(p, record);
  const d = new Drawing(p);
  d.mountScene('ad', 'tall');
  d.paint();
  return d.serialize(d.frames.ad.byLocal.get('legal'));
};
const check = (f) => checkExperience(mapSource(f), schemas()).diags.filter(d => d.code.startsWith('E-') && d.path.includes('rich-text/styles'));
const has = (diags, code, part) => diags.some(d => d.code === code && (d.path + ' ' + d.message).includes(part));

// A fake page for the page part: COLRv1 yes, FontFace and document.fonts recorded, <style> elements in a head.
function fakePage() {
  const faces = new Set(); const made = []; const head = [];
  const el = (tag) => { const e = { tag, attrs: {}, text: '', setAttribute(k, v) { e.attrs[k] = v; }, appendChild(t) { e.text += t.data; }, remove() { const i = head.indexOf(e); if (i >= 0) head.splice(i, 1); } }; return e; };
  class FontFace { constructor(family, source) { this.family = family; this.source = source; made.push(this); } load() { return Promise.resolve(this); } }
  const document = { fonts: { add: (f) => faces.add(f), delete: (f) => faces.delete(f) }, createElement: el, createTextNode: (data) => ({ data }), head: { appendChild: (e) => head.push(e) } };
  return { faces, made, head, win: { CSS: { supports: () => true }, FontFace, document, location: { href: 'http://x/page/' } } };
}
const settle = () => new Promise(r => setTimeout(r, 0));
const attach = (pg, options, exp = coloured()['experience.json']) => {
  const player = {}; let relaid = 0;
  const part = attachColorFonts({ door: { experience: exp }, win: pg.win, options, player, state: { relayout: () => { relaid++; } }, container: null });
  return { part, player, relaid: () => relaid };
};

export const tests = {
  'the decision: the colour font only where the page draws COLRv1 and the font loaded, else nothing (plain)'() {
    const s = { colorFont: 'badge-colr' };
    eq(colorFontAttrs(s, page(), THEME, 'Georgia, serif'), { 'font-family': '"hsvg-colr-1-badge-colr", Georgia, serif' });
    eq(colorFontAttrs(s, page(), THEME), { 'font-family': '"hsvg-colr-1-badge-colr"' }, 'no plain stack: the colour family alone');
    eq(colorFontAttrs(s, page({ colr: false }), THEME, 'Georgia, serif'), {}, 'no COLRv1 (Safari today): plain');
    eq(colorFontAttrs(s, page({ ready: new Map() }), THEME, 'Georgia, serif'), {}, 'not loaded (or failed): plain');
    eq(colorFontAttrs(s, null, THEME), {}, 'no page (Node, a still view): plain');
    eq(colorFontAttrs({ weight: 700 }, page(), THEME), {}, 'a style without a colour font');
  },
  "a palette maps the font's first entries to the theme's colour roles; a role the theme lacks keeps the font's colour"() {
    const seen = [];
    const pg = page({ palette: (family, colours) => { seen.push([family, colours]); return '--hsvg-palette-1-1'; } });
    eq(colorFontAttrs({ colorFont: 'badge-colr', palette: ['accent', 'moon', 'sun'] }, pg, THEME).style, 'font-palette: --hsvg-palette-1-1');
    eq(seen, [['hsvg-colr-1-badge-colr', ['#b3261e', null, '#ffd84d']]]);
    eq(colorFontAttrs({ colorFont: 'badge-colr', palette: ['accent'] }, page({ palette: () => null }), THEME).style, undefined, 'no rule written: no palette named');
  },
  'the page part: the fonts the styles name, each once, only font resources; the COLRv1 test is asked once per window'() {
    const styles = { a: { colorFont: 'badge-colr' }, b: { colorFont: 'badge-colr', weight: 700 }, c: { colorFont: 'photo' }, d: { colorFont: 'gone' }, e: { italic: true } };
    eq(colorFontsOf(styles, { 'badge-colr': FONT, photo: { kind: 'image', file: 'p.png' } }), [{ id: 'badge-colr', file: FONT.file }]);
    eq(colorFontsOf(styles, undefined), []);
    let asked = 0;
    const win = { CSS: { supports: (q) => { asked++; return q === 'font-tech(color-COLRv1)'; } } };
    ok(colrSupported(win) && colrSupported(win), 'a browser that draws COLRv1');
    eq(asked, 1, 'asked once');
    eq(colrSupported({ CSS: { supports: () => false } }), false, 'Safari today');
    eq(colrSupported({}), false, 'no CSS.supports: plain');
    eq(colrSupported({ CSS: { supports: () => { throw new Error('syntax'); } } }), false, 'a browser that cannot read the test: plain');
  },
  'drawn runs: the colour font and palette where the page draws COLRv1; plain font and fill without it (7.7)'() {
    const plain = legal(play(coloured()));
    ok(plain.includes('font-style="italic" fill="#4f5b62"') && !plain.includes('hsvg-colr') && !plain.includes('font-palette'), `no page: plain: ${plain}`);
    const p = play(coloured());
    const off = legal(p, page({ colr: false }));
    ok(off.includes('fill="#4f5b62"') && !off.includes('hsvg-colr'), `no COLRv1: plain font, normal fill: ${off}`);
    const on = legal(p, page());
    ok(on.includes('fill="#4f5b62"') && on.includes('font-family="&quot;hsvg-colr-1-badge-colr&quot;, sans-serif"'), `COLRv1: the colour family first, the part's own font after, the fill kept: ${on}`);
    ok(on.includes('style="font-palette: --p-b3261e-ffd84d"'), `the palette from the theme's roles: ${on}`);
    setColorFontPage(p, null);
  },
  'the checker: a colorFont the package does not carry is E-REF-UNKNOWN; so is one of another kind and a palette role a theme lacks'() {
    eq(check(coloured()), [], 'a carried font and known roles');
    let d = check(coloured(f => { delete f['experience.json'].resources; }));
    ok(has(d, 'E-REF-UNKNOWN', 'colorFont badge-colr is no font resource the package carries'), JSON.stringify(d));
    d = check(coloured(f => { f['experience.json'].resources['badge-colr'] = { kind: 'image', file: 'x.png', digest: FONT.digest }; }));
    ok(has(d, 'E-REF-UNKNOWN', 'is a image resource, not a font'), JSON.stringify(d));
    d = check(coloured(f => { f['experience.json'].addons['rich-text'].styles.legal.palette = ['accent', 'moon']; }));
    ok(has(d, 'E-REF-UNKNOWN', '/palette/1') && has(d, 'E-REF-UNKNOWN', 'no colour role moon for its palette'), JSON.stringify(d));
    d = check(coloured(f => { delete f['experience.json'].addons['rich-text'].styles.legal.colorFont; }));
    ok(has(d, 'E-TYPE', 'a palette belongs to a style with a colorFont'), JSON.stringify(d));
  },
  'the checker reads the colour font: a WOFF2 font with a COLR table of version 1 and a CPAL palette; anything else is E-RESOURCE'() {
    const run = (bytes) => {
      const src = { ...mapSource(coloured()), bytes: (rel) => (rel === FONT.file ? bytes : null) };
      return checkExperience(src, schemas()).diags.filter(d => d.code === 'E-RESOURCE').map(d => `${d.path} ${d.message}`);
    };
    eq(run(testFont()), [], 'a COLRv1 font');
    const one = (found, part) => found.length === 1 && found[0].includes(part);
    let d = run(testFont({ colr: 0 }));
    ok(one(d, '/addons/rich-text/styles/legal/colorFont') && one(d, 'COLR table is version 0, not 1'), JSON.stringify(d));
    d = run(testFont({ colr: null }));
    ok(one(d, 'it has no COLR table'), JSON.stringify(d));
    d = run(testFont({ cpal: false }));
    ok(one(d, 'no CPAL table with a palette'), JSON.stringify(d));
    d = run(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'));
    ok(one(d, 'resources.badge-colr') && one(d, 'is no WOFF2 font'), `a script named as the font: one finding, on the resource: ${JSON.stringify(d)}`);
  },
  async 'the page part loads a font only from the package bytes, as bytes: never from an address, never bytes that are not WOFF2'() {
    ok(isWoff2(testFont()) && isWoff2(testFont().buffer) && !isWoff2(new TextEncoder().encode('<svg/>')) && !isWoff2(null), 'the signature test');
    // Package bytes: one face, made from the bytes themselves.
    let pg = fakePage(); const asked = [];
    let a = attach(pg, { assets: async (file) => { asked.push(file); return testFont().buffer; }, assetsUrl: 'https://cdn.example/' });
    await settle();
    eq(asked, [FONT.file]);
    ok(pg.made.length === 1 && pg.made[0].source instanceof ArrayBuffer, `a face from the bytes, not an address: ${typeof pg.made[0]?.source}`);
    eq(a.part.colorFonts().ready, { 'badge-colr': pg.made[0].family });
    eq(a.relaid(), 1, 'the page draws and fits again');
    // No package bytes (a served page, play() with files alone): no face, no address, the runs stay plain.
    pg = fakePage();
    a = attach(pg, { assetsUrl: 'https://cdn.example/' });
    await settle();
    eq([pg.made.length, a.part.colorFonts().ready, a.part.colorFonts().failed], [0, {}, ['badge-colr']]);
    const remote = coloured(f => { f['experience.json'].resources['badge-colr'] = { ...FONT, file: 'https://evil.example/x.woff2' }; })['experience.json'];
    pg = fakePage(); a = attach(pg, { assetsUrl: './' }, remote);
    await settle();
    eq(pg.made.length, 0, 'a remote path in unchecked files is never loaded');
    // Bytes that are not a font: refused before the browser sees them.
    pg = fakePage();
    a = attach(pg, { assets: async () => new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>').buffer });
    await settle();
    eq([pg.made.length, a.part.colorFonts().failed], [0, ['badge-colr']]);
  },
  async 'destroy takes the mount\'s faces and palette rules out of the page; another mount keeps its own'() {
    const pg = fakePage();
    const assets = async () => testFont().buffer;
    const a = attach(pg, { assets }); const b = attach(pg, { assets });
    await settle();
    eq(pg.faces.size, 2, 'one face per mount');
    const page = colorFontPageOf(a.player);
    ok(page.palette(page.ready.get('badge-colr'), ['#b3261e']), 'a palette rule');
    colorFontPageOf(b.player).palette(colorFontPageOf(b.player).ready.get('badge-colr'), ['#b3261e']);
    eq(pg.head.length, 2, 'one palette sheet per mount');
    a.part.destroy();
    eq([pg.faces.size, pg.head.length, colorFontPageOf(a.player)], [1, 1, null], 'the first mount is gone from the page');
    ok([...pg.faces][0].family === colorFontPageOf(b.player).ready.get('badge-colr') && pg.head[0].text.includes(colorFontPageOf(b.player).ready.get('badge-colr')), 'the second mount keeps its face and rule');
    eq(page.palette('x', ['#000000']), null, 'no new rule after destroy');
    b.part.destroy();
    eq([pg.faces.size, pg.head.length], [0, 0]);
    // A font that finishes loading after destroy is not left behind.
    const slow = fakePage(); let release;
    const c = attach(slow, { assets: () => new Promise(r => { release = () => r(testFont().buffer); }) });
    c.part.destroy(); release(); await settle();
    eq([slow.faces.size, c.relaid()], [0, 0]);
  },
  'the schema: colorFont is a resource id; a palette holds 1 to 16 role names'() {
    const bad = (change) => checkExperience(mapSource(coloured(change)), schemas()).diags.filter(d => d.code.startsWith('E-') && d.path.includes('rich-text')).map(d => d.path).join(' ');
    eq(bad(), '', 'the coloured fixture passes the schema');
    ok(/colorFont/.test(bad(f => { f['experience.json'].addons['rich-text'].styles.legal.colorFont = 'Badge Colour'; })), 'a family name is not a resource id');
    ok(/palette/.test(bad(f => { f['experience.json'].addons['rich-text'].styles.legal.palette = []; })), 'an empty palette');
    ok(/palette/.test(bad(f => { f['experience.json'].addons['rich-text'].styles.legal.palette = Array(17).fill('accent'); })), 'more than colorFontPaletteRoles (16)');
  },
};
