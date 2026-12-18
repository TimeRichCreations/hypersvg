// Sliders and dials on scaled pages. Run alone (it starts a browser):
// node engine/v2/tests/browser/scaled-pages-browser.mjs [--engine chromium|firefox|webkit]
// Themes and page builders zoom or scale what they hold. The two-knob fixture (engine/v2/tests/k1-fixture: a line
// slider with 6 stops and two dials with 11) is played on five pages:
// - plain;
// - zoom: CSS zoom 1.5 on <body>;
// - scale: transform: scale(0.5) on <body>;
// - nested: zoom 1.25 on <html>, scale(0.8) on <body> and scale(0.75) on the player's stage;
// - turned: the slider's slot turned -25 degrees and a dial's slot 20 degrees in the drawing, inside scale(0.6);
// - scrolled: the page scrolled down 500 px under a tall top margin;
// - rotated: the player's stage turned 15 degrees by CSS (a rotated wrapper);
// - left out: scale(0.5) on <body>, in a browser whose getScreenCTM leaves that scale out (made here by wrapping
//   getScreenCTM, as some browsers do with CSS zoom or a wrapper's scale): only the check against the page
//   (web/drag-web.mjs screen) keeps the pointer right. The old pointer maths fail this case.
// And a drag item (the k2e sorting fixture) on the scale, rotated and left out pages: picked up, it stays under the
// pointer while held, and dropped on its bin it is sorted.
// On each, read only from the page (getBoundingClientRect and aria-valuenow):
// - the slider: Home and End give the ends of its travel on screen; a drag from its handle to 60% of the way gives
//   0.6 and the handle stays under the pointer while held; a drag back to 20% gives 0.2; a press on its band at the
//   far end gives 1;
// - the dial: from Home, a pointer a quarter and a half turn round the pivot on screen (135 and 216 degrees) gives
//   0.5 and then 0.8; a tap on the ring straight out from where the dial points at 0.5 gives 0.5.
// It also says whether the browser's getScreenCTM agreed with the page (an info line, not a check).
// Assumes the standard CSS zoom (Chromium 128+, Firefox 126+): clientX and getBoundingClientRect share one space.
// Playwright must already be installed (PW_PATH, or a global install). It is never a dependency.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const { pack } = await import(pathToFileURL(path.join(repo, 'engine', 'v2', 'tools', 'pack.mjs')).href);
const { launchBrowser, loadPlaywright } = await import(pathToFileURL(path.join(repo, 'engine', 'v2', 'tools', 'proof', 'browser.mjs')).href);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hsvg-scaled-'));
const ei = process.argv.indexOf('--engine');
const engine = ei > 0 ? process.argv[ei + 1] : 'chromium';

// The fixture as it is, and with its slots turned in the drawing.
function fixture(name, turned) {
  const dir = path.join(tmp, name);
  fs.cpSync(path.join(repo, 'engine', 'v2', 'tests', 'k1-fixture'), dir, { recursive: true });
  if (turned) {
    const f = path.join(dir, 'scenes', 's', 's.svg');
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8')
      .replace('transform="translate(40 40)"', 'transform="translate(40 40) rotate(20 100 100)"')
      .replace('transform="translate(160 300)"', 'transform="translate(160 330) rotate(-25)"'));
  }
  return dir;
}

const CASES = {
  plain: { css: {} },
  zoom: { css: { body: 'zoom:1.5' } },
  scale: { css: { body: 'transform:scale(0.5);transform-origin:0 0' } },
  nested: { css: { html: 'zoom:1.25', body: 'transform:scale(0.8);transform-origin:0 0', stage: 'transform:scale(0.75);transform-origin:0 0' } },
  turned: { css: { body: 'transform:scale(0.6);transform-origin:0 0' }, turned: true, dialTurn: 20 },
  scrolled: { css: { body: 'padding-top:600px;padding-bottom:1600px' }, scroll: 500 },
  rotated: { css: { stage: 'transform:scale(0.7) rotate(15deg);transform-origin:50% 50%' }, dialTurn: 15 },
  'left out': { css: { body: 'transform:scale(0.5);transform-origin:0 0' }, leftOut: 0.5 },
};
// Applies a case to an open page: its CSS, its scroll, and for leftOut a getScreenCTM that leaves the body's CSS scale
// out (scale about the body's corner, the transform's origin).
const setUp = (page, kase) => page.evaluate(({ css, scroll, leftOut }) => {
  if (css.html) document.documentElement.style.cssText += `;${css.html}`;
  if (css.body) document.body.style.cssText += `;${css.body}`;
  if (css.stage) document.getElementById('stage').style.cssText += `;${css.stage}`;
  if (scroll) window.scrollTo(0, scroll);
  if (leftOut) {
    const b = document.body.getBoundingClientRect();
    const real = SVGGraphicsElement.prototype.getScreenCTM;
    SVGGraphicsElement.prototype.getScreenCTM = function () { const m = real.call(this); return m && new DOMMatrix().translate(b.left, b.top).scale(1 / leftOut).translate(-b.left, -b.top).multiply(m); };
  }
}, { css: kase.css, scroll: kase.scroll || 0, leftOut: kase.leftOut || 0 });
const VIEW = { width: 1200, height: 800 };

const problems = [];
const want = (cond, msg) => { if (!cond) problems.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };
const near = (a, b, d) => Math.abs(a - b) <= d;
const rad = (a) => a * Math.PI / 180;

const pw = engine === 'chromium' ? null : loadPlaywright();
const browser = engine === 'chromium' ? await launchBrowser() : await pw[engine].launch({ headless: true });
const built = {};
async function pageFile(turned, from = null) {
  const name = from || (turned ? 'turned' : 'plain');
  if (!built[name]) {
    const out = path.join(tmp, `out-${name}`);
    await pack(from ? path.join(repo, 'engine', 'v2', 'tests', from) : fixture(name, turned), out, { test: true });
    built[name] = path.join(out, fs.readdirSync(out).find(f => f.endsWith('.html')));
  }
  return built[name];
}

try {
  for (const [name, kase] of Object.entries(CASES)) {
    const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(await pageFile(kase.turned)).href);
    await page.waitForFunction(() => window.hsvg?.input?.items, null, { timeout: 20000 });
    await setUp(page, kase);
    await page.waitForTimeout(700);
    const wait = (ms = 250) => page.waitForTimeout(ms);
    // The sliders on the page: their element id, kind (line or dial, from the engine's band under it) and band.
    const sliders = await page.evaluate(() => window.hsvg.input.items().filter(i => i.role === 'slider').map((i) => {
      const el = document.getElementById(i.id);
      const band = [...el.parentNode.children].find(x => x.hasAttribute('data-hsvg-band') && x.nextElementSibling === el);
      return { id: i.id, kind: band?.tagName === 'circle' ? 'dial' : 'line' };
    }));
    const line = sliders.find(s => s.kind === 'line'); const dial = sliders.find(s => s.kind === 'dial');
    want(line && dial, `${name}: a line slider and a dial on the page`);
    if (!line || !dial) { await ctx.close(); continue; }
    // A slider as the page draws it: its centre, its band's box and its value.
    const look = (id) => page.evaluate((id) => {
      const el = document.getElementById(id);
      const band = [...el.parentNode.children].find(x => x.hasAttribute('data-hsvg-band') && x.nextElementSibling === el);
      const r = el.getBoundingClientRect(); const b = band.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, band: { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height }, v: Number(el.getAttribute('aria-valuenow')) };
    }, id);
    const key = async (id, k) => { await page.focus(`[id="${id}"]`); await page.keyboard.press(k); await wait(); return look(id); };
    const onScreen = (p) => p.x >= 0 && p.y >= 0 && p.x <= VIEW.width && p.y <= VIEW.height;
    // Info: whether getScreenCTM agreed with the page for the slider's band.
    const agrees = await page.evaluate((id) => {
      const el = document.getElementById(id);
      const band = [...el.parentNode.children].find(x => x.hasAttribute('data-hsvg-band') && x.nextElementSibling === el);
      const m = band.getScreenCTM(); const r = band.getBoundingClientRect();
      const x = +band.getAttribute('x'); const y = +band.getAttribute('y'); const w = +band.getAttribute('width'); const h = +band.getAttribute('height');
      const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => new DOMPoint(a, b).matrixTransform(m));
      const l = Math.min(...pts.map(p => p.x)); const t = Math.min(...pts.map(p => p.y)); const rr = Math.max(...pts.map(p => p.x)); const bb = Math.max(...pts.map(p => p.y));
      return Math.max(Math.abs(l - r.left), Math.abs(t - r.top), Math.abs(rr - r.right), Math.abs(bb - r.bottom));
    }, line.id);
    console.log(`info ${name}: ${engine} getScreenCTM ${agrees <= 0.5 ? 'agrees with' : `differs by ${agrees.toFixed(1)} px from`} getBoundingClientRect`);

    // The line slider.
    const home = await key(line.id, 'Home'); const end = await key(line.id, 'End');
    want(home.v === 0 && end.v === 1, `${name}: slider Home gives ${home.v}, End gives ${end.v}`);
    want(onScreen(home) && onScreen(end) && Math.hypot(end.x - home.x, end.y - home.y) > 40, `${name}: slider travel on screen (${home.x.toFixed(0)},${home.y.toFixed(0)} -> ${end.x.toFixed(0)},${end.y.toFixed(0)})`);
    const along = (f) => ({ x: home.x + f * (end.x - home.x), y: home.y + f * (end.y - home.y) });
    const drag = async (from, to, check) => {
      await page.mouse.move(from.x, from.y); await page.mouse.down();
      for (let i = 1; i <= 12; i++) await page.mouse.move(from.x + (to.x - from.x) * i / 12, from.y + (to.y - from.y) * i / 12);
      await wait(120);
      const held = check ? await look(line.id) : null;
      await page.mouse.up(); await wait();
      return { held, after: await look(line.id) };
    };
    await key(line.id, 'Home');
    let r = await drag(home, along(0.6), true);
    want(near(r.after.v, 0.6, 1e-6), `${name}: a drag to 60% of the travel gives ${r.after.v}`);
    const to6 = along(0.6);
    want(Math.hypot(r.held.x - to6.x, r.held.y - to6.y) <= 3, `${name}: the handle stays under the pointer while held (${Math.hypot(r.held.x - to6.x, r.held.y - to6.y).toFixed(1)} px apart)`);
    r = await drag({ x: r.after.x, y: r.after.y }, along(0.2), false);
    want(near(r.after.v, 0.2, 1e-6), `${name}: a drag back to 20% gives ${r.after.v}`);
    await page.mouse.move(end.x, end.y); await page.mouse.down(); await page.mouse.up(); await wait();
    const pressed = await look(line.id);
    want(near(pressed.v, 1, 1e-6), `${name}: a press on the band at the far end gives ${pressed.v}`);

    // The dial.
    const d0 = await key(dial.id, 'Home');
    want(d0.v === 0, `${name}: dial Home gives ${d0.v}`);
    const c = d0.band; const rr = Math.max(14, 0.3 * Math.min(c.w, c.h));
    want(onScreen({ x: c.x - rr, y: c.y - rr }) && onScreen({ x: c.x + rr, y: c.y + rr }), `${name}: the dial is on screen (pivot ${c.x.toFixed(0)},${c.y.toFixed(0)}, ${rr.toFixed(0)} px out)`);
    const at = (a) => ({ x: c.x + Math.cos(rad(a)) * rr, y: c.y + Math.sin(rad(a)) * rr });
    const start = -90 + (kase.dialTurn || 0);
    const p0 = at(start);
    await page.mouse.move(p0.x, p0.y); await page.mouse.down();
    for (let a = 4; a <= 135; a += 4) { const p = at(start + a); await page.mouse.move(p.x, p.y); }
    const p1 = at(start + 135); await page.mouse.move(p1.x, p1.y); await wait(120);
    const half = await look(dial.id);
    for (let a = 139; a <= 216; a += 4) { const p = at(start + a); await page.mouse.move(p.x, p.y); }
    const p2 = at(start + 216); await page.mouse.move(p2.x, p2.y); await wait(120);
    const most = await look(dial.id);
    await page.mouse.up(); await wait();
    want(near(half.v, 0.5, 1e-6), `${name}: a dial turned 135 degrees on screen gives ${half.v}`);
    want(near(most.v, 0.8, 1e-6), `${name}: a dial turned 216 degrees on screen gives ${most.v}`);
    // A tap straight out from the pivot where the dial points at 0.5 (its drawn angle: up, turned with its slot).
    await key(dial.id, 'Home');
    const tap = { x: c.x + Math.cos(rad(start)) * 0.7 * Math.min(c.w, c.h) / 2, y: c.y + Math.sin(rad(start)) * 0.7 * Math.min(c.w, c.h) / 2 };
    await page.mouse.move(tap.x, tap.y); await page.mouse.down(); await page.mouse.up(); await wait();
    const tapped = await look(dial.id);
    want(near(tapped.v, 0.5, 1e-6), `${name}: a tap on the ring where 0.5 is drawn gives ${tapped.v}`);

    want(!errors.length && !(await page.evaluate(() => window.hsvg.errors?.length || 0)), `${name}: no page or engine error ${errors.join(' | ')}`);
    await ctx.close();
  }

  // A drag item: the apple of the sorting fixture, dragged to the compost bin.
  for (const name of ['scale', 'rotated', 'left out']) {
    const kase = CASES[name];
    const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(await pageFile(false, 'k2e-fixture')).href);
    await page.waitForFunction(() => window.hsvg?.input?.items, null, { timeout: 20000 });
    await setUp(page, kase);
    await page.waitForTimeout(700);
    const centre = (sel) => page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
    const apple = await page.evaluate(() => window.hsvg.input.items().find(i => i.cid === 'apple').id);
    const a = await centre(`[id="${apple}"]`); const b = await centre('[id$="compost-bin"]');
    await page.mouse.move(a.x, a.y); await page.mouse.down();
    for (let i = 1; i <= 12; i++) await page.mouse.move(a.x + (b.x - a.x) * i / 12, a.y + (b.y - a.y) * i / 12);
    await page.waitForTimeout(150);
    const held = await centre(`[id="${apple}"]`);
    const off = Math.hypot(held.x - b.x, held.y - b.y);
    want(off <= 3, `drag ${name}: the apple stays under the pointer while held (${off.toFixed(1)} px apart, moved ${Math.hypot(b.x - a.x, b.y - a.y).toFixed(0)} px)`);
    await page.mouse.up(); await page.waitForTimeout(400);
    const sorted = await page.evaluate(() => window.hsvg.input.items().find(i => i.cid === 'apple').disabled);
    want(sorted, `drag ${name}: dropped on the compost bin, the apple is sorted`);
    want(!errors.length && !(await page.evaluate(() => window.hsvg.errors?.length || 0)), `drag ${name}: no page or engine error ${errors.join(' | ')}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (problems.length) { console.log(`scaled-pages-browser: ${problems.length} problem(s)`); process.exit(1); }
console.log('scaled-pages-browser: ok');
