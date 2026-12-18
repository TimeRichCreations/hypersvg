// The still picture and describe() on the mounts (10.14; experimental) in a real browser. Run alone (it starts a
// browser):
//   node engine/v2/tests/browser/still-browser.mjs
// For the k2f lamp (with knob values and host colours) and the car (with knob values), on the HyperSVG mount, the lean
// mount with integrity and the <hypersvg-asset> element:
// - host.still() equals the live first paint: every part with an id has the same paint, transform, display, opacity
//   and text as on the screen, read right after the mount (before the clock moves);
// - drawn as images, the still and the live drawing match pixel for pixel (within a small tolerance for edges);
// - host.still() equals stillOf() run in Node on the same bytes with the same values and colours;
// - the still loads as an <img> (plain SVG, no player);
// - a dropped host role is named in the result, and the still keeps the theme's colour for it;
// - host.describe() equals describe() of the file in Node.
// Playwright must already be installed (PW_PATH; PW_CHANNEL=chrome uses the installed browser).
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { packAsset } from '../../tools/pack.mjs';
import { stillOf, describe } from '../../src/still-asset.mjs';
import { readAsset, makeAsset } from '../../src/asset.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const pw = require(process.env.PW_PATH ? path.join(process.env.PW_PATH, 'node_modules', 'playwright') : 'playwright');
const engine = pw[process.env.PW_BROWSER || 'chromium'];

const problems = [];
const want = (cond, msg) => { if (!cond) problems.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };

const packed = async (dir) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'still-'));
  try { return fs.readFileSync((await packAsset(dir, out)).svgPath, 'utf8'); } finally { fs.rmSync(out, { recursive: true, force: true }); }
};
const packedLamp = await packed(path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture'));
// The test lamp, with its state text painted by the ink role, so the per-role rule (only roles that paint text or
// the focus ring are held to a text ratio) has a role to drop.
const lamp = (() => {
  const a = readAsset(packedLamp);
  const files = { ...a.files };
  files[a.drawing] = files[a.drawing].replace('<text id="state" x="300" y="222" text-anchor="middle" font-size="24" fill="#111827">', '<text id="state" x="300" y="222" text-anchor="middle" font-size="24" fill="#111827" data-hsvg-color="ink">');
  if (files[a.drawing] === a.files[a.drawing]) throw new Error('the test lamp\'s state text was not found');
  return makeAsset({ id: a.id, drawing: a.drawing, files });
})();
const car = await packed(path.join(repo, 'examples', '2.0-asset-car', 'car'));
const sri = (t) => `sha256-${crypto.createHash('sha256').update(t).digest('base64')}`;
const LAMP_IN = { on: true, bright: 0.75, shade: 'sky' };
const CAR_IN = { length: 1.6, roofOpen: true, colour: 'mint' };
// sky passes (artwork only); ink #334155 fails on the host surface, so ink is dropped and the rest applies.
const COLORS = { surface: '#0f172a', ink: '#334155', sky: '#22d3ee' };
const SIZE = { width: 400, height: 300 }; // the boxes below are 400 x 300, so the still's layout is the screen's
const node = {
  lamp: stillOf(lamp, { inputs: LAMP_IN, colors: COLORS, size: SIZE }),
  car: stillOf(car, { inputs: CAR_IN, size: SIZE }),
  lampDescribe: describe(lamp),
  carDescribe: describe(car),
};

const page = `<!doctype html><meta charset="utf-8"><style>body{margin:0}div.p,hypersvg-asset{display:block;width:400px;height:300px}</style>
<div class="p" id="lampSync"></div><div class="p" id="lampLean"></div><div class="p" id="carSync"></div><div class="p" id="other"></div>
<hypersvg-asset id="carEl" src="/car.svg" length="1.6" roof-open="true" colour="mint"></hypersvg-asset>
<script type="module">
import { mount, mountAsync, sharedSchemas } from '/engine/v2/web/asset-web.mjs';
const el = (id) => document.getElementById(id);
// The element's first paint, kept in the same task as its mount (ready resolves there), before the frame loop moves
// the clouds: a copy of its drawing, its still and describe().
const carElFirst = el('carEl').ready.then((h) => { const box = document.createElement('div'); box.append(el('carEl').querySelector('svg').cloneNode(true)); return { still: h.still(), describe: h.describe(), box }; });
const lamp = await fetch('/lamp.svg').then(r => r.text());
const car = await fetch('/car.svg').then(r => r.text());
const schemas = await sharedSchemas();
const LAMP_IN = ${JSON.stringify(LAMP_IN)}; const CAR_IN = ${JSON.stringify(CAR_IN)}; const COLORS = ${JSON.stringify(COLORS)};
// The parts with an id in the still against the same parts on the screen (ids carry the mount's prefix there).
const PAINT = ['fill', 'stroke', 'transform', 'display', 'opacity', 'visibility', 'stroke-dasharray', 'stroke-dashoffset', 'points', 'd'];
const compare = (root, still) => {
  const doc = new DOMParser().parseFromString(still, 'image/svg+xml');
  const live = root.querySelector('svg');
  const prefix = (live.querySelector('[id]')?.id.match(/^hsvg\\d+__/) || [''])[0];
  // A paint server's reference carries the prefix on the screen too: read it without.
  const screen = (l, a) => l.getAttribute(a)?.replaceAll('url(#' + prefix, 'url(#') ?? null;
  const diffs = [];
  let parts = 0;
  for (const s of doc.querySelectorAll('[id]')) {
    parts++;
    const l = live.querySelector('[id="' + prefix + s.id + '"]');
    if (!l) { diffs.push('no ' + s.id + ' on the screen'); continue; }
    for (const a of PAINT) if (s.getAttribute(a) !== screen(l, a)) diffs.push(s.id + ' ' + a + ': still ' + s.getAttribute(a) + ', screen ' + l.getAttribute(a));
    if (s.textContent.trim() !== l.textContent.trim()) diffs.push(s.id + ' text');
  }
  return { parts, diffs };
};
// Both drawn as images at the same size: the share of pixels that differ by more than a little.
const pixels = async (svgText, w, h) => {
  const img = new Image(); img.width = w; img.height = h;
  await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('the image did not load')); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText); });
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
  return g.getImageData(0, 0, w, h).data;
};
const liveText = (root) => { const s = root.querySelector('svg').cloneNode(true); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', '400'); s.setAttribute('height', '300'); s.removeAttribute('style'); return new XMLSerializer().serializeToString(s); };
const pixelDiff = async (root, still) => {
  const a = await pixels(liveText(root), 400, 300); const b = await pixels(still, 400, 300); // the still keeps its size: without it a drawing of another shape is stretched
  let off = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 24) off++;
  return off / (a.length / 4);
};
const out = window.out = {};
const take = (id, host) => { const s = host.still(); out[id] = { still: s, compare: compare(el(id), s.svg), describe: host.describe() }; };
// Each still is taken in the same task as its mount, before the frame loop runs.
take('lampSync', mount(el('lampSync'), lamp, LAMP_IN, { schemas, colors: COLORS, onError: () => {} }));
const lean = await mountAsync(el('lampLean'), lamp, LAMP_IN, { integrity: '${sri(lamp)}', colors: COLORS, onError: () => {} });
take('lampLean', lean);
take('carSync', mount(el('carSync'), car, CAR_IN, { schemas }));
const ce = await carElFirst;
out.carEl = { still: ce.still, describe: ce.describe, compare: compare(ce.box, ce.still.svg) };
for (const id of ['lampSync', 'carSync']) out[id].pixels = await pixelDiff(el(id), out[id].still.svg);
out.img = await pixels(out.lampSync.still.svg, 400, 300).then(() => true, () => false);
// Other starting values and colours than the mount's.
const other = mount(el('other'), lamp, LAMP_IN, { schemas });
out.other = other.still({ inputs: { on: false }, colors: { sky: '#123456' } });
window.ready = true;
</script>`;

const virtual = { '/lamp.svg': ['image/svg+xml', lamp], '/car.svg': ['image/svg+xml', car], '/still.html': ['text/html', page] };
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
try {
  const tab = await browser.newPage({ viewport: { width: 900, height: 700 } });
  tab.on('pageerror', e => pageErrors.push(e.message));
  await tab.goto(`${base}/still.html`);
  await tab.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  const r = await tab.evaluate(() => window.out);
  for (const id of ['lampSync', 'lampLean', 'carSync', 'carEl']) {
    const c = r[id].compare;
    want(c.parts > 3 && c.diffs.length === 0, `${id}: host.still() has the live first paint of every part (${c.parts} parts; ${c.diffs.slice(0, 5).join('; ') || 'no difference'})`);
  }
  for (const id of ['lampSync', 'carSync']) want(r[id].pixels < 0.005, `${id}: drawn as images, the still and the screen match (${(r[id].pixels * 100).toFixed(2)}% of pixels differ)`);
  want(r.lampSync.still.svg === node.lamp.svg && r.lampLean.still.svg === node.lamp.svg, 'the lamp: host.still() on both mounts equals stillOf() in Node');
  want(r.carSync.still.svg === node.car.svg && r.carEl.still.svg === node.car.svg, 'the car: host.still() on the mount and the element equals stillOf() in Node');
  want(JSON.stringify(r.lampSync.still.dropped) === JSON.stringify(node.lamp.dropped) && r.lampSync.still.dropped.includes('ink') && r.lampSync.still.roles?.sky === COLORS.sky,
    `the per-role rule: ink is dropped, sky applies (${JSON.stringify(r.lampSync.still.dropped)}; ${JSON.stringify(r.lampSync.still.roles)})`);
  want(JSON.stringify(r.lampSync.describe) === JSON.stringify(node.lampDescribe) && JSON.stringify(r.carEl.describe) === JSON.stringify(node.carDescribe), 'host.describe() equals describe() of the file');
  want(r.img, 'the still loads as an image');
  want(/fill="#123456"/.test(r.other.svg) && />Off</.test(r.other.svg) && r.other.warnings.length === 0, 'still({inputs, colors}) draws other starting values and colours');
  want(pageErrors.length === 0, `no page errors (${pageErrors.join('; ') || 'none'})`);
} catch (e) {
  problems.push(e.stack || String(e));
  console.log(e.stack || e);
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? `${problems.length} problem(s)` : 'all ok');
process.exit(problems.length ? 1 : 0);
