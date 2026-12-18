// The host mirror (facing) and restart(inputs) on HyperSVG mounts, in a real browser. Run alone (it starts a browser):
//   node engine/v2/tests/browser/host-mirror-browser.mjs
// Checks, with the lamp fixture (engine/v2/tests/k2f-fixture):
// - facing="left" on the element, and the facing option of mount and mountAsync (both paths): the drawing holds one
//   mirror group; the art's box is the plain one mirrored in the element; the state text reads the right way round
//   (its screen matrix keeps x) at the mirrored place; a bad value refuses with E-TYPE;
// - the pointer: a drag right on screen moves the brightness handle right on screen, so on the mirrored lamp the value
//   goes down, on the plain one up;
// - the keys: ArrowRight on the focused slider moves its handle right on screen (the value down when mirrored), where the
//   input layer reads a slider's travel on screen (input-web.mjs keyStep); without it the keys keep their meaning;
// - dials (engine/v2/tests/k1-fixture packed as a HyperSVG): ArrowRight and ArrowUp turn a dial up, plain or mirrored
//   (skill/2.0/recipes/dial.md); a pointer turned clockwise on screen turns the mirrored dial with it (its value down),
//   the plain one up; a dial inside a part the author mirrors turns as before (clockwise on screen: up);
// - live: host.facing('right') and a change of the facing attribute turn the playing art with no new placing (the
//   same host, the same values);
// - restart(inputs): the element's host starts again with new start inputs: the named one is set, the others are the
//   asset's own initials (also one the element's attributes gave), entered is heard again, no hsvg:changed is sent
//   for the start values, and the element is not placed again; restart() keeps the values; a bad value refuses.
// Playwright must already be installed (PW_PATH; PW_CHANNEL=chrome uses the installed browser).
import crypto from 'node:crypto';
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
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'hostmirror-'));

const fixture = path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture');
const lamp = fs.readFileSync((await packAsset(fixture, temp())).svgPath, 'utf8');
const sri = `sha256-${crypto.createHash('sha256').update(lamp, 'utf8').digest('base64')}`;
// The two-knob fixture, and a copy whose first knob sits in a slot the author mirrors (a static scale(-1 1)).
const knobs = fs.readFileSync((await packAsset(path.join(repo, 'engine', 'v2', 'tests', 'k1-fixture'), temp())).svgPath, 'utf8');
const authored = temp();
fs.cpSync(path.join(repo, 'engine', 'v2', 'tests', 'k1-fixture'), authored, { recursive: true });
const sceneSvg = path.join(authored, 'scenes', 's', 's.svg');
fs.writeFileSync(sceneSvg, fs.readFileSync(sceneSvg, 'utf8').replace('data-hsvg-slot="slot-a" transform="translate(40 40)"', 'data-hsvg-slot="slot-a" transform="translate(240 40) scale(-1 1)"'));
const knobsAuthored = fs.readFileSync((await packAsset(authored, temp())).svgPath, 'utf8');

const virtual = {
  '/lamp.svg': ['image/svg+xml', lamp],
  '/knobs.svg': ['image/svg+xml', knobs],
  '/knobs-authored.svg': ['image/svg+xml', knobsAuthored],
  '/mirror.html': ['text/html', `<!doctype html><meta charset="utf-8"><style>body{margin:0}hypersvg-asset,div.box{display:block;width:400px}</style>
<script type="module" src="/engine/v2/web/asset-lean.mjs"></script>
<hypersvg-asset id="plain" src="/lamp.svg" integrity="${sri}"></hypersvg-asset>
<hypersvg-asset id="left" src="/lamp.svg" integrity="${sri}" facing="left" shade="sky"></hypersvg-asset>
<div class="box" id="sync"></div><div class="box" id="checked"></div><div class="box" id="lean"></div><div class="box" id="spare"></div>
<div class="box" id="dial-plain"></div><div class="box" id="dial-left"></div><div class="box" id="dial-authored"></div>`],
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
const near = (a, b, d = 2) => Math.abs(a - b) <= d;

try {
  const tab = await browser.newPage({ viewport: { width: 1000, height: 1400 }, deviceScaleFactor: 1 });
  tab.on('pageerror', e => pageErrors.push(e.message));
  await tab.goto(`${base}/mirror.html`);
  await tab.evaluate(async () => { await customElements.whenDefined('hypersvg-asset'); await document.getElementById('plain').ready; await document.getElementById('left').ready; });

  // What one element shows: its box, the art's box, the state text's box and screen matrix, the slider handle.
  const look = (id) => tab.evaluate((id) => {
    const el = document.getElementById(id);
    const r = el.getBoundingClientRect();
    const text = [...el.querySelectorAll('text')].find(t => /^(On|Off)$/.test(t.textContent.trim()));
    const tb = text.getBoundingClientRect(); const m = text.getScreenCTM();
    const handle = el.querySelector('[data-player-control][role=slider]');
    const hb = handle.getBoundingClientRect();
    return {
      box: { left: r.left, width: r.width }, art: el.host.bounds(), groups: el.querySelectorAll('[data-player-facing="left"]').length,
      text: { mid: tb.left + tb.width / 2, xScale: m.a }, handle: { x: hb.left + hb.width / 2, y: hb.top + hb.height / 2 },
      bright: el.read('bright'), shade: el.read('shade'), facing: el.host.facing(),
    };
  }, id);
  const plain = await look('plain');
  const left = await look('left');
  want(plain.groups === 0 && left.groups === 1 && left.facing === 'left' && plain.facing === 'right', `facing="left" draws one mirror group; none without it (${left.groups}, ${plain.groups})`);
  const mirrored = (x, b) => b.left + b.width - (x - b.left);
  want(near(left.art.x - left.box.left, plain.box.left + plain.box.width - (plain.art.x + plain.art.width)) && near(left.art.width, plain.art.width), `the art's box is the plain one mirrored (${JSON.stringify(left.art)} vs ${JSON.stringify(plain.art)})`);
  want(left.text.xScale > 0 && plain.text.xScale > 0, `the state text reads the right way round (screen x scale ${left.text.xScale})`);
  want(near(left.text.mid - left.box.left, mirrored(plain.text.mid, plain.box) - plain.box.left, 3), `the state text is at its mirrored place (${left.text.mid} vs ${mirrored(plain.text.mid, plain.box)})`);
  want(left.shade === 'sky', 'the element\'s attributes still set its inputs');

  // ---------- the pointer: a drag right on screen ----------
  const drag = async (id) => {
    const before = await look(id);
    await tab.mouse.move(before.handle.x, before.handle.y);
    await tab.mouse.down();
    await tab.mouse.move(before.handle.x + 45, before.handle.y, { steps: 6 });
    await tab.mouse.up();
    await tab.waitForTimeout(150);
    const after = await look(id);
    return { moved: after.handle.x - before.handle.x, from: before.bright, to: after.bright };
  };
  const set = (id, name, v) => tab.evaluate(([id, name, v]) => document.getElementById(id).set(name, v), [id, name, v]);
  await set('plain', 'bright', 0.5); await set('left', 'bright', 0.5); await tab.waitForTimeout(100);
  const dp = await drag('plain');
  const dl = await drag('left');
  want(dp.moved > 10 && dp.to > dp.from, `plain: a drag right moves the handle right and the value up (${JSON.stringify(dp)})`);
  want(dl.moved > 10 && dl.to < dl.from, `mirrored: a drag right moves the handle right on screen and the value down (${JSON.stringify(dl)})`);

  // ---------- the keys ----------
  const key = async (id) => {
    await set(id, 'bright', 0.5); await tab.waitForTimeout(100);
    const before = await look(id);
    await tab.evaluate((id) => document.getElementById(id).querySelector('[data-player-control][role=slider]').focus(), id);
    await tab.keyboard.press('ArrowRight');
    await tab.waitForTimeout(150);
    const after = await look(id);
    return { moved: after.handle.x - before.handle.x, from: before.bright, to: after.bright };
  };
  const kp = await key('plain');
  const kl = await key('left');
  // The screen-travel keys live in the drag part (web/drag-web.mjs) since round 5; older trees had them in input-web.mjs.
  const screenKeys = await tab.evaluate(async () => {
    const has = async (url) => { try { return typeof (await import(url)).keyStep === 'function'; } catch { return false; } };
    return (await has('/engine/v2/web/drag-web.mjs')) || (await has('/engine/v2/web/input-web.mjs'));
  });
  want(kp.moved > 0 && kp.to > kp.from, `plain: ArrowRight moves the handle right, the value up (${JSON.stringify(kp)})`);
  if (screenKeys) want(kl.moved > 0 && kl.to < kl.from, `mirrored: ArrowRight moves the handle right on screen, the value down (${JSON.stringify(kl)})`);
  else want(kl.to > kl.from, `mirrored, without the screen-travel slider keys: ArrowRight keeps its meaning, the value up (${JSON.stringify(kl)})`);

  // ---------- dials: keys and the pointer ----------
  const dials = await tab.evaluate(async () => {
    const { mount, sharedSchemas } = await import('/engine/v2/web/asset-web.mjs');
    const schemas = await sharedSchemas();
    const plain = await fetch('/knobs.svg').then(r => r.text());
    const authored = await fetch('/knobs-authored.svg').then(r => r.text());
    mount(document.getElementById('dial-plain'), plain, {}, { schemas });
    mount(document.getElementById('dial-left'), plain, {}, { schemas, facing: 'left' });
    mount(document.getElementById('dial-authored'), authored, {}, { schemas });
    return true;
  });
  want(dials, 'three dial mounts');
  await tab.waitForTimeout(200);
  const knob = (id) => `#${id} [data-player-control][role=slider]`;
  const now = (id) => tab.evaluate((sel) => Number(document.querySelector(sel).getAttribute('aria-valuenow')), knob(id));
  const press = async (id, k) => { await tab.focus(knob(id)); await tab.keyboard.press(k); await tab.waitForTimeout(120); return now(id); };
  for (const id of ['dial-plain', 'dial-left', 'dial-authored']) {
    const home = await press(id, 'Home');
    const right = await press(id, 'ArrowRight');
    const up = await press(id, 'ArrowUp');
    const left = await press(id, 'ArrowLeft');
    const down = await press(id, 'ArrowDown');
    want(right > home && up > right && left < up && down < left, `${id}: ArrowRight and ArrowUp turn it up, ArrowLeft and ArrowDown down (${[home, right, up, left, down].join(', ')})`);
  }
  // A pointer turned clockwise on screen from the middle of the range, round the dial's disc.
  const turn = async (id) => {
    await press(id, 'Home'); for (let i = 0; i < 5; i++) await press(id, 'ArrowRight');
    const before = await now(id);
    const g = await tab.evaluate((sel) => {
      const el = document.querySelector(sel);
      const disc = [...el.parentNode.children].find(x => x.hasAttribute('data-hsvg-band') && x.nextElementSibling === el);
      const m = disc.getScreenCTM(); const c = new DOMPoint(+disc.getAttribute('cx'), +disc.getAttribute('cy')).matrixTransform(m);
      return { x: c.x, y: c.y, r: +disc.getAttribute('r') * Math.hypot(m.a, m.b) };
    }, knob(id));
    const at = (deg) => ({ x: g.x + Math.cos(deg * Math.PI / 180) * g.r * 0.7, y: g.y + Math.sin(deg * Math.PI / 180) * g.r * 0.7 });
    let p = at(-90); await tab.mouse.move(p.x, p.y); await tab.mouse.down(); await tab.waitForTimeout(80);
    for (let d = -85; d <= -30; d += 5) { p = at(d); await tab.mouse.move(p.x, p.y); } // clockwise on screen (y down)
    await tab.mouse.up(); await tab.waitForTimeout(200);
    return { before, after: await now(id) };
  };
  const tp = await turn('dial-plain');
  const tl = await turn('dial-left');
  const ta = await turn('dial-authored');
  want(tp.after > tp.before, `plain dial: clockwise on screen turns it up (${JSON.stringify(tp)})`);
  want(tl.after < tl.before, `mirrored dial: it turns with the pointer, so clockwise on screen is down (${JSON.stringify(tl)})`);
  want(ta.after > ta.before, `a dial in a part the author mirrors turns as before: clockwise on screen is up (${JSON.stringify(ta)})`);

  // ---------- live changes ----------
  const live = await tab.evaluate(async () => {
    const el = document.getElementById('left');
    const host = el.host;
    host.set('on', true);
    const right = host.facing('right');
    const a = { right, groups: el.querySelectorAll('[data-player-facing]').length, on: host.read('on') };
    el.setAttribute('facing', 'left');
    await new Promise(r => setTimeout(r, 50));
    const b = { groups: el.querySelectorAll('[data-player-facing="left"]').length, same: el.host === host, on: el.host.read('on'), facing: host.facing() };
    let bad = null; try { host.facing('up'); } catch (e) { bad = e.code; }
    return { a, b, bad };
  });
  want(live.a.right === 'right' && live.a.groups === 0 && live.a.on === true, `host.facing('right') turns it back at once, the values kept (${JSON.stringify(live.a)})`);
  want(live.b.groups === 1 && live.b.same && live.b.on === true && live.b.facing === 'left', `a change of the facing attribute turns the playing art with no new placing (${JSON.stringify(live.b)})`);
  want(live.bad === 'E-TYPE', `a bad side is E-TYPE (${live.bad})`);

  // ---------- the facing option of mount and mountAsync, both paths ----------
  const opt = await tab.evaluate(async (sri) => {
    const { mount, mountAsync, sharedSchemas } = await import('/engine/v2/web/asset-web.mjs');
    const svg = await fetch('/lamp.svg').then(r => r.text());
    const schemas = await sharedSchemas();
    const $ = (id) => document.getElementById(id);
    mount($('sync'), svg, {}, { schemas, facing: 'left' });
    await mountAsync($('checked'), svg, {}, { facing: 'left' });
    await mountAsync($('lean'), svg, {}, { integrity: sri, facing: 'left' });
    let bad = null; try { await mountAsync($('spare'), svg, {}, { integrity: sri, facing: 'flip' }); } catch (e) { bad = e.code; }
    return { groups: ['sync', 'checked', 'lean'].map(id => $(id).querySelectorAll('[data-player-facing="left"]').length), bad, spare: $('spare').children.length };
  }, sri);
  want(opt.groups.every(n => n === 1), `the facing option of mount and mountAsync (both paths) mirrors (${opt.groups.join(', ')})`);
  want(opt.bad === 'E-TYPE' && opt.spare === 0, `a bad facing refuses with E-TYPE before anything plays (${opt.bad}, ${opt.spare})`);

  // ---------- restart(inputs) ----------
  const rs = await tab.evaluate(async () => {
    const el = document.getElementById('left');
    const host = el.host;
    const changed = []; const entered = [];
    el.addEventListener('hsvg:changed', (e) => changed.push(e.detail.name));
    host.on('entered', () => entered.push(1));
    host.set('on', true); host.set('bright', 0.75);
    changed.length = 0;
    host.restart({ bright: 0.25 });
    await new Promise(r => setTimeout(r, 50));
    const a = { on: host.read('on'), bright: host.read('bright'), shade: host.read('shade'), entered: entered.length, changed: [...changed], same: el.host === host, mirrored: el.querySelectorAll('[data-player-facing="left"]').length };
    host.set('on', true);
    host.restart();
    const b = { on: host.read('on'), bright: host.read('bright') };
    let bad = null; try { host.restart({ bright: 7 }); } catch (e) { bad = e.code; }
    return { a, b, bad, after: host.read('bright') };
  });
  want(rs.a.bright === 0.25 && rs.a.on === false && rs.a.shade === 'sun', `restart(inputs): the named input is set, the others are the asset's initials, the attribute's too (${JSON.stringify(rs.a)})`);
  want(rs.a.entered === 1 && rs.a.changed.length === 0 && rs.a.same && rs.a.mirrored === 1, `it starts again (entered heard), sends no hsvg:changed for the start values, and is not placed again (${JSON.stringify(rs.a)})`);
  want(rs.b.on === true && rs.b.bright === 0.25, `restart() keeps the values (${JSON.stringify(rs.b)})`);
  want(rs.bad === 'E-RANGE' && rs.after === 0.25, `a bad value refuses and changes nothing (${rs.bad})`);
  await tab.close();
  want(pageErrors.length === 0, `no page errors${pageErrors.length ? `: ${pageErrors.join(' | ')}` : ''}`);
} finally {
  await browser.close();
  server.close();
}
console.log(problems.length ? `${problems.length} problems` : 'host mirror browser: all checks pass');
process.exit(problems.length ? 1 : 0);
