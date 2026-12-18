// The minimum player contract (10.15) in a real browser. Run alone (it starts a browser):
//   node engine/v2/tests/browser/min-player-browser.mjs
// Checks, for a HyperSVG whose record says it needs a newer player than this one (minPlayer 999.0.0):
// - <hypersvg-asset> with and without integrity is refused with E-ASSET, hsvg:error names both versions, and the
//   element shows the file's still picture (<img data-hsvg-still>), never the fault box and no SVG node of the file;
// - an element with a fallback keeps its fallback;
// - mountAsync into an empty element shows the still picture too;
// - the same file without minPlayer plays as before;
// - a remap file this engine packs (minPlayer = its player level, PLAYER) plays here;
// - with integrity, a newer-player file that does not match is E-ASSET-INTEGRITY and shows nothing.
// Playwright must already be installed (PW_PATH; PW_CHANNEL=chrome uses the installed browser).
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { makeAsset } from '../../src/asset.mjs';
import { PLAYER } from '../../src/min-player.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const pw = require(process.env.PW_PATH ? path.join(process.env.PW_PATH, 'node_modules', 'playwright') : 'playwright');
const engine = pw[process.env.PW_BROWSER || 'chromium'];

const problems = [];
const want = (cond, msg) => { if (!cond) problems.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };
const sri = (text) => `sha256-${crypto.createHash('sha256').update(text, 'utf8').digest('base64')}`;

const fixture = path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture');
const files = {};
for (const rel of ['experience.json', 'scenes/lamp/scene.json', 'scenes/lamp/lamp.svg']) files[rel] = fs.readFileSync(path.join(fixture, ...rel.split('/')), 'utf8');
const plain = makeAsset({ id: 'lamp', drawing: 'scenes/lamp/lamp.svg', files });
const newer = makeAsset({ id: 'lamp', drawing: 'scenes/lamp/lamp.svg', files, minPlayer: '999.0.0' });
const scene = 'scenes/lamp/scene.json';
const remap = makeAsset({ id: 'lamp', drawing: 'scenes/lamp/lamp.svg', files: { ...files, [scene]: files[scene].replace('"move": "bright * 200"', '"move": "remap(bright, 0, 1, 0, 200)"') } });
if (!remap.includes(`"minPlayer":"${PLAYER}"`)) throw new Error('the remap file has no minPlayer: the fixture changed');
const LEAN = '/engine/v2/web/asset-lean.mjs';
const box = '<style>hypersvg-asset,div{display:block;width:400px;height:300px}</style>';
const virtual = {
  '/plain.svg': ['image/svg+xml', plain],
  '/newer.svg': ['image/svg+xml', newer],
  '/remap.svg': ['image/svg+xml', remap],
  '/page.html': ['text/html', `<!doctype html><meta charset="utf-8">${box}
<script>window.errors = {}; addEventListener('hsvg:error', (e) => { window.errors[e.target.id] = e.detail; }, true);</script>
<script type="module" src="${LEAN}"></script>
<hypersvg-asset id="plain" src="/plain.svg" integrity="${sri(plain)}"></hypersvg-asset>
<hypersvg-asset id="sri" src="/newer.svg" integrity="${sri(newer)}"></hypersvg-asset>
<hypersvg-asset id="nosri" src="/newer.svg"></hypersvg-asset>
<hypersvg-asset id="remap" src="/remap.svg" integrity="${sri(remap)}"></hypersvg-asset>
<hypersvg-asset id="badsri" src="/newer.svg" integrity="${sri(plain)}"></hypersvg-asset>
<hypersvg-asset id="held" src="/newer.svg" integrity="${sri(newer)}"><img src="/plain.svg" alt="fallback"></hypersvg-asset>
<div id="m"></div>
<script type="module">
import { mountAsync } from '${LEAN}';
const text = await fetch('/newer.svg').then(r => r.text());
window.mounted = await mountAsync(document.getElementById('m'), text, {}, { integrity: '${sri(newer)}' }).then(() => 'played', (e) => e.code + ' ' + e.message);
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
try {
  const tab = await browser.newPage({ viewport: { width: 1000, height: 1600 } });
  const pageErrors = [];
  tab.on('pageerror', e => pageErrors.push(e.message));
  await tab.goto(`${base}/page.html`);
  const got = await tab.evaluate(async () => {
    await customElements.whenDefined('hypersvg-asset');
    const ids = ['plain', 'sri', 'nosri', 'held', 'remap', 'badsri'];
    const ready = await Promise.all(ids.map(id => document.getElementById(id).ready.then(() => 'ready', e => e.code)));
    while (window.mounted === undefined) await new Promise(r => setTimeout(r, 20));
    const of = (id) => {
      const el = document.getElementById(id);
      return { refused: el.getAttribute('data-hsvg-refused'), still: el.querySelectorAll('img[data-hsvg-still]').length, svg: el.querySelectorAll('svg').length, fallback: el.querySelectorAll('img[alt="fallback"]').length, text: el.textContent.trim() };
    };
    return { ready: Object.fromEntries(ids.map((id, i) => [id, ready[i]])), els: Object.fromEntries([...ids, 'm'].map(id => [id, of(id)])), errors: window.errors, mounted: window.mounted };
  });
  want(got.ready.plain === 'ready' && got.els.plain.svg > 0, 'the file without minPlayer plays as before');
  want(got.ready.remap === 'ready' && got.els.remap.svg > 0, `a remap file this engine packs plays (${got.ready.remap})`);
  want(got.ready.badsri === 'E-ASSET-INTEGRITY' && got.els.badsri.still === 0 && got.els.badsri.svg === 0, `a newer file that does not match its integrity: E-ASSET-INTEGRITY, nothing shown (${got.ready.badsri})`);
  for (const id of ['sri', 'nosri']) {
    want(got.ready[id] === 'E-ASSET' && got.els[id].refused === 'E-ASSET', `${id}: refused with E-ASSET`);
    want(got.els[id].still === 1 && got.els[id].svg === 0 && got.els[id].text === '', `${id}: the still picture shows, no fault box, no SVG node of the file`);
    const m = got.errors[id]?.message || '';
    want(m.includes('999.0.0') && m.includes(PLAYER), `${id}: hsvg:error names both versions (${m})`);
  }
  want(got.els.held.fallback === 1 && got.els.held.still === 0, 'an element with a fallback keeps it');
  want(/^E-ASSET .*999\.0\.0/.test(got.mounted) && got.els.m.still === 1, `mountAsync shows the still picture (${got.mounted})`);
  want(!pageErrors.length, `no page errors ${pageErrors.join('; ')}`);
} finally {
  await browser.close();
  server.close();
}
if (problems.length) { console.log(`${problems.length} failed`); process.exit(1); }
console.log('all passed');
