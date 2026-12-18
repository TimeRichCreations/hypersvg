// Host colours (7.7.1, 10.6, 10.14; experimental) in a real browser. Run alone (it starts a browser):
//   node engine/v2/tests/browser/host-colors-browser.mjs [--shots <folder>]
// Checks, on the package mount (mount-web.mjs), the HyperSVG mounts (mount, mountAsync with integrity) and the
// <hypersvg-asset> element (attribute and property):
// - a passing set paints the parts that name a colour role; a part without one keeps its drawn paint;
// - a failing pair drops only its role: the roles that pass still paint, a dropped role keeps the author's colour, and
//   the host hears one W-HOST-COLOR-CONTRAST for each dropped role, naming the role, the pair, the theme and the ratio
//   (onError, or hsvg:error on the element, which still plays);
// - a role that paints only artwork (danger on the lamp's stem) is not held to a text ratio: a pastel applies;
// - an invalid value or an unknown role is W-HOST-COLOR-VALUE, with the author's colours;
// - with a host theme pick the theme applies first, then the colours, and only that theme is checked; without one,
//   every declared theme is checked;
// - without colours, nothing changes.
// In place (a second page, place.html): a theme picked by an input and host.colors(set) re-colour the drawing in place.
// - a theme that changes only colours: no element of the drawing is made again, and the focused control keeps focus;
// - a theme that also changes spacing is drawn again (elements made again) and focus goes back to the control's id;
// - host.colors(set) on a HyperSVG mount: the same per-role check as at mount (dropped roles heard the same way, a
//   refused set too), applied in place; null gives the theme's colours back; host colours stay over a theme switch;
// - timing: the page's frame loop is stepped by hand, and the log prints the cost of a switch in place, a switch drawn
//   again and a remount with new colours (the way before host.colors), as medians over several runs.
// --shots writes host-colours-pass.png and host-colours-fail.png (the row with dropped roles) (deviceScaleFactor 2) into the folder.
// Playwright must already be installed (PW_PATH; PW_CHANNEL=chrome uses the installed browser).
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { packAsset } from '../../tools/pack.mjs';
import { readAsset, makeAsset } from '../../src/asset.mjs';
import { loadSchemas } from '../../schema/load.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..', '..', '..');
const require = createRequire(import.meta.url);
const pw = require(process.env.PW_PATH ? path.join(process.env.PW_PATH, 'node_modules', 'playwright') : 'playwright');
const engine = pw[process.env.PW_BROWSER || 'chromium'];
const shotsAt = process.argv.includes('--shots') ? path.resolve(process.argv[process.argv.indexOf('--shots') + 1]) : null;

const problems = [];
const want = (cond, msg) => { if (!cond) problems.push(msg); console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); };

// ---------- the lamp, with roles on its text and switch, a brand part, and a night theme ----------
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'host-colors-'));
const plain = fs.readFileSync((await packAsset(path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture'), out)).svgPath, 'utf8');
fs.rmSync(out, { recursive: true, force: true });
const AUTHOR = { surface: '#f3f4f6', ink: '#111827', accent: '#2563eb', sun: '#f59e0b' };
const BRAND = '#374151'; // the lamp's foot: no colour role, so it never takes a host colour
const a = readAsset(plain);
const files = { ...a.files };
const doc = JSON.parse(files['experience.json']);
doc.themes.lamp.colorRoles.danger = '#b91c1c';
doc.themes.night = { colorRoles: { surface: '#111827', ink: '#f9fafb', accent: '#93c5fd', sun: '#b45309', sky: '#0369a1', danger: '#fca5a5' } };
files['experience.json'] = JSON.stringify(doc);
files[a.drawing] = files[a.drawing]
  .replace('<text id="state" x="300" y="222" text-anchor="middle" font-size="24" fill="#111827">', '<text id="state" x="300" y="222" text-anchor="middle" font-size="24" fill="#111827" data-hsvg-color="ink">')
  .replace('<circle cx="268" cy="68" r="20" fill="#2563eb"/>', '<circle cx="268" cy="68" r="20" fill="#2563eb" data-hsvg-color="accent"/>')
  .replace('<rect x="112" y="136" width="16" height="90" fill="#6b7280"/>', '<rect id="stem" x="112" y="136" width="16" height="90" fill="#b91c1c" data-hsvg-color="danger"/>')
  .replace('<rect x="70" y="226" width="100" height="16" rx="8" fill="#374151"/>', '<rect id="foot" x="70" y="226" width="100" height="16" rx="8" fill="#374151"/>');
const lamp = makeAsset({ id: a.id, drawing: a.drawing, files });
const sri = (t) => `sha256-${crypto.createHash('sha256').update(t).digest('base64')}`;
// The same files as an Experience package: package.json lists every member (sealed in the page).
const pkgRaw = { ...files, 'package.json': JSON.stringify({ format: 'hsvg/2.0', kind: 'package', id: 'lamp-package', experience: 'experience.json', needs: [], members: {} }) };
// The same lamp with a theme picked by an input (mode): night changes only colours; roomy also changes spacing.
const axisDoc = JSON.parse(files['experience.json']);
axisDoc.themes.roomy = { extends: 'lamp', spacing: { gap: 24 } };
axisDoc.inputs.mode = { kind: 'knob', type: 'string', enum: ['lamp', 'night', 'roomy'], initial: 'lamp', maxLength: 5 };
axisDoc.axes = [{ axis: 'theme', select: 'input', value: 'mode' }];
const axisRaw = { ...pkgRaw, 'experience.json': JSON.stringify(axisDoc) };

const PASS = { surface: '#0f172a', ink: '#f8fafc', accent: '#38bdf8', sun: '#facc15' };
// ink #334155 is too dark on the host surface: ink goes, then the surface (the author's dark ink on it), then the
// accent (the focus ring, as the lamp has no accent-2, on the author's light surface). The sun is artwork: it stays.
const FAIL = { surface: '#0f172a', ink: '#334155', accent: '#38bdf8', sun: '#facc15' };
const KEPT = { ...AUTHOR, sun: FAIL.sun };
const css = (o) => Object.entries(o).map(([k, v]) => `${k}: ${v}`).join('; ');

const page = `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:13px system-ui}div.p,hypersvg-asset{display:block;width:240px;height:180px}
section{display:flex;flex-wrap:wrap;gap:8px;margin:6px}</style>
<section id="row-pass"><div class="p" id="pkgPass"></div><div class="p" id="assetPass"></div><div class="p" id="leanPass"></div><hypersvg-asset id="elPass" src="/lamp.svg" colors="${css(PASS)}"></hypersvg-asset></section>
<section id="row-fail"><div class="p" id="pkgFail"></div><div class="p" id="assetFail"></div><div class="p" id="leanFail"></div><hypersvg-asset id="elFail" src="/lamp.svg" colors="${css(FAIL)}"></hypersvg-asset></section>
<section id="row-more"><div class="p" id="none"></div><div class="p" id="nightSun"></div><div class="p" id="dayOnly"></div><div class="p" id="anyTheme"></div>
<div class="p" id="badRole"></div><div class="p" id="inkOnly"></div><div class="p" id="pastel"></div><hypersvg-asset id="elBad" src="/lamp.svg" colors="ink: red"></hypersvg-asset><hypersvg-asset id="elProp" src="/lamp.svg"></hypersvg-asset></section>
<script type="module">
import { mount, mountAsync, sharedSchemas } from '/engine/v2/web/asset-web.mjs';
import { mount as mountPackage } from '/engine/v2/web/mount-web.mjs';
import { sha256 } from '/engine/v2/src/members.mjs';
const heard = window.heard = {};
const errs = (id) => (d) => { (heard[id] ??= []).push({ code: d.code, message: d.message, role: d.role, pair: d.pair, theme: d.theme, ratio: d.ratio }); };
for (const id of ['elPass', 'elFail', 'elBad', 'elProp']) document.getElementById(id).addEventListener('hsvg:error', (e) => errs(id)(e.detail));
const lamp = await fetch('/lamp.svg').then(r => r.text());
const schemas = await sharedSchemas();
const pkgSchemas = await fetch('/schemas.json').then(r => r.json());
const enc = new TextEncoder();
const raw = ${JSON.stringify(pkgRaw)};
const bytes = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, enc.encode(v)]));
const d = JSON.parse(raw['package.json']); d.members = Object.fromEntries(Object.keys(bytes).filter(k => k !== 'package.json').map(k => [k, sha256(bytes[k])]));
bytes['package.json'] = enc.encode(JSON.stringify(d));
const el = (id) => document.getElementById(id);
const PASS = ${JSON.stringify(PASS)}; const FAIL = ${JSON.stringify(FAIL)};
window.players = {
  pkgPass: mountPackage(el('pkgPass'), bytes, { schemas: pkgSchemas, colors: PASS, onError: errs('pkgPass') }),
  pkgFail: mountPackage(el('pkgFail'), bytes, { schemas: pkgSchemas, colors: FAIL, onError: errs('pkgFail') }),
  assetPass: mount(el('assetPass'), lamp, {}, { schemas, colors: PASS, onError: errs('assetPass') }),
  assetFail: mount(el('assetFail'), lamp, {}, { schemas, colors: FAIL, onError: errs('assetFail') }),
  leanPass: await mountAsync(el('leanPass'), lamp, {}, { integrity: '${sri(lamp)}', colors: PASS, onError: errs('leanPass') }),
  leanFail: await mountAsync(el('leanFail'), lamp, {}, { integrity: '${sri(lamp)}', colors: FAIL, onError: errs('leanFail') }),
  none: mount(el('none'), lamp, {}, { schemas, onError: errs('none') }),
  nightSun: mount(el('nightSun'), lamp, {}, { schemas, theme: 'night', colors: { sun: '#fde047' }, onError: errs('nightSun') }),
  // Dark ink suits the day surface but not the night one: with the day theme picked it applies; without a pick
  // (an input could show night) it is refused.
  dayOnly: mount(el('dayOnly'), lamp, {}, { schemas, theme: 'lamp', colors: { ink: '#1f2937' }, onError: errs('dayOnly') }),
  anyTheme: mount(el('anyTheme'), lamp, {}, { schemas, colors: { ink: '#1f2937' }, onError: errs('anyTheme') }),
  badRole: mount(el('badRole'), lamp, {}, { schemas, colors: { brand: '#d84315' }, onError: errs('badRole') }),
  // White ink on the author's light surface fails: only the ink goes; the sun applies.
  inkOnly: mount(el('inkOnly'), lamp, {}, { schemas, theme: 'lamp', colors: { ink: '#f8fafc', sun: '#facc15' }, onError: errs('inkOnly') }),
  // A pastel danger is about 2:1 on the surface, but it paints only the stem: it applies with no warning.
  pastel: mount(el('pastel'), lamp, {}, { schemas, theme: 'lamp', colors: { danger: '#fca5a5' }, onError: errs('pastel') }),
};
await Promise.all(['elPass', 'elFail', 'elBad'].map(id => el(id).ready.catch(() => null)));
// The property sets the attribute and places the file again.
await el('elProp').ready.catch(() => null);
el('elProp').colors = PASS;
await new Promise(r => setTimeout(r, 50));
await el('elProp').ready;
window.propText = el('elProp').getAttribute('colors');
window.propBack = el('elProp').colors;
window.ready = true;
</script>`;

// The in-place page. The frame loop is stepped by hand (step()), so a switch's cost is the work of one frame.
const placePage = `<!doctype html><meta charset="utf-8"><style>div.p{display:block;width:240px;height:180px}</style>
<div class="p" id="axis"></div><div class="p" id="asset"></div><div class="p" id="again"></div>
<script type="module">
const queue = []; window.requestAnimationFrame = (f) => { queue.push(f); return queue.length; };
window.step = (n = 1) => { for (let i = 0; i < n; i++) { const t = performance.now(); for (const f of queue.splice(0)) f(t); } };
import { mount, sharedSchemas } from '/engine/v2/web/asset-web.mjs';
import { mount as mountPackage } from '/engine/v2/web/mount-web.mjs';
import { sha256 } from '/engine/v2/src/members.mjs';
const heard = window.heard = {};
const errs = (id) => (d) => { (heard[id] ??= []).push({ code: d.code, role: d.role }); };
const lamp = await fetch('/lamp.svg').then(r => r.text());
const schemas = await sharedSchemas();
const pkgSchemas = await fetch('/schemas.json').then(r => r.json());
const enc = new TextEncoder();
const raw = ${JSON.stringify(axisRaw)};
const bytes = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, enc.encode(v)]));
const d = JSON.parse(raw['package.json']); d.members = Object.fromEntries(Object.keys(bytes).filter(k => k !== 'package.json').map(k => [k, sha256(bytes[k])]));
bytes['package.json'] = enc.encode(JSON.stringify(d));
const el = (id) => document.getElementById(id);
window.lamp = lamp; window.schemas = schemas; window.mountAsset = mount; window.errs = errs;
window.players = {
  axis: mountPackage(el('axis'), bytes, { schemas: pkgSchemas, onError: errs('axis') }),
  asset: mount(el('asset'), lamp, {}, { schemas, onError: errs('asset') }),
};
window.step(3);
// Every element of a mount's drawing now, kept to compare with later. The focus ring's filter (a hidden <svg> in
// [data-hsvg-ring], not the drawing) is made again for the new focus colour, so it is not counted.
window.kept = {};
const drawn = (id) => [...el(id).querySelectorAll('svg, svg *')].filter(e => !e.closest('[data-hsvg-ring]'));
window.mark = (id) => { window.kept[id] = new Set(drawn(id)); return window.kept[id].size; };
window.same = (id) => { const now = drawn(id); const was = window.kept[id]; return { now: now.length, was: was.size, made: now.filter(e => !was.has(e)).length }; };
window.fills = (id) => { const q = (s) => el(id).querySelector(s)?.getAttribute('fill'); return { surface: q('svg > rect[data-hsvg-color="surface"]'), sun: q('[id$="__bulb"] circle'), ink: q('[id$="__state"]'), accent: q('[id$="__switch"] circle'), foot: q('[id$="__foot"]') }; };
window.median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
window.ready = true;
</script>`;

const S = loadSchemas(path.join(repo, 'spec', '2.0'));
const virtual = {
  '/lamp.svg': ['image/svg+xml', lamp],
  '/colors.html': ['text/html', page],
  '/place.html': ['text/html', placePage],
  '/schemas.json': ['application/json', JSON.stringify(S)],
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

try {
  const tab = await browser.newPage({ viewport: { width: 1060, height: 640 }, deviceScaleFactor: shotsAt ? 2 : 1 });
  tab.on('pageerror', e => pageErrors.push(e.message));
  await tab.goto(`${base}/colors.html`);
  await tab.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  const ids = ['pkgPass', 'assetPass', 'leanPass', 'elPass', 'pkgFail', 'assetFail', 'leanFail', 'elFail', 'none', 'nightSun', 'dayOnly', 'anyTheme', 'badRole', 'elBad', 'elProp', 'inkOnly', 'pastel'];
  const r = await tab.evaluate((ids) => Object.fromEntries(ids.map(id => {
    const root = document.getElementById(id);
    const q = (s) => root.querySelector(s);
    return [id, {
      surface: q('svg > rect[data-hsvg-color="surface"]')?.getAttribute('fill'),
      sun: q('[id$="__bulb"] circle')?.getAttribute('fill'),
      ink: q('[id$="__state"]')?.getAttribute('fill'),
      accent: q('[id$="__switch"] circle')?.getAttribute('fill'),
      foot: q('[id$="__foot"]')?.getAttribute('fill'),
      stem: q('[id$="__stem"]')?.getAttribute('fill'),
      painted: q('[id$="__bulb"] circle') ? getComputedStyle(q('[id$="__bulb"] circle')).fill : null,
      refused: root.getAttribute('data-hsvg-refused'),
      heard: window.heard[id] || [],
    }];
  })), ids);
  const is = (x, set) => x.surface === set.surface && x.sun === set.sun && x.ink === set.ink && x.accent === set.accent;
  const show = (x) => `surface ${x.surface}, sun ${x.sun}, ink ${x.ink}, accent ${x.accent}, foot ${x.foot}`;
  for (const id of ['pkgPass', 'assetPass', 'leanPass', 'elPass']) {
    want(is(r[id], PASS) && r[id].heard.length === 0, `${id}: a passing set paints every role part, with no warning (${show(r[id])})`);
    want(r[id].foot === BRAND, `${id}: the brand part without a colour role keeps its drawn paint (${r[id].foot})`);
  }
  want(r.pkgPass.painted === 'rgb(250, 204, 21)', `the browser paints the host colour (${r.pkgPass.painted})`);
  for (const id of ['pkgFail', 'assetFail', 'leanFail', 'elFail']) {
    const h = r[id].heard;
    want(is(r[id], KEPT) && r[id].foot === BRAND, `${id}: the failing roles keep the author's colours; the sun that passes still paints (${show(r[id])})`);
    want(h.length === 3 && h.every(w => w.code === 'W-HOST-COLOR-CONTRAST') && h.map(w => w.role).join() === 'ink,surface,accent'
      && h[0].pair === 'ink on surface' && /^ink is not used: ink on surface is \d\.\d\d:1 in theme lamp, under 4\.5:1/.test(h[0].message),
      `${id}: the host hears one W-HOST-COLOR-CONTRAST for each dropped role, naming the role, the pair and the ratio (${JSON.stringify(h)})`);
  }
  want(r.inkOnly.ink === AUTHOR.ink && r.inkOnly.sun === '#facc15' && r.inkOnly.heard.length === 1 && r.inkOnly.heard[0].role === 'ink', `only the failing role is dropped; the rest applies (${show(r.inkOnly)}; ${JSON.stringify(r.inkOnly.heard)})`);
  want(r.pastel.stem === '#fca5a5' && r.pastel.heard.length === 0, `a role that paints only artwork is not held to a text ratio (stem ${r.pastel.stem}; ${JSON.stringify(r.pastel.heard)})`);
  want(r.elFail.refused === null, `the element with a refused set still plays (data-hsvg-refused ${r.elFail.refused})`);
  want(is(r.none, AUTHOR) && r.none.heard.length === 0, `without colours nothing changes (${show(r.none)})`);
  want(r.nightSun.surface === '#111827' && r.nightSun.sun === '#fde047' && r.nightSun.heard.length === 0, `the host's theme first, then its colours (${show(r.nightSun)})`);
  want(r.dayOnly.ink === '#1f2937' && r.dayOnly.heard.length === 0, `with a host theme pick only that theme is checked (${show(r.dayOnly)})`);
  want(r.anyTheme.ink === AUTHOR.ink && r.anyTheme.heard[0]?.code === 'W-HOST-COLOR-CONTRAST' && r.anyTheme.heard[0]?.theme === 'night', `without a pick every declared theme is checked (${JSON.stringify(r.anyTheme.heard)})`);
  want(is(r.badRole, AUTHOR) && r.badRole.heard[0]?.code === 'W-HOST-COLOR-VALUE', `an unknown role is W-HOST-COLOR-VALUE (${JSON.stringify(r.badRole.heard)})`);
  want(is(r.elBad, AUTHOR) && r.elBad.heard[0]?.code === 'W-HOST-COLOR-VALUE' && r.elBad.refused === null, `the element: a value that is not a six-digit hex colour is W-HOST-COLOR-VALUE and it still plays (${JSON.stringify(r.elBad.heard)})`);
  const prop = await tab.evaluate(() => ({ text: window.propText, back: window.propBack }));
  want(is(r.elProp, PASS) && prop.text === Object.entries(PASS).map(([k, v]) => `${k}: ${v}`).join('; ') && JSON.stringify(prop.back) === JSON.stringify(PASS), `the element's colors property sets the attribute and places it again (${show(r.elProp)}; ${prop.text})`);
  // ---------- in place ----------
  const place = await browser.newPage({ viewport: { width: 800, height: 400 } });
  place.on('pageerror', e => pageErrors.push(e.message));
  await place.goto(`${base}/place.html`);
  // The page steps its own frames, so the wait polls by time, not by animation frame.
  await place.waitForFunction(() => window.ready === true, null, { timeout: 30000, polling: 100 });
  const NIGHT = { surface: '#111827', ink: '#f9fafb', accent: '#93c5fd', sun: '#b45309' };
  // A theme picked by an input that changes only colours: in place, focus kept.
  const night = await place.evaluate(() => {
    const root = document.getElementById('axis'); const h = window.players.axis;
    const dim = root.querySelector('[id$="__dimmer"]'); dim.focus();
    const size = window.mark('axis');
    h.set('mode', 'night'); const t0 = performance.now(); window.step(); const ms = performance.now() - t0;
    return { size, ms, same: window.same('axis'), focus: document.activeElement === dim, id: dim.id, fills: window.fills('axis') };
  });
  want(night.same.made === 0 && night.same.now === night.same.was && night.size > 10, `a theme that changes only colours: no element made again (${JSON.stringify(night.same)})`);
  want(night.focus, `a theme that changes only colours: the focused slider keeps focus (${night.id})`);
  want(night.fills.surface === NIGHT.surface && night.fills.ink === NIGHT.ink && night.fills.accent === NIGHT.accent && night.fills.sun === NIGHT.sun && night.fills.foot === BRAND, `the night colours paint in place; the brand part keeps its paint (${show(night.fills)})`);
  // A theme that also changes spacing: drawn again, focus back on the control of the same id.
  const roomy = await place.evaluate(() => {
    const root = document.getElementById('axis'); const h = window.players.axis;
    window.mark('axis');
    const id = document.activeElement?.id;
    h.set('mode', 'roomy'); const t0 = performance.now(); window.step(); const ms = performance.now() - t0;
    return { ms, same: window.same('axis'), focus: document.activeElement?.id === id && !!id, fills: window.fills('axis') };
  });
  want(roomy.same.made > 0, `a theme that changes spacing is drawn again (${JSON.stringify(roomy.same)})`);
  want(roomy.focus && roomy.fills.surface === AUTHOR.surface, `drawn again, focus goes back to the control of the same id; the lamp colours show (${show(roomy.fills)})`);
  // The cost of a switch, in place and drawn again (one stepped frame each), as medians.
  const switches = await place.evaluate(() => {
    const h = window.players.axis; const time = (mode) => { h.set('mode', mode); const t0 = performance.now(); window.step(); return performance.now() - t0; };
    const inPlace = []; const again = [];
    time('lamp');
    for (let i = 0; i < 15; i++) { inPlace.push(time('night')); inPlace.push(time('lamp')); }
    for (let i = 0; i < 15; i++) { again.push(time('roomy')); again.push(time('lamp')); }
    return { inPlace: window.median(inPlace), again: window.median(again) };
  });
  // host.colors on a HyperSVG mount: checked role by role, in place, focus kept.
  const hc = await place.evaluate(({ PASS, FAIL }) => {
    const root = document.getElementById('asset'); const h = window.players.asset;
    const sw = root.querySelector('[id$="__switch"]'); sw.focus();
    window.mark('asset');
    const out = {};
    out.pass = h.colors(PASS); out.passFills = window.fills('asset'); out.passHeard = (window.heard.asset || []).length;
    out.fail = h.colors(FAIL); out.failFills = window.fills('asset'); out.failHeard = (window.heard.asset || []).slice(out.passHeard);
    const n = (window.heard.asset || []).length;
    out.bad = h.colors({ ink: 'red' }); out.badHeard = (window.heard.asset || []).slice(n); out.badFills = window.fills('asset');
    out.none = h.colors(null); out.noneFills = window.fills('asset');
    out.same = window.same('asset'); out.focus = document.activeElement === sw;
    return out;
  }, { PASS, FAIL });
  want(is(hc.passFills, PASS) && hc.passHeard === 0 && JSON.stringify(hc.pass) === JSON.stringify({ roles: PASS, dropped: [] }), `host.colors(set): a passing set paints in place (${show(hc.passFills)}; ${JSON.stringify(hc.pass)})`);
  want(is(hc.failFills, KEPT) && hc.fail.dropped.join() === 'ink,surface,accent' && hc.failHeard.map(w => `${w.code}:${w.role}`).join() === 'W-HOST-COLOR-CONTRAST:ink,W-HOST-COLOR-CONTRAST:surface,W-HOST-COLOR-CONTRAST:accent',
    `host.colors(set): a failing pair drops only its role, heard as at mount (${show(hc.failFills)}; ${JSON.stringify(hc.failHeard)})`);
  want(is(hc.badFills, KEPT) && hc.bad.refused === true && JSON.stringify(hc.bad.roles) === JSON.stringify(hc.fail.roles) && hc.badHeard[0]?.code === 'W-HOST-COLOR-VALUE',
    `host.colors(set): a refused set is W-HOST-COLOR-VALUE and changes nothing: the earlier colours stay (${show(hc.badFills)}; ${JSON.stringify(hc.bad)}; ${JSON.stringify(hc.badHeard)})`);
  want(is(hc.noneFills, AUTHOR) && hc.none.roles === null, `host.colors(null): the theme's colours come back (${show(hc.noneFills)})`);
  want(hc.same.made === 0 && hc.same.now === hc.same.was && hc.focus, `host.colors: no element made again, focus kept (${JSON.stringify(hc.same)})`);
  // Host colours stay over a theme switch in place.
  const over = await place.evaluate(() => {
    const h = window.players.axis; h.set('mode', 'lamp'); window.step();
    const r = h.colors({ sun: '#facc15' }); h.set('mode', 'night'); window.step();
    return { r, fills: window.fills('axis') };
  });
  want(over.fills.sun === '#facc15' && over.fills.surface === NIGHT.surface, `host colours stay over a theme switch in place (${show(over.fills)})`);
  // The way before host.colors: a remount with the new colours.
  const cost = await place.evaluate(({ PASS }) => {
    const el = document.getElementById('again'); let h = window.mountAsset(el, window.lamp, {}, { schemas: window.schemas }); window.step(2);
    const remount = []; const inPlace = [];
    for (let i = 0; i < 10; i++) {
      const t0 = performance.now(); h.destroy(); h = window.mountAsset(el, window.lamp, {}, { schemas: window.schemas, colors: i % 2 ? PASS : null }); window.step(); remount.push(performance.now() - t0);
    }
    for (let i = 0; i < 20; i++) { const t0 = performance.now(); h.colors(i % 2 ? PASS : null); inPlace.push(performance.now() - t0); }
    return { remount: window.median(remount), inPlace: window.median(inPlace), elements: el.querySelectorAll('svg, svg *').length };
  }, { PASS });
  const f = (x) => `${x.toFixed(3)} ms`;
  console.log(`timing (medians, ${cost.elements} drawing elements): theme switch in place ${f(switches.inPlace)}, drawn again ${f(switches.again)}; host.colors in place ${f(cost.inPlace)}, remount with new colours ${f(cost.remount)}`);
  want(switches.inPlace < switches.again && cost.inPlace < cost.remount, `in place is cheaper than drawing again and than a remount (${f(switches.inPlace)} vs ${f(switches.again)}; ${f(cost.inPlace)} vs ${f(cost.remount)})`);
  want(pageErrors.length === 0, `no page errors (${pageErrors.join('; ') || 'none'})`);
  if (shotsAt) {
    fs.mkdirSync(shotsAt, { recursive: true });
    await tab.locator('#row-pass').screenshot({ path: path.join(shotsAt, 'host-colours-pass.png') });
    await tab.locator('#row-fail').screenshot({ path: path.join(shotsAt, 'host-colours-fail.png') });
    console.log(`screenshots in ${shotsAt}`);
  }
} catch (e) {
  problems.push(e.stack || String(e));
  console.log(e.stack || e);
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? `${problems.length} problem(s)` : 'all ok');
process.exit(problems.length ? 1 : 0);
