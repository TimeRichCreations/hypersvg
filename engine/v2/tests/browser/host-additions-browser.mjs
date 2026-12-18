// Host additions to the HyperSVG mounts, in a real browser. Run alone (it starts a browser):
//   node engine/v2/tests/browser/host-additions-browser.mjs
// Checks, with the lamp fixture (engine/v2/tests/k2f-fixture):
// - the drawing's proportions: mount, mountAsync without integrity and mountAsync with integrity give a box with a
//   width and no height the viewBox's proportions, as <hypersvg-asset> does; a box with a height keeps it;
// - lenient start inputs: mountAsync (both paths) skips a name the asset does not declare, warns once through onError
//   with W-HOST-INPUT-UNKNOWN, and plays with the other start inputs; a bad value still refuses;
// - loading="lazy" on the element: below the screen it fetches nothing and keeps its fallback; scrolled near, it plays;
//   an element without loading plays at once wherever it is; mountAsync with loading: 'lazy' settles only once its
//   element is scrolled near;
// - without IntersectionObserver a lazy element plays at once;
// - controls="pointer-only" on the element (and the controls option of mount and mountAsync, both paths): the drawn
//   controls have no tabindex, Tab goes from the page's own wrapping control straight to the next one, and a click on
//   the drawn switch still turns it; without it the controls have their tab stops;
// - host.bounds(): the drawn art's box in page pixels, inside the element's box, the same after a scroll, null for an
//   element that is hidden and after destroy; the slider's band and the focus ring are not counted;
// - the box rule is the same at mountAsync and the element: an inline box becomes a block; the page's aspect-ratio
//   stays;
// - check(): a good file is ok with the integrity value, and that value places it on the lean path; a changed file is
//   refused with the code a mount gives; nothing is added to the page; a full player that does not load is E-HOST-ERROR.
// Playwright must already be installed (PW_PATH; PW_CHANNEL=chrome uses the installed browser).
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { packAsset } from '../../tools/pack.mjs';
import { readAsset } from '../../src/asset.mjs';
import { viewBoxSize } from '../../web/aspect-web.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const pw = require(process.env.PW_PATH ? path.join(process.env.PW_PATH, 'node_modules', 'playwright') : 'playwright');
const engine = pw[process.env.PW_BROWSER || 'chromium'];

const problems = [];
const want = (cond, msg) => { if (!cond) problems.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'hostadd-'));

const fixture = path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture');
const lamp = fs.readFileSync((await packAsset(fixture, temp())).svgPath, 'utf8');
const sri = `sha256-${crypto.createHash('sha256').update(lamp, 'utf8').digest('base64')}`;
const [vw, vh] = viewBoxSize(readAsset(lamp).files[readAsset(lamp).drawing]);
const ratio = vh / vw;

const virtual = {
  '/lamp.svg': ['image/svg+xml', lamp],
  '/lazy.svg': ['image/svg+xml', lamp], // only the lazy element asks for this address
  '/fit.html': ['text/html', `<!doctype html><meta charset="utf-8"><style>body{margin:0}div{width:400px}</style>
<div id="sync"></div><div id="checked"></div><div id="lean"></div><div id="tall" style="height:120px"></div><div id="spare"></div>
<span id="inl" style="width:400px"></span><div id="own" style="aspect-ratio: 2 / 1"></div>
<hypersvg-asset id="el-inline" src="/lamp.svg" integrity="${sri}" style="width:400px"></hypersvg-asset>
<hypersvg-asset id="el-own" src="/lamp.svg" integrity="${sri}" style="width:400px;aspect-ratio:2 / 1"></hypersvg-asset>
<script type="module" src="/engine/v2/web/asset-lean.mjs"></script>
<script type="module">
import { mount, mountAsync, sharedSchemas } from '/engine/v2/web/asset-web.mjs';
const svg = await fetch('/lamp.svg').then(r => r.text());
const schemas = await sharedSchemas();
const $ = (id) => document.getElementById(id);
const heard = { checked: [], lean: [] };
const code = async (fn) => { try { await fn(); return null; } catch (e) { return e.code || e.name; } };
const sync = mount($('sync'), svg, {}, { schemas });
const checked = await mountAsync($('checked'), svg, { outfit: 'party', bright: 0.9 }, { onError: (w) => heard.checked.push(w.code + ' ' + w.name) });
const lean = await mountAsync($('lean'), svg, { outfit: 'party', shade: 'sky' }, { integrity: ${JSON.stringify(sri)}, onError: (w) => heard.lean.push(w.code + ' ' + w.name) });
await mountAsync($('tall'), svg, {}, { integrity: ${JSON.stringify(sri)} });
window.result = {
  heights: ['sync', 'checked', 'lean', 'tall'].map(id => $(id).clientHeight),
  styles: ['sync', 'checked', 'lean', 'tall'].map(id => $(id).style.aspectRatio),
  heard, values: [checked.read('bright'), lean.read('shade')],
  bad: await code(() => mountAsync($('spare'), svg, { bright: 2, outfit: 'x' }, { integrity: ${JSON.stringify(sri)}, onError: () => {} })),
  badBox: $('spare').style.aspectRatio, badKids: $('spare').children.length,
  drawn: ['sync', 'checked', 'lean'].map(id => !!$(id).querySelector('svg')),
  // The same box rule at every mount: an inline element becomes a block; the page's own aspect-ratio stays.
  boxes: await (async () => {
    await mountAsync($('inl'), svg, {}, { integrity: ${JSON.stringify(sri)} });
    await mountAsync($('own'), svg, {}, { integrity: ${JSON.stringify(sri)} });
    await customElements.whenDefined('hypersvg-asset');
    await $('el-inline').ready; await $('el-own').ready;
    return ['inl', 'el-inline', 'own', 'el-own'].map(id => [getComputedStyle($(id)).display, $(id).style.aspectRatio.replace(/ /g, ''), $(id).clientHeight]);
  })(),
};
</script>`],
  '/lazy.html': ['text/html', `<!doctype html><meta charset="utf-8"><style>body{margin:0}hypersvg-asset,div.box{display:block;width:400px}</style>
<script type="module" src="/engine/v2/web/asset-lean.mjs"></script>
<hypersvg-asset id="near" src="/lamp.svg" integrity="${sri}" loading="lazy"><img src="/lamp.svg" alt="fallback"></hypersvg-asset>
<div style="height:4000px"></div>
<hypersvg-asset id="eager" src="/lamp.svg" integrity="${sri}"><img src="/lamp.svg" alt="fallback"></hypersvg-asset>
<hypersvg-asset id="far" src="/lazy.svg" integrity="${sri}" loading="lazy" bright="0.25"><img src="/lamp.svg" alt="fallback"></hypersvg-asset>
<div style="height:4000px"></div>
<div class="box" id="later"></div>`],
};

virtual['/controls.html'] = ['text/html', `<!doctype html><meta charset="utf-8"><style>body{margin:0}hypersvg-asset,div.box{display:block;width:400px}</style>
<script type="module" src="/engine/v2/web/asset-lean.mjs"></script>
<button id="before">before</button>
<div id="wrap" role="button" tabindex="0" aria-label="Lamp"><hypersvg-asset id="quiet" src="/lamp.svg" integrity="${sri}" controls="pointer-only"></hypersvg-asset></div>
<button id="after">after</button>
<hypersvg-asset id="loud" src="/lamp.svg" integrity="${sri}"></hypersvg-asset>
<div class="box" id="sync"></div><div class="box" id="checked"></div><div class="box" id="lean"></div><div class="box" id="hidden" style="display:none"></div>`];

const requests = [];
const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  requests.push(url.pathname);
  const v = virtual[url.pathname];
  if (v) { res.writeHead(200, { 'content-type': v[0] }); return res.end(v[1]); }
  const p = path.join(repo, ...url.pathname.split('/').filter(Boolean).map(decodeURIComponent));
  if (!p.startsWith(repo) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await engine.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const pageErrors = [];
const open = async (url, { script = null } = {}) => {
  const tab = await browser.newPage({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  tab.on('pageerror', e => pageErrors.push(`${url}: ${e.message}`));
  if (script) await tab.addInitScript(script);
  await tab.goto(base + url);
  return tab;
};
const near = (a, b) => Math.abs(a - b) <= 1;

try {
  // ---------- the drawing's proportions; lenient start inputs ----------
  {
    const tab = await open('/fit.html');
    await tab.waitForFunction(() => window.result, null, { timeout: 30000 });
    const r = await tab.evaluate(() => window.result);
    const h = Math.round(400 * ratio);
    want(r.heights.slice(0, 3).every(x => near(x, h)) && r.styles.slice(0, 3).every(s => s.replace(/\s/g, '') === `${vw}/${vh}`),
      `mount, mountAsync and mountAsync with integrity give a box with no height the viewBox's proportions (${r.heights.slice(0, 3).join(', ')}; want ${h}; ${r.styles.slice(0, 3).join(' | ')})`);
    want(r.heights[3] === 120 && r.styles[3] === '', `a box with a height keeps it (${r.heights[3]}, "${r.styles[3]}")`);
    want(r.drawn.every(Boolean), 'each one plays');
    want(JSON.stringify(r.heard) === JSON.stringify({ checked: ['W-HOST-INPUT-UNKNOWN outfit'], lean: ['W-HOST-INPUT-UNKNOWN outfit'] }), `a start input the asset does not declare is skipped with one warning, on both paths (${JSON.stringify(r.heard)})`);
    want(r.values[0] === 0.9 && r.values[1] === 'sky', `the other start inputs are written (${r.values.join(', ')})`);
    want(r.boxes[0][0] === 'block' && r.boxes[1][0] === 'block' && r.boxes[0][1] === `${vw}/${vh}` && r.boxes[1][1] === `${vw}/${vh}` && near(r.boxes[0][2], h) && near(r.boxes[1][2], h),
      `an inline box (a span, the element) becomes a block with the viewBox's proportions, the same at mountAsync and the element (${JSON.stringify(r.boxes.slice(0, 2))})`);
    want(r.boxes[2][1] === '2/1' && r.boxes[3][1] === '2/1' && near(r.boxes[2][2], 200) && near(r.boxes[3][2], 200), `the page's own aspect-ratio stays, at mountAsync and the element (${JSON.stringify(r.boxes.slice(2))})`);
    want(r.bad === 'E-RANGE' && r.badBox === '' && r.badKids === 0, `a bad value still refuses; the box is as it was (${r.bad}, "${r.badBox}", ${r.badKids})`);
    await tab.close();
  }

  // ---------- loading="lazy" ----------
  {
    requests.length = 0;
    const tab = await open('/lazy.html');
    const state = () => tab.evaluate(() => Object.fromEntries(['near', 'eager', 'far'].map(id => {
      const el = document.getElementById(id);
      return [id, { playing: !!el.host, fallback: !!el.querySelector('img[alt="fallback"]'), ready: el.ready instanceof Promise }];
    })));
    await tab.evaluate(async () => { await customElements.whenDefined('hypersvg-asset'); await document.getElementById('near').ready; await document.getElementById('eager').ready; });
    await tab.waitForTimeout(300);
    let s = await state();
    want(s.near.playing && s.eager.playing, `a lazy element on the screen and an eager one below it play (${JSON.stringify([s.near, s.eager])})`);
    want(!s.far.playing && s.far.fallback && s.far.ready && !requests.includes('/lazy.svg'), `a lazy element below the screen fetches nothing, keeps its fallback and has ready already (${JSON.stringify(s.far)})`);
    const bright = await tab.evaluate(async () => {
      const el = document.getElementById('far');
      el.scrollIntoView();
      const host = await el.ready;
      return host.read('bright');
    });
    s = await state();
    want(s.far.playing && !s.far.fallback && requests.includes('/lazy.svg') && bright === 0.25, `scrolled near, it fetches, plays and takes its attributes (bright ${bright})`);

    // mountAsync with loading: 'lazy'
    const lazy = await tab.evaluate(async (sri) => {
      const { mountAsync } = await import('/engine/v2/web/asset-lean.mjs');
      const svg = await fetch('/lamp.svg').then(r => r.text());
      const el = document.getElementById('later');
      let done = false;
      const p = mountAsync(el, svg, {}, { integrity: sri, loading: 'lazy' }).then((h) => { done = true; return h; });
      await new Promise(r => setTimeout(r, 300));
      const before = { done, kids: el.children.length };
      el.scrollIntoView();
      const host = await p;
      return { before, after: { done, kids: el.children.length, host: typeof host.read === 'function' } };
    }, sri);
    want(!lazy.before.done && lazy.before.kids === 0 && lazy.after.done && lazy.after.kids > 0 && lazy.after.host, `mountAsync with loading: 'lazy' waits until its element is scrolled near, then plays (${JSON.stringify(lazy)})`);
    await tab.close();
  }

  // ---------- no IntersectionObserver: a lazy element plays at once ----------
  {
    const tab = await open('/lazy.html', { script: 'delete window.IntersectionObserver;' });
    const playing = await tab.evaluate(async () => { await customElements.whenDefined('hypersvg-asset'); const h = await document.getElementById('far').ready; return !!h && typeof IntersectionObserver === 'undefined'; });
    want(playing, 'without IntersectionObserver a lazy element below the screen plays at once');
    await tab.close();
  }
  // ---------- pointer-only controls; bounds(); check() ----------
  {
    const tab = await open('/controls.html');
    await tab.evaluate(async () => { await customElements.whenDefined('hypersvg-asset'); await document.getElementById('quiet').ready; await document.getElementById('loud').ready; });
    const stops = await tab.evaluate(async (sri) => {
      const { mount, mountAsync, sharedSchemas } = await import('/engine/v2/web/asset-web.mjs');
      const svg = await fetch('/lamp.svg').then(r => r.text());
      const schemas = await sharedSchemas();
      const $ = (id) => document.getElementById(id);
      mount($('sync'), svg, {}, { schemas, controls: 'pointer-only' });
      await mountAsync($('checked'), svg, {}, { controls: 'pointer-only' });
      await mountAsync($('lean'), svg, {}, { integrity: sri, controls: 'pointer-only' });
      const count = (id) => ({ controls: $(id).querySelectorAll('[data-player-control]').length, stops: $(id).querySelectorAll('[data-player-control][tabindex]').length });
      let bad = null; try { await mountAsync($('hidden'), svg, {}, { integrity: sri, controls: 'keys' }); } catch (e) { bad = e.code; }
      return { quiet: count('quiet'), loud: count('loud'), sync: count('sync'), checked: count('checked'), lean: count('lean'), bad };
    }, sri);
    want(stops.loud.controls > 0 && stops.loud.stops > 0, `without the option the drawn controls have tab stops (${JSON.stringify(stops.loud)})`);
    want(['quiet', 'sync', 'checked', 'lean'].every(k => stops[k].controls === stops.loud.controls && stops[k].stops === 0), `controls pointer-only: the same controls, no tabindex, on the element, mount and mountAsync on both paths (${JSON.stringify(stops)})`);
    want(stops.bad === 'E-TYPE', `a bad controls value refuses with E-TYPE (${stops.bad})`);
    await tab.focus('#before');
    const order = [];
    for (let i = 0; i < 2; i++) { await tab.keyboard.press('Tab'); order.push(await tab.evaluate(() => document.activeElement.id || document.activeElement.tagName)); }
    want(JSON.stringify(order) === JSON.stringify(['wrap', 'after']), `Tab goes from the page's wrapping control straight to the next one (${order.join(' > ')})`);
    const turned = await tab.evaluate(async () => {
      const el = document.getElementById('quiet');
      const before = el.read('on');
      const target = el.querySelector('[data-player-control][role=checkbox]');
      const b = target.getBoundingClientRect();
      return { before, x: b.left + b.width / 2, y: b.top + b.height / 2 };
    });
    await tab.mouse.click(turned.x, turned.y);
    await tab.waitForTimeout(200);
    const now = await tab.evaluate(() => ({ on: document.getElementById('quiet').read('on'), focus: document.activeElement.id || document.activeElement.tagName }));
    want(now.on === !turned.before, `a click on the drawn switch still turns it (${turned.before} -> ${now.on}; focus on ${now.focus})`);

    // bounds()
    const b = await tab.evaluate(async () => {
      const el = document.getElementById('loud');
      const r = el.getBoundingClientRect();
      const box = { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height };
      const one = el.host.bounds();
      window.scrollTo(0, 200);
      await new Promise(go => requestAnimationFrame(() => requestAnimationFrame(go)));
      const two = el.host.bounds();
      const { mountAsync } = await import('/engine/v2/web/asset-lean.mjs');
      const svg = await fetch('/lamp.svg').then(t => t.text());
      const sri = document.getElementById('loud').getAttribute('integrity');
      const hidden = await mountAsync(document.getElementById('hidden'), svg, {}, { integrity: sri });
      const none = hidden.bounds();
      hidden.destroy();
      const closed = hidden.bounds();
      // The focus ring's copy and the slider's band are the engine's, not the art: focused by a key, the box stays.
      window.scrollTo(0, 0);
      await new Promise(go => requestAnimationFrame(() => requestAnimationFrame(go)));
      const three = el.host.bounds();
      el.querySelector('[data-player-control][role=slider]').focus();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', code: 'ShiftLeft', bubbles: true }));
      await new Promise(go => requestAnimationFrame(() => requestAnimationFrame(go)));
      const focused = el.host.bounds();
      const bands = el.querySelectorAll('[data-hsvg-band]').length;
      return { box, one, two, none, closed, three, focused, bands };
    });
    const inside = b.one && b.one.width > 0 && b.one.height > 0 && b.one.x >= b.box.x - 1 && b.one.y >= b.box.y - 1 && b.one.x + b.one.width <= b.box.x + b.box.width + 1 && b.one.y + b.one.height <= b.box.y + b.box.height + 1;
    want(inside, `bounds() is the art's box in page pixels, inside the element (${JSON.stringify(b.one)} in ${JSON.stringify(b.box)})`);
    want(b.two && ['x', 'y', 'width', 'height'].every(k => near(b.one[k], b.two[k])), `bounds() is the same after a scroll (${JSON.stringify(b.two)})`);
    want(b.none === null && b.closed === null, `null for a hidden element, and after destroy (${b.none}, ${b.closed})`);
    want(b.bands > 0 && b.focused && ['x', 'y', 'width', 'height'].every(k => near(b.three[k], b.focused[k])), `the slider's band and the focus ring are not the art: focused, the box is the same (${JSON.stringify(b.three)} vs ${JSON.stringify(b.focused)}, ${b.bands} bands)`);

    // check()
    const c = await tab.evaluate(async () => {
      const { check, mountAsync } = await import('/engine/v2/web/asset-lean.mjs');
      const svg = await fetch('/lamp.svg').then(t => t.text());
      const kids = document.body.querySelectorAll('*').length;
      const good = await check(svg);
      const bad = await check(svg.replace('Brightness\\"', 'Dimmer\\"'));
      const added = document.body.querySelectorAll('*').length - kids;
      const setup = await check(svg, { fullPlayer: '/no/such/hypersvg-asset.js' });
      const el = document.createElement('div'); el.className = 'box'; document.body.append(el);
      const host = await mountAsync(el, svg, {}, { integrity: good.integrity });
      return { good: { ok: good.ok, integrity: good.integrity }, bad: { ok: bad.ok, code: bad.code, integrity: bad.integrity }, added, plays: typeof host.read === 'function', setup: { ok: setup.ok, code: setup.code } };
    });
    want(c.good.ok && c.good.integrity === sri && c.plays, `check() passes a good file with its integrity value, which places it on the lean path (${JSON.stringify(c.good)})`);
    want(!c.bad.ok && c.bad.code === 'E-PACKAGE-DIGEST' && c.bad.integrity === null, `check() refuses a changed file with the code a mount gives (${JSON.stringify(c.bad)})`);
    want(c.added === 0, `check() adds nothing to the page (${c.added})`);
    want(c.setup.ok === false && c.setup.code === 'E-HOST-ERROR', `check() with a full player that does not load resolves with E-HOST-ERROR, not blaming the file (${JSON.stringify(c.setup)})`);
    await tab.close();
  }
  want(pageErrors.length === 0, `no page errors${pageErrors.length ? `: ${pageErrors.join(' | ')}` : ''}`);
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? `${problems.length} problems` : 'host additions browser: all checks pass');
process.exit(problems.length ? 1 : 0);
