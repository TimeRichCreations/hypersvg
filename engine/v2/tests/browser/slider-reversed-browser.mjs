// Arrow keys on a slider drawn backwards (5.11). Run alone (it starts a browser):
// node engine/v2/tests/browser/slider-reversed-browser.mjs
// The starter kit's slider, as drawn (forwards, range [0, 224]) and drawn backwards (range [224, 0]: the value grows
// as the handle moves left). On both:
// - Right moves the handle right on screen and Left moves it left;
// - Up gives more and Down less; Home gives the minimum and End the maximum.
// Playwright must already be installed (PW_PATH, or a global install). It is never a dependency.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const { pack } = await import(pathToFileURL(path.join(repo, 'engine', 'v2', 'tools', 'pack.mjs')).href);
const { launchBrowser } = await import(pathToFileURL(path.join(repo, 'engine', 'v2', 'tools', 'proof', 'browser.mjs')).href);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hsvg-rev-'));

// The kit slider in a slot, forwards or backwards.
function slider(name, backwards) {
  const dir = path.join(tmp, name);
  const kit = path.join(repo, 'library', '2.0', 'hsvg-starter', 'blocks', 'slider');
  fs.mkdirSync(path.join(dir, 'components', 'slider'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'scenes', 's'), { recursive: true });
  fs.copyFileSync(path.join(kit, 'slider.svg'), path.join(dir, 'components', 'slider', 'slider.svg'));
  const c = JSON.parse(fs.readFileSync(path.join(kit, 'component.json'), 'utf8'));
  if (backwards) {
    c.controls.slide.range = [224, 0];
    c.bindings = c.bindings.filter(b => b.id !== 'fill');
    c.bindings.find(b => b.id === 'handle-place').move = '(1 - level / 100) * 224';
  }
  fs.writeFileSync(path.join(dir, 'components', 'slider', 'component.json'), JSON.stringify(c));
  fs.writeFileSync(path.join(dir, 'experience.json'), JSON.stringify({ format: 'hsvg/2.0', kind: 'experience', id: name, about: { title: 'A slider' }, blocks: { slider: 'components/slider/component.json' }, story: { start: 's', scenes: { s: 'scenes/s/scene.json' } } }));
  fs.writeFileSync(path.join(dir, 'scenes', 's', 'scene.json'), JSON.stringify({ format: 'hsvg/2.0', kind: 'scene', id: 's', drawing: 's.svg', uses: [{ id: 'level', use: 'slider', into: 'slot' }] }));
  fs.writeFileSync(path.join(dir, 'scenes', 's', 's.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" data-hsvg-version="2.0" data-hsvg-kind="screen"><title>A slider</title><rect width="960" height="600" fill="#fff4d8" data-hsvg-layer="backdrop"/><g id="slot" data-hsvg-kind="part" data-hsvg-slot="slot" transform="translate(270 260) scale(1.5)"/></svg>');
  return dir;
}

const problems = [];
const want = (cond, msg) => { if (!cond) problems.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };

const browser = await launchBrowser();
try {
  for (const [name, backwards] of [['forwards', false], ['backwards', true]]) {
    const out = path.join(tmp, `out-${name}`);
    await pack(slider(name, backwards), out, { test: true });
    const file = path.join(out, fs.readdirSync(out).find(f => f.endsWith('.html')));
    const ctx = await browser.newContext({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => window.hsvg?.input?.items, null, { timeout: 20000 });
    await page.waitForTimeout(600);
    const id = await page.evaluate(() => window.hsvg.input.items().find(i => i.role === 'slider').id);
    const sel = `[id$="${id}"]`;
    await page.evaluate((s) => { const el = document.querySelector(s); const b = el.getBBox(); window.__c = [b.x + b.width / 2, b.y + b.height / 2]; }, sel);
    const look = () => page.evaluate((s) => { const el = document.querySelector(s); const p = new DOMPoint(...window.__c).matrixTransform(el.getScreenCTM()); return { x: p.x, v: Number(el.getAttribute('aria-valuenow')) }; }, sel);
    const key = async (k) => { await page.focus(sel); await page.keyboard.press(k); await page.waitForTimeout(450); return look(); };
    const home = await key('Home'); const end = await key('End');
    want(home.v === 0 && end.v === 100, `${name}: Home gives ${home.v}, End gives ${end.v}`);
    want(backwards ? end.x < home.x - 100 : end.x > home.x + 100, `${name}: the maximum is drawn ${backwards ? 'left' : 'right'} of the minimum (${home.x.toFixed(0)} -> ${end.x.toFixed(0)} px)`);
    await key('Home');
    for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowUp');
    await page.waitForTimeout(450);
    const mid = await look();
    want(mid.v === 50, `${name}: ten presses of Up from the minimum give ${mid.v}`);
    const right = await key('ArrowRight');
    want(right.x > mid.x + 3 && right.v === (backwards ? 45 : 55), `${name}: Right moves the handle right (${mid.x.toFixed(0)} -> ${right.x.toFixed(0)} px, value ${mid.v} -> ${right.v})`);
    const left = await key('ArrowLeft');
    want(left.x < right.x - 3 && left.v === 50, `${name}: Left moves the handle left (${right.x.toFixed(0)} -> ${left.x.toFixed(0)} px, value ${right.v} -> ${left.v})`);
    const up = await key('ArrowUp'); const down = await key('ArrowDown');
    want(up.v === 55 && down.v === 50, `${name}: Up gives more (${up.v}), Down less (${down.v})`);
    want(!errors.length && !(await page.evaluate(() => window.hsvg.errors?.length || 0)), `${name}: no page or engine error ${errors.join(' | ')}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (problems.length) { console.log(`slider-reversed-browser: ${problems.length} problem(s)`); process.exit(1); }
console.log('slider-reversed-browser: ok');
