// Many copies of one HyperSVG on one page, in a real browser. Run alone (it starts a browser):
//   node engine/v2/tests/browser/copies-browser.mjs
// The page reads and checks the file once (web/asset-lean.mjs readOnce, web/mount-checked.mjs); every copy still plays
// on its own. Checks:
// - six copies placed with mount() each play; the time of each copy is printed;
// - each copy has its own state: a set on one copy changes only its knob, its drawn text and what its own listener
//   hears; destroy of one copy leaves the others playing; each copy's drawing has its own ids;
// - a tampered file placed after good copies is still refused (E-PACKAGE-DIGEST) and adds nothing to the page;
// - mountAsync without integrity and five <hypersvg-asset> elements with one src: each plays, an attribute changes one.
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
const lamp = fs.readFileSync((await packAsset(path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture'), fs.mkdtempSync(path.join(os.tmpdir(), 'copies-')))).svgPath, 'utf8');

const page = `<!doctype html><meta charset="utf-8"><style>div,hypersvg-asset{display:block;width:240px;height:160px}</style>
${[0, 1, 2, 3, 4, 5].map(i => `<div id="c${i}"></div>`).join('')}<div id="bad"></div><div id="later"></div>
${[0, 1, 2, 3, 4].map(i => `<hypersvg-asset id="e${i}" src="/lamp.svg"></hypersvg-asset>`).join('')}
<script type="module">
import { mount, mountAsync, sharedSchemas } from '/engine/v2/web/asset-web.mjs';
const svg = await fetch('/lamp.svg').then(r => r.text());
const schemas = await sharedSchemas();
const ms = []; const hosts = []; const heard = [];
for (let i = 0; i < 6; i++) {
  const t = performance.now();
  hosts.push(mount(document.getElementById('c' + i), svg, {}, { schemas, partition: 'copy-' + i }));
  ms.push(performance.now() - t);
  hosts[i].on('hsvg.changed', (e) => heard.push(i + ':' + e.detail.name + '=' + e.detail.value));
}
window.ms = ms; window.hosts = hosts; window.heard = heard;
window.tampered = (() => { try { mount(document.getElementById('bad'), svg.replace('Brightness\\\\"', 'Dimmer\\\\"'), {}, { schemas }); return null; } catch (e) { return e.code || e.name; } })();
window.later = await mountAsync(document.getElementById('later'), svg, {}, { schemas, partition: 'copy-later' });
window.ready = true;
</script>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(page); }
  if (url.pathname === '/lamp.svg') { res.writeHead(200, { 'content-type': 'image/svg+xml' }); return res.end(lamp); }
  const p = path.join(repo, ...url.pathname.split('/').filter(Boolean).map(decodeURIComponent));
  if (!p.startsWith(repo) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': p.endsWith('.json') ? 'application/json' : 'text/javascript' });
  fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await engine.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const tab = await browser.newPage();
const pageErrors = []; tab.on('pageerror', e => pageErrors.push(e.message));
const problems = [];
const want = (cond, msg) => { if (!cond) problems.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };
const stateText = (id) => tab.evaluate((id) => document.getElementById(id).querySelector('[id$="__state"]')?.textContent ?? null, id);
try {
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  const ms = await tab.evaluate(() => window.ms);
  const later = ms.slice(1).reduce((a, b) => a + b, 0) / (ms.length - 1);
  console.log(`     mount() per copy, ms: ${ms.map(x => x.toFixed(1)).join(' ')} (first ${ms[0].toFixed(1)}, later copies ${later.toFixed(1)} on average)`);
  want(later < ms[0], 'a later copy takes less time than the first (tests/copies.test.mjs proves it is not checked again)');
  want((await Promise.all([0, 1, 2, 3, 4, 5].map(i => stateText('c' + i)))).every(t => t === 'Off'), 'six copies play, each drawn as Off');
  const ids = await tab.evaluate(() => [0, 1, 2, 3, 4, 5].map(i => document.getElementById('c' + i).querySelector('[id$="__state"]').id));
  want(new Set(ids).size === 6, 'each copy\'s drawing has its own ids');
  await tab.evaluate(() => { window.hosts[2].set('on', true); window.hosts[2].set('bright', 0.9); });
  await tab.waitForTimeout(200);
  const reads = await tab.evaluate(() => window.hosts.map(h => [h.read('on'), h.read('bright')]));
  want(JSON.stringify(reads) === JSON.stringify([[false, 0.5], [false, 0.5], [true, 0.9], [false, 0.5], [false, 0.5], [false, 0.5]]), `a set on one copy changes only that copy (${JSON.stringify(reads)})`);
  want(await stateText('c2') === 'On' && await stateText('c3') === 'Off', 'only that copy is drawn On');
  const heard = await tab.evaluate(() => window.heard);
  want(heard.length > 0 && heard.every(h => h.startsWith('2:')), `only that copy's listener hears its change (${heard.join(', ')})`);
  await tab.evaluate(() => window.hosts[0].destroy());
  await tab.evaluate(() => window.hosts[1].set('on', true));
  await tab.waitForTimeout(200);
  want(await stateText('c1') === 'On' && await tab.evaluate(() => window.hosts[1].read('on')) === true, 'after one copy is destroyed, the others still play');
  want(await tab.evaluate(() => window.tampered) === 'E-PACKAGE-DIGEST', 'a tampered file after good copies is refused (E-PACKAGE-DIGEST)');
  want(await tab.evaluate(() => document.getElementById('bad').children.length) === 0, 'and adds nothing to the page');
  want(await stateText('later') === 'Off' && await tab.evaluate(() => window.later.read('on')) === false, 'mountAsync without integrity plays its own copy');
  const els = await tab.evaluate(async () => { await customElements.whenDefined('hypersvg-asset'); return Promise.all([0, 1, 2, 3, 4].map(i => document.getElementById('e' + i).ready.then(() => 'ready', e => e.code || e.message))); });
  want(els.every(x => x === 'ready'), `five <hypersvg-asset> elements with one src play (${els.join(', ')})`);
  await tab.evaluate(() => document.getElementById('e3').setAttribute('on', ''));
  await tab.waitForTimeout(300);
  const on = await tab.evaluate(() => [0, 1, 2, 3, 4].map(i => document.getElementById('e' + i).read('on')));
  want(JSON.stringify(on) === JSON.stringify([false, false, false, true, false]), `an attribute changes only its element (${JSON.stringify(on)})`);
  want(pageErrors.length === 0, `no page errors${pageErrors.length ? `: ${pageErrors.join(' | ')}` : ''}`);
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? `${problems.length} problem(s)` : 'all ok');
process.exit(problems.length ? 1 : 0);
