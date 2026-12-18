// Idle loops run by the browser (6.7; web/idle-web.mjs): a plain idle loop plays by Element.animate, so the page
// writes no attribute per frame and sleep can start. The same mascot (idle-fixture: a body that bobs and leans, a head
// that breathes, an eye that blinks with a hold step) is played twice: as handed over, and on the script path (a page
// where Element.prototype.animate is removed, so nothing is handed over).
// 1. Manual clock: at every step of engine time both pages show the same boxes and opacities; the same after stop
//    with keep; a snapshot (snapshot-web.mjs freeze) shows the animated pose; reduced motion hands nothing over and
//    both show one pose.
// 2. Real clock: host pause, a hidden stage and a fault hold the animation; resume runs it again; speed sets its rate.
// 3. Real clock with sleep: the handed-over page falls asleep (no frame callbacks for a second) while the mascot still
//    moves; the script-path page never sleeps.
// 4. Real clock, CPU slowed 4x: script time per frame and attribute writes per second, script path against handed
//    over (Chrome DevTools Protocol Performance.getMetrics; a MutationObserver counts the writes).
// Run alone (it starts a browser):
//   PW_PATH=/opt/node-tools node engine/v2/tests/browser/idle-loops-browser.mjs
// Playwright must already be installed (PW_PATH; PW_CHANNEL=chrome uses the installed browser).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { loadSchemas } from '../../schema/load.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const pw = require(process.env.PW_PATH ? path.join(process.env.PW_PATH, 'node_modules', 'playwright') : 'playwright');
const chromium = pw[process.env.PW_BROWSER || 'chromium'];
const FIXTURE = path.join(here, 'idle-fixture');
const files = Object.fromEntries(fs.readdirSync(FIXTURE).map(f => [f, fs.readFileSync(path.join(FIXTURE, f), 'utf8')]));
const schemas = JSON.stringify(loadSchemas(path.join(repo, 'spec', '2.0')));
// The snapshot page part (web/snapshot-web.mjs) is an add-on: where it is not here (the core alone), the snapshot check
// is left out.
const SNAPSHOT = fs.existsSync(path.join(repo, 'engine', 'v2', 'web', 'snapshot-web.mjs'));

const page = `<!doctype html><meta charset="utf-8">
<style>body{margin:0} .stage{width:400px;height:300px;position:relative}</style>
<div id="wrap"></div>
<script>
if (location.search.includes('script')) delete Element.prototype.animate; // the script path: nothing is handed over
const raf = window.requestAnimationFrame.bind(window);
window.rafCalls = 0;
window.requestAnimationFrame = (fn) => raf((t) => { window.rafCalls++; fn(t); });
window.writes = 0;
new MutationObserver((ms) => { window.writes += ms.length; }).observe(document, { attributes: true, subtree: true });
</script>
<script type="module">
import { play } from '/engine/v2/web/player-web.mjs';
import '/engine/v2/web/idle-web.mjs'; // the idle-loop page part, as a page whose experience has an idle loop carries it
const { freeze } = ${SNAPSHOT} ? await import('/engine/v2/web/snapshot-web.mjs') : {};
import { loadExperience } from '/engine/v2/src/load.mjs';
const schemas = await fetch('/schemas.json').then(r => r.json());
const files = await fetch('/files.json').then(r => r.json());
window.start = (opts = {}) => {
  const el = document.createElement('div'); el.className = 'stage'; document.getElementById('wrap').appendChild(el);
  window.state = play(el, { files, schemas, load: loadExperience, test: true, partition: 'p' + Math.random().toString(36).slice(2), ...opts });
  window.el = el;
};
// Each part's box and opacity now, in page pixels from the stage.
window.pose = () => {
  const o = window.el.getBoundingClientRect(); const out = {};
  for (const id of ['body', 'head', 'eye']) {
    const n = window.el.querySelector('[id$="__' + id + '"]'); const b = n.getBoundingClientRect();
    out[id] = [b.left - o.left, b.top - o.top, b.width, b.height, Number(getComputedStyle(n).opacity)];
  }
  return out;
};
// A snapshot of the body (snapshot-web.mjs freeze): the frozen copy's transform, read back as a matrix. freeze names
// the copies snapshot-<n>, n the element's place among the drawing's elements with an id.
window.frozen = () => {
  const root = window.el.querySelector('svg'); const n = root.querySelector('[id$="__body"]');
  const { svg } = freeze(window, root, n, 200, 0);
  const named = [root, ...root.querySelectorAll('*')].filter(x => x.id);
  const copy = new DOMParser().parseFromString(svg, 'image/svg+xml').getElementById('snapshot-' + named.indexOf(n));
  const t = copy.style.transform;
  const m = new DOMMatrix(t && t !== 'none' ? t : undefined);
  return [m.a, m.b, m.c, m.d, m.e, m.f];
};
window.anims = () => window.el.querySelector('svg').getAnimations({ subtree: true }).map(a => ({ state: a.playState, rate: a.playbackRate, time: Number(a.currentTime) }));
window.act = (actions) => { const p = window.state.player; p.transaction('test', () => p.runActions(p.scene, actions, 'test')); window.state.after(); };
window.ready = true;
</script>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/schemas.json') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(schemas); }
  if (url.pathname === '/files.json') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(files)); }
  if (url.pathname === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page); }
  const p = path.join(repo, ...url.pathname.split('/').filter(Boolean).map(decodeURIComponent));
  if (!p.startsWith(repo) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': p.endsWith('.json') ? 'application/json' : 'text/javascript' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const wait = (ms) => new Promise(r => setTimeout(r, ms));
let failures = 0; let passes = 0;
const check = (cond, msg) => { if (cond) { passes++; console.log(`ok   ${msg}`); } else { failures++; console.log(`FAIL ${msg}`); } };
const part = (n) => !process.env.IDLE_PARTS || process.env.IDLE_PARTS.split(',').includes(String(n));

async function open(script, opts = {}, ctxOpts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 600 }, ...ctxOpts });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e)));
  await pg.goto(`${origin}/${script ? '?script' : ''}`);
  for (let k = 0; k < 200 && !(await pg.evaluate(() => window.ready === true)); k++) await wait(25);
  await pg.evaluate((o) => window.start(o), opts);
  return { pg, ctx, errors };
}
// The largest difference between two poses (box numbers in px, opacity).
const gap = (a, b) => Math.max(...Object.keys(a).flatMap(id => a[id].map((v, i) => Math.abs(v - b[id][i]))));

try {
  // 1. Manual clock: same poses on both paths at every step.
  if (part(1)) {
    const handed = await open(false, { manualClock: true }); const script = await open(true, { manualClock: true });
    check((await handed.pg.evaluate(() => window.state.idle.playing())).length === 3, 'three animations play: the body\'s and the head\'s transform, the eye\'s opacity');
    check((await script.pg.evaluate(() => window.state.idle.playing())).length === 0, 'without Element.animate nothing is handed over');
    let worst = 0;
    for (let k = 0; k < 120; k++) {
      for (const s of [handed, script]) await s.pg.evaluate(() => window.state.advance(37));
      await wait(0); await handed.pg.evaluate(() => new Promise(r => requestAnimationFrame(() => r())));
      worst = Math.max(worst, gap(await handed.pg.evaluate(() => window.pose()), await script.pg.evaluate(() => window.pose())));
    }
    check(worst < 0.05, `poses match over 4.4 s of engine time (largest gap ${worst.toFixed(4)})`);
    // A snapshot freezes the computed style, which holds the running animation: the same pose on both paths.
    if (SNAPSHOT) {
    const fh = await handed.pg.evaluate(() => window.frozen()); const fs2 = await script.pg.evaluate(() => window.frozen());
    check(fh.every((v, i) => Math.abs(v - fs2[i]) < 1e-3) && fh.some((v, i) => Math.abs(v - [1, 0, 0, 1, 0, 0][i]) > 1e-3), `a snapshot shows the animated pose (${fh.map(v => v.toFixed(3))} vs ${fs2.map(v => v.toFixed(3))})`);
    } else console.log('skip a snapshot shows the animated pose (the snapshot page part is not here)');
    for (const s of [handed, script]) await s.pg.evaluate(() => { window.state.advance(410); window.act([{ stop: 'idle', keep: true }]); });
    check((await handed.pg.evaluate(() => window.state.idle.playing())).length === 0, 'stop with keep gives the clip back');
    check(gap(await handed.pg.evaluate(() => window.pose()), await script.pg.evaluate(() => window.pose())) < 0.05, 'stop with keep: the same kept pose');
    for (const s of [handed, script]) { check(!s.errors.length, `no page errors ${s.errors.join('; ')}`); await s.ctx.close(); }
    const rh = await open(false, { manualClock: true }, { reducedMotion: 'reduce' }); const rs = await open(true, { manualClock: true }, { reducedMotion: 'reduce' });
    for (const s of [rh, rs]) await s.pg.evaluate(() => window.state.advance(700));
    check((await rh.pg.evaluate(() => window.state.idle.playing())).length === 0, 'reduced motion hands nothing over');
    check(gap(await rh.pg.evaluate(() => window.pose()), await rs.pg.evaluate(() => window.pose())) < 0.05, 'reduced motion: the same one pose');
    for (const s of [rh, rs]) await s.ctx.close();
  }

  // 2. Real clock: pause, a hidden stage, speed and a fault.
  if (part(2)) {
    const s = await open(false);
    await wait(300);
    check((await s.pg.evaluate(() => window.anims())).every(a => a.state === 'running'), 'running on the real clock');
    await s.pg.evaluate(() => window.state.host.pause('test')); await wait(100);
    const p1 = await s.pg.evaluate(() => window.pose()); await wait(300); const p2 = await s.pg.evaluate(() => window.pose());
    check((await s.pg.evaluate(() => window.anims())).every(a => a.state === 'paused') && gap(p1, p2) === 0, 'host pause holds the mascot');
    await s.pg.evaluate(() => window.state.host.resume('test')); await wait(200);
    check((await s.pg.evaluate(() => window.anims())).every(a => a.state === 'running'), 'resume runs it again');
    await s.pg.evaluate(() => { window.state.player.setPause('hidden', true); window.state.after(); }); await wait(50);
    check((await s.pg.evaluate(() => window.anims())).every(a => a.state === 'paused'), 'a hidden page (the stage paused) holds it');
    await s.pg.evaluate(() => { window.state.player.setPause('hidden', false); window.state.after(); }); await wait(50);
    const drift = await s.pg.evaluate(() => { const p = window.state.player; const run = p.state.blocks[p.scene].clips.idle; return Math.abs(window.anims()[0].time - (p.state.now - run.startedAt)); });
    check(drift < 40, `animation time follows clip time (${drift.toFixed(1)} ms apart)`);
    await s.ctx.close();
    // speed: a clip speed of 2 runs the animation at rate 2
    const fast = JSON.parse(files['idler.json']); fast.clips.idle.speed = '2';
    const ctx = await browser.newContext(); const pg = await ctx.newPage();
    await pg.route('**/files.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ...files, 'idler.json': JSON.stringify(fast) }) }));
    await pg.goto(`${origin}/`);
    for (let k = 0; k < 200 && !(await pg.evaluate(() => window.ready === true)); k++) await wait(25);
    await pg.evaluate(() => window.start()); await wait(300);
    check((await pg.evaluate(() => window.anims())).every(a => a.rate === 2), 'a clip speed of 2 is playback rate 2');
    await ctx.close();
  }

  // 3. Real clock with sleep: the handed-over page sleeps while the mascot moves; the script path never sleeps.
  if (part(3)) {
    for (const script of [false, true]) {
      const s = await open(script, { sleep: true });
      await wait(800);
      const a = await s.pg.evaluate(() => window.rafCalls); const p1 = await s.pg.evaluate(() => window.pose());
      await wait(1000);
      const calls = (await s.pg.evaluate(() => window.rafCalls)) - a; const p2 = await s.pg.evaluate(() => window.pose());
      const asleep = await s.pg.evaluate(() => window.state.sleeping().asleep);
      if (!script) check(asleep && calls === 0 && gap(p1, p2) > 0.5, `handed over: asleep, ${calls} frame callbacks in a second, and the mascot moved (${gap(p1, p2).toFixed(2)})`);
      else check(!asleep && calls >= 20, `script path: awake, ${calls} frame callbacks in a second`);
      check(!s.errors.length, `no page errors ${s.errors.join('; ')}`);
      await s.ctx.close();
    }
  }

  // 4. Real clock, CPU slowed 4x: script time per frame and attribute writes, script path against handed over.
  if (part(4)) {
    const rows = {};
    for (const script of [true, false]) {
      const s = await open(script);
      const cdp = await s.ctx.newCDPSession(s.pg);
      await cdp.send('Performance.enable');
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await wait(1000);
      const m = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
      const a = await m(); const fa = await s.pg.evaluate(() => [window.rafCalls, window.writes]);
      await wait(3000);
      const b = await m(); const fb = await s.pg.evaluate(() => [window.rafCalls, window.writes]);
      const secs = b.Timestamp - a.Timestamp; const frames = Math.max(1, fb[0] - fa[0]);
      rows[script ? 'script' : 'handed'] = { scriptPerFrame: ((b.ScriptDuration - a.ScriptDuration) * 1000) / frames, writesPerSec: (fb[1] - fa[1]) / secs, frames };
      await s.ctx.close();
    }
    const f = (r) => `${r.scriptPerFrame.toFixed(3)} ms script a frame, ${r.writesPerSec.toFixed(1)} attribute writes a second (${r.frames} frames)`;
    console.log(`script path:  ${f(rows.script)}`);
    console.log(`handed over:  ${f(rows.handed)}`);
    check(rows.handed.writesPerSec === 0, 'handed over: no attribute writes while idling');
    check(rows.handed.scriptPerFrame < rows.script.scriptPerFrame, 'handed over: less script a frame');
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
