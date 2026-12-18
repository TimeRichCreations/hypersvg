// Calmer host events and finish signals in a real browser (10.6, added for 2.0 final). Run alone (it starts a browser):
//   node engine/v2/tests/browser/events-browser.mjs
// The lamp fixture (tests/k2f-fixture), with its dimmer as a smooth slider that sends `moved`, and a trigger `blink`
// that plays a 400 ms clip. Checks:
// - ten sweeps of the dimmer with the mouse send at most one hsvg:changed a frame and 30 moved a second on the
//   <hypersvg-asset> element, not one per move; the last value is heard;
// - while the mouse holds the dimmer each change says held: true; at the release hsvg:settled {name, value} comes once,
//   after the last change;
// - keys on the dimmer (arrows) hold it too: each change says held: true, and one hsvg:settled comes about
//   KEY_QUIET_MS (500 ms) after the last key, not before;
// - element.emit('blink') resolves when the clip has ended (about 400 ms), not at once;
// - element.emit before the asset plays waits (16 calls) and plays once it plays; a 17th is refused (E-HOST-CLOSED);
//   also with the lean one-file player, which loads the dragged-controls part first;
// - mount(element, ...) sends the same hsvg:changed and hsvg:settled events on the element it was given;
// - the host's own set is heard every time, even 50 in one frame.
// Playwright must already be installed (PW_PATH; PW_CHANNEL=chrome uses the installed browser).
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { packAsset } from '../../tools/pack.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const pw = require(process.env.PW_PATH ? path.join(process.env.PW_PATH, 'node_modules', 'playwright') : 'playwright');
const engine = pw[process.env.PW_BROWSER || 'chromium'];

const problems = [];
const want = (cond, msg) => { if (!cond) problems.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hsvg-events-'));

// The lamp, changed for this test: a smooth dimmer that sends moved, and blink.
const src = path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture');
const dir = path.join(tmp, 'lamp');
fs.cpSync(src, dir, { recursive: true });
const expFile = path.join(dir, 'experience.json');
const exp = JSON.parse(fs.readFileSync(expFile, 'utf8'));
exp.inputs.blink = { kind: 'trigger' };
exp.outputs.moved = { kind: 'event' };
fs.writeFileSync(expFile, JSON.stringify(exp));
const sceneFile = path.join(dir, 'scenes', 'lamp', 'scene.json');
const scene = JSON.parse(fs.readFileSync(sceneFile, 'utf8'));
delete scene.controls.bright.positions;
scene.controls.bright.event = 'moved';
scene.clips = { blink: { durationMs: 400, tracks: [{ target: 'lamp', channel: 'opacity', keys: [[0, 1], [200, 0.5], [400, 1]] }] } };
scene.on.blink = [{ id: 'blink-now', actions: [{ id: 'play-blink', play: 'blink' }] }];
fs.writeFileSync(sceneFile, JSON.stringify(scene));
const svgFile = path.join(dir, 'scenes', 'lamp', 'lamp.svg');
fs.writeFileSync(svgFile, fs.readFileSync(svgFile, 'utf8').replace('<g id="lamp" data-hsvg-kind="part"', '<g id="lamp" data-hsvg-kind="part" data-hsvg-motion="opacity 0..1"'));
const lamp = fs.readFileSync((await packAsset(dir, path.join(tmp, 'out'))).svgPath, 'utf8');

const listen = `
const listen = (el) => { const heard = []; for (const t of ['changed', 'settled', 'moved']) el.addEventListener('hsvg:' + t, (e) => heard.push([t, e.detail, performance.now()])); return heard; };`;
// element.emit before the asset plays, from a page that loads the element from `player`.
const early = (player) => `<!doctype html><meta charset="utf-8"><style>body{margin:0}hypersvg-asset{display:block;width:800px;height:600px}</style>
<script type="module" src="${player}"></script><hypersvg-asset id="lamp" src="/lamp.svg"></hypersvg-asset>
<script type="module">
await customElements.whenDefined('hypersvg-asset');
const el = document.getElementById('lamp');
window.early = { playing: !!el.host, said: [] };
const t0 = performance.now();
// the moment the element puts the asset on the page (the waiting emits are sent to it in the same task)
new MutationObserver((r, o) => { window.early.mountAt ??= performance.now() - t0; o.disconnect(); }).observe(el, { childList: true });
const calls = [];
for (let i = 0; i < 17; i++) { try { calls.push(el.emit('blink').then(() => ['ok', performance.now() - t0], (e) => [e.code, 0])); } catch (e) { calls.push(Promise.resolve(['threw ' + e.code, 0])); } }
const host = await el.ready;
window.early.readyAt = performance.now() - t0;
window.early.said = await Promise.all(calls);
window.host = host;
window.ready = true;
</script>`;
const virtual = {
  '/lamp.svg': ['image/svg+xml', lamp],
  '/element.html': ['text/html', `<!doctype html><meta charset="utf-8"><style>body{margin:0}hypersvg-asset{display:block;width:800px;height:600px}</style>
<script type="module" src="/engine/v2/web/asset-web.mjs"></script><hypersvg-asset id="lamp" src="/lamp.svg"></hypersvg-asset>
<script type="module">${listen}
const el = document.getElementById('lamp');
window.heard = listen(el);
await customElements.whenDefined('hypersvg-asset');
window.host = await el.ready;
window.ready = true;
</script>`],
  '/early.html': ['text/html', early('/engine/v2/web/asset-web.mjs')],
  // The lean one-file player loads the dragged-controls part on demand before the asset plays.
  '/early-lean.html': ['text/html', early('/engine/v2/web/hypersvg-asset-lean.js')],
  '/mount.html': ['text/html', `<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><div id="a" style="width:800px;height:600px"></div>
<script type="module">${listen}
import { mount, sharedSchemas } from '/engine/v2/web/asset-web.mjs';
const svg = await fetch('/lamp.svg').then(r => r.text());
const el = document.getElementById('a');
window.heard = listen(el);
window.host = mount(el, svg, {}, { schemas: await sharedSchemas() });
window.ready = true;
</script>`],
};
const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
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
const open = async (url) => {
  const tab = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1 });
  tab.on('pageerror', e => pageErrors.push(`${url}: ${e.message}`));
  await tab.goto(base + url);
  await tab.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  await tab.waitForTimeout(500);
  return tab;
};
// The dimmer's handle on the screen, and the travel's ends (the dimmer moves 0..200 drawing units at 2x).
const handle = (tab) => tab.evaluate(() => { const b = document.querySelector('[id$="__dimmer"]').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });

try {
  for (const page of ['/element.html', '/mount.html']) {
    const tab = await open(page);
    const h0 = await handle(tab);
    const travel = 400; // 200 drawing units in an 800 px box of a 400-wide drawing
    // Ten sweeps in one hold: 100 mouse moves a sweep, sent as fast as the browser takes them (several a frame).
    await tab.mouse.move(h0.x, h0.y);
    // The frames and time the sweeps take: hsvg:changed comes at most once a frame per input, and moved at most
    // OUTPUT_EVENTS_PER_SECOND (30) times a second. How many moves fall in one frame depends on the machine.
    await tab.evaluate(() => { window.__frames = 0; window.__t0 = performance.now(); const f = () => { window.__frames++; if (!window.__stop) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await tab.mouse.down();
    for (let s = 0; s < 10; s++) {
      const to = s % 2 === 0 ? h0.x + travel : h0.x;
      await tab.mouse.move(to, h0.y, { steps: 100 });
    }
    await tab.waitForTimeout(100);
    await tab.mouse.up();
    const span = await tab.evaluate(() => { window.__stop = true; return { frames: window.__frames, seconds: (performance.now() - window.__t0) / 1000 }; });
    await tab.waitForTimeout(1200);
    const heard = await tab.evaluate(() => window.heard.map(([t, d]) => [t, d]));
    const changed = heard.filter(x => x[0] === 'changed');
    const moved = heard.filter(x => x[0] === 'moved');
    const settled = heard.filter(x => x[0] === 'settled');
    want(changed.length + moved.length < 2000 && changed.length <= span.frames + 2 && moved.length <= 30 * Math.ceil(span.seconds) + 30,
      `${page}: ten sweeps (1,000 moves) send ${changed.length} hsvg:changed (at most one a frame: ${span.frames} frames) and ${moved.length} moved (at most 30 a second: ${span.seconds.toFixed(1)} s), not about 2,000`);
    want(changed.length > 5, `${page}: the changes are still heard while the dimmer moves (${changed.length})`);
    want(changed.every(x => x[1].held === true), `${page}: every change while the mouse holds the dimmer says held: true`);
    const last = heard.findIndex(x => x[0] === 'settled');
    const finalValue = await tab.evaluate(() => window.host.read('bright'));
    want(settled.length === 1 && JSON.stringify(settled[0][1]) === JSON.stringify({ name: 'bright', value: finalValue }), `${page}: one hsvg:settled at the release with the last value (${JSON.stringify(settled.map(x => x[1]))}, read ${finalValue})`);
    want(last > 0 && changed.every(x => heard.indexOf(x) < last), `${page}: hsvg:settled comes after every change`);
    // The host's own set: every one heard, even many in one frame.
    const host = await tab.evaluate(() => { const n = window.heard.length; for (let i = 1; i <= 50; i++) window.host.set('bright', i / 100); return window.heard.length - n; });
    want(host === 50, `${page}: 50 host sets in one frame are 50 hsvg:changed (${host})`);
    // Keys on the dimmer: held changes, then one hsvg:settled after a quiet gap.
    const k0 = await tab.evaluate(() => { document.querySelector('[id$="__dimmer"]').focus(); return window.heard.length; });
    for (let i = 0; i < 5; i++) { await tab.keyboard.press(i % 2 ? 'ArrowUp' : 'ArrowRight'); await tab.waitForTimeout(60); }
    await tab.waitForTimeout(200);
    const keysSoon = await tab.evaluate((k) => window.heard.slice(k).map(([t, d]) => [t, d]), k0);
    await tab.waitForTimeout(700);
    const keys = await tab.evaluate((k) => window.heard.slice(k).map(([t, d]) => [t, d]), k0);
    const keyChanged = keys.filter(x => x[0] === 'changed');
    const keySettled = keys.filter(x => x[0] === 'settled');
    const keyValue = await tab.evaluate(() => window.host.read('bright'));
    want(keyChanged.length >= 1 && keyChanged.every(x => x[1].held === true && x[1].by === 'person'), `${page}: key changes on the dimmer say held: true (${JSON.stringify(keyChanged.map(x => x[1]))})`);
    want(!keysSoon.some(x => x[0] === 'settled'), `${page}: no hsvg:settled 200 ms after the last key`);
    want(keySettled.length === 1 && keySettled[0][1].value === keyValue && keys.at(-1)[0] === 'settled', `${page}: one hsvg:settled after the keys stop, with the last value (${JSON.stringify(keySettled.map(x => x[1]))}, read ${keyValue})`);
    // emit resolves when the clip has ended.
    const blink = await tab.evaluate(async () => {
      const el = document.getElementById('lamp');
      const t0 = performance.now();
      let soon = false; const p = (el ? el.emit('blink') : window.host.emit('blink')).then(() => performance.now() - t0);
      await new Promise(r => setTimeout(r, 50)); soon = await Promise.race([p.then(() => true), Promise.resolve(false)]);
      return { soon, took: await p };
    });
    want(!blink.soon && blink.took >= 380 && blink.took < 1500, `${page}: emit('blink') resolves when its 400 ms clip has ended (${Math.round(blink.took)} ms; resolved within 50 ms: ${blink.soon})`);
    await tab.close();
  }
  // emit before the asset plays: the calls wait and play once it plays; one more than EMITS_WAITING (16) is refused.
  for (const page of ['/early.html', '/early-lean.html']) {
    const tab = await open(page);
    const early = await tab.evaluate(() => window.early);
    const said = early.said.map(x => x[0]);
    want(!early.playing, `${page}: the calls were made before the asset played`);
    want(said.slice(0, 16).every(x => x === 'ok') && said[16] === 'E-HOST-CLOSED', `${page}: 16 waiting emits play and resolve, the 17th is refused (${said.join(', ')})`);
    // The waiting emits start playing when the asset plays, which can be a few tens of ms before the page's
    // `await el.ready` resumes, so readyAt is a late mark, and the page's own marks (mountAt) land in the same task as
    // readyAt or later: allow for that, while a call that resolved as soon as it played (about readyAt) still fails.
    // Half the 400 ms clip is the margin: a slow machine starts the clip up to about a hundred ms before readyAt.
    want(early.said[15][1] >= 380 && early.said[15][1] >= early.readyAt + 200, `${page}: the last one resolves when its clip has ended (${Math.round(early.said[15][1])} ms, on the page at ${Math.round(early.mountAt)} ms, ready at ${Math.round(early.readyAt)} ms)`);
    await tab.close();
  }
  want(!pageErrors.length, `no page errors ${pageErrors.join(' | ')}`);
} finally {
  await browser.close();
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
if (problems.length) { console.log(`events-browser: ${problems.length} problem(s)`); process.exit(1); }
console.log('events-browser: ok');
