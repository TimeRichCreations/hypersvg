// The still picture and describe() (10.14; experimental): a HyperSVG's first paint as one plain SVG, drawn at the
// starting input values (the host's knob values too) with the per-role host colour rule (7.7.1), from the file's bytes
// with no browser; and describe(), what a host needs to know without playing it. The mounts' host.still() and
// host.describe() are web/player-web.mjs's (browser/still-browser.mjs checks them against the live first paint).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { folderSource, loadExperience } from '../src/load.mjs';
import { Player } from '../src/story.mjs';
import { Drawing } from '../src/drawing.mjs';
import { readAsset, makeAsset } from '../src/asset.mjs';
import { drawStill, describeDoc, colorRoleNames, startDrawing } from '../src/still.mjs';
import { stillOf, describe } from '../src/still-asset.mjs';
import * as assetEntry from '../web/asset-web.mjs';
import { packAsset } from '../tools/pack.mjs';
import { hostColors } from '../src/host-colors.mjs';
import { parseXml } from '../schema/xml.mjs';
import { repo, schemas, eq, ok, throwsCode } from './helpers.mjs';

const ex = (...p) => path.join(repo, ...p);
const ASSETS = {
  lamp: ex('docs', 'guide', 'examples', 'lamp'),
  harbour: ex('docs', 'guide', 'examples', 'harbour'),
  light: ex('docs', 'guide', 'examples', 'light'),
  list: ex('docs', 'guide', 'examples', 'list'),
  k2f: ex('engine', 'v2', 'tests', 'k2f-fixture'),
};
// The car showcase, where it is here: the lean base (D41) leaves it out, so the tests that read it skip it there.
const CAR = ex('examples', '2.0-asset-car', 'car');
const hasCar = fs.existsSync(CAR);
if (hasCar) ASSETS.car = CAR;
const packed = {};
async function svgOf(name) {
  if (packed[name]) return packed[name];
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'still-'));
  try { packed[name] = fs.readFileSync((await packAsset(ASSETS[name], out)).svgPath, 'utf8'); } finally { fs.rmSync(out, { recursive: true, force: true }); }
  return packed[name];
}
// The first paint, made here step by step as the page makes it (load, start, draw the start scene, paint once at time
// 0), written out with the player's marks taken off: what the still must equal.
async function firstPaint(dir, { inputs = {}, colors = null } = {}) {
  const loaded = loadExperience(await folderSource(dir), schemas());
  ok(loaded.experience, loaded.diags.map(d => `${d.code} ${d.message}`).join('; '));
  const exp = loaded.experience;
  for (const [n, v] of Object.entries(inputs)) exp.doc.inputs[n].initial = v;
  const p = new Player(exp, {});
  ok(p.start().ok);
  const d = new Drawing(p, { layouts: {}, colors });
  if (p.shellId) { d.mountShell(p.shellId, null); d.mountStage(p.scene, null, null, d.stageSpace()); } else d.mountScene(p.scene, null);
  p.bindingPhase(() => d.paint());
  pageLooks(p, d);
  return d.serialize().replace(/ data-(hsvg|player)-[\w-]+="[^"]*"/g, '');
}
// The control looks the page's input layer shows at its first paint (web/input-web.mjs looks(): no pointer, no focus),
// written here from what the page reads: a toggle's value (aria-checked), the chosen option of a choice, whether the
// control is on.
function pageLooks(p, d) {
  for (const [addr, f] of Object.entries(d.frames)) for (const [cid, c] of Object.entries(p.def(addr)?.controls || {})) {
    for (const [t, option] of c.kind === 'choice' ? Object.entries(c.options).map(([o, x]) => [x.target, o]) : [[c.target]]) {
      const looks = (f.byLocal.get(t)?.children || []).filter(n => n.name && ['disabled', 'pressed', 'selected', 'focus', 'hover', 'idle'].includes(n.attrs['data-hsvg-variant']));
      if (!looks.length) continue;
      const checked = c.kind === 'toggle' ? p.read(addr, c.value) === true : c.kind === 'choice' && JSON.stringify(p.optionValue(addr, c, c.options[option])) === JSON.stringify(p.controlValue(addr, cid));
      const has = (l) => looks.some(n => n.attrs['data-hsvg-variant'] === l);
      const pick = !p.controlEnabled(addr, cid, option) && has('disabled') ? 'disabled' : checked && has('selected') ? 'selected' : 'idle';
      for (const n of looks) d.set(n, 'display', n.attrs['data-hsvg-variant'] === pick ? undefined : 'none');
    }
  }
}
const attr = (svg, id, name) => new RegExp(`<[a-z]+ [^>]*id="${id}"[^>]*>`).exec(svg)?.[0].match(new RegExp(` ${name}="([^"]*)"`))?.[1] ?? null;
// The k2f lamp with a second theme (night) and its colour roles on the text, the switch and the stem; the foot is a
// brand part with no role.
function themedLamp(svg) {
  const a = readAsset(svg);
  const files = { ...a.files };
  const doc = JSON.parse(files['experience.json']);
  doc.themes.night = { colorRoles: { surface: '#111827', ink: '#f9fafb', accent: '#93c5fd', sun: '#b45309', sky: '#0369a1' } };
  doc.themes.dusk = { extends: 'night', colorRoles: { glow: '#fde68a' } };
  files['experience.json'] = JSON.stringify(doc);
  files[a.drawing] = files[a.drawing]
    .replace('<text id="state" x="300" y="222" text-anchor="middle" font-size="24" fill="#111827">', '<text id="state" x="300" y="222" text-anchor="middle" font-size="24" fill="#111827" data-hsvg-color="ink">')
    .replace('<rect x="112" y="136" width="16" height="90" fill="#6b7280"/>', '<rect id="stem" x="112" y="136" width="16" height="90" fill="#6b7280" data-hsvg-color="accent"/>')
    .replace('<rect x="70" y="226" width="100" height="16" rx="8" fill="#374151"/>', '<rect id="foot" x="70" y="226" width="100" height="16" rx="8" fill="#374151"/>');
  return makeAsset({ id: a.id, drawing: a.drawing, files });
}

export const tests = {
  // ---------- the first paint ----------
  async 'the still is the first paint of each example HyperSVG, drawn by the engine with no browser'() {
    for (const name of Object.keys(ASSETS)) {
      const { svg } = stillOf(await svgOf(name));
      eq(svg, await firstPaint(ASSETS[name]), `${name}:`);
    }
  },
  async 'the still shows each control\'s starting look (5.11): the chosen paint is selected, the rest idle'() {
    if (!hasCar) return;
    const svg = await svgOf('car');
    const looks = (still, id) => {
      const find = (n) => (n?.attrs?.id === id ? n : (n?.children || []).map(find).find(Boolean));
      return find(parseXml(still)).children.filter(c => c.name === 'g').map(c => c.attrs.display ?? 'shown');
    };
    // The drawing shows every option idle; at the first paint the chosen option (cherry, the start colour) is selected.
    const { svg: still } = stillOf(svg);
    eq(looks(still, 'drive__swatch-cherry'), ['none', 'shown'], 'cherry: idle hidden, selected shown');
    eq(looks(still, 'drive__swatch-ocean'), ['shown', 'none'], 'ocean: idle');
    eq(looks(stillOf(svg, { inputs: { colour: 'ocean' } }).svg, 'drive__swatch-ocean'), ['none', 'shown'], 'a start value chooses another');
    eq(still, await firstPaint(ASSETS.car), 'equal to the page\'s first paint, looks included');
  },
  async 'the still is plain SVG: no tool record, no player marks, no script'() {
    for (const name of Object.keys(ASSETS)) {
      const { svg } = stillOf(await svgOf(name));
      ok(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), `${name}: an <svg> root with its namespace`);
      ok(!/data-(hsvg|player)-|<metadata|<script|\son[a-z]+=/.test(svg), `${name}: nothing a player reads, no record, no script`);
    }
  },
  async 'a still of the lamp, as it was drawn when this was written (a snapshot)'() {
    const { svg } = stillOf(await svgOf('lamp'), { inputs: { lit: true, height: 1.5 } });
    eq(svg, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <title>Lamp</title>
  <rect x="-200" y="-150" width="800" height="600" fill="#1d2b36"/>
  <g>
    <g id="lamp__lamp" transform="translate(200 180) scale(1.5 1.5) translate(-200 -180)">
      <g id="lamp__bulb">
        <g display="none"><circle cx="200" cy="110" r="50" fill="#555555"/></g>
        <g><circle cx="200" cy="110" r="50" fill="#ffd45e"/></g>
      </g>
      <rect x="185" y="160" width="30" height="20" fill="#8d6e63"/>
    </g>
    <g id="lamp__switch">
      <rect x="140" y="220" width="120" height="50" rx="25" fill="#d84315"/>
      <text id="lamp__switch-words" x="200" y="252" text-anchor="middle" font-family="sans-serif" font-size="20" fill="#ffffff">Turn off</text>
    </g>
  </g>
</svg>`);
  },
  // ---------- the starting values ----------
  async 'the host knob values are the starting values: variants, scale, text, opacity, move and a colour binding follow them'() {
    const off = stillOf(await svgOf('lamp')).svg;
    ok(/<g display="none"><circle cx="200" cy="110" r="50" fill="#ffd45e"\/>/.test(off) && />Turn on</.test(off) && attr(off, 'lamp__lamp', 'transform') === null, 'the authored start: off, height 1');
    const k = stillOf(await svgOf('k2f'), { inputs: { on: true, bright: 1, shade: 'sky' } }).svg;
    eq([attr(k, 'lamp__glow', 'opacity'), attr(k, 'lamp__dimmer', 'transform'), />On</.test(k)], ['1', 'translate(200 0)', true], 'on, bright 1:');
    ok(/id="lamp__bulb"><circle cx="120" cy="100" r="36" fill="#38bdf8"/.test(k), 'the shade knob picks the sky colour role for the bulb');
    eq(k, await firstPaint(ASSETS.k2f, { inputs: { on: true, bright: 1, shade: 'sky' } }), 'the same as a first paint with those values:');
    if (!hasCar) return;
    const car = stillOf(await svgOf('car'), { inputs: { length: 1.8, roofOpen: true, colour: 'ocean' } }).svg;
    eq(car, await firstPaint(ASSETS.car, { inputs: { length: 1.8, roofOpen: true, colour: 'ocean' } }), 'the car with its knobs:');
    ok(car !== stillOf(await svgOf('car')).svg, 'the car\'s knobs change the picture');
  },
  async 'a value that is no input, a trigger or a value out of its bounds is refused, as mount refuses it'() {
    const svg = await svgOf('k2f');
    throwsCode(() => stillOf(svg, { inputs: { volume: 1 } }), 'E-REF-UNKNOWN');
    const e = (() => { try { stillOf(svg, { inputs: { bright: 3 } }); } catch (x) { return x; } return null; })();
    ok(e && /^E-/.test(e.code) && /bright/.test(e.message), `out of bounds: ${e?.code} ${e?.message}`);
    throwsCode(() => stillOf(svg, { theme: 'neon' }), 'E-AXIS-INPUT');
  },
  // ---------- colours ----------
  async 'host colours follow the per-role rule: a failing pair drops only its role; the roles that pass paint'() {
    const svg = themedLamp(await svgOf('k2f'));
    const pass = stillOf(svg, { theme: 'lamp', colors: { surface: '#0f172a', ink: '#f8fafc', sun: '#facc15' } });
    eq([pass.roles, pass.dropped, pass.warnings], [{ surface: '#0f172a', ink: '#f8fafc', sun: '#facc15' }, [], []]);
    eq([attr(pass.svg, 'lamp__state', 'fill'), /fill="#facc15"/.test(pass.svg), /<rect width="400" height="300" fill="#0f172a"/.test(pass.svg)], ['#f8fafc', true, true]);
    eq(attr(pass.svg, 'lamp__foot', 'fill'), '#374151', 'a brand part without a role keeps its drawn paint');
    // ink #334155 is too dark on the host surface: ink goes; the sun (artwork) stays.
    const fail = stillOf(svg, { theme: 'lamp', colors: { surface: '#0f172a', ink: '#334155', sun: '#facc15' } });
    ok(fail.dropped.includes('ink') && !fail.dropped.includes('sun') && fail.roles?.sun === '#facc15', `dropped ${fail.dropped}`);
    ok(fail.warnings.every(w => w.code === 'W-HOST-COLOR-CONTRAST') && fail.warnings[0].role === 'ink' && fail.warnings[0].pair === 'ink on surface', JSON.stringify(fail.warnings));
    eq(attr(fail.svg, 'lamp__state', 'fill'), '#111827', 'the dropped role keeps the theme\'s colour');
    ok(/id="lamp__bulb"><circle cx="120" cy="100" r="36" fill="#facc15"/.test(fail.svg), 'the role that passed still paints');
    // A pastel on a role that paints only artwork (the stem's accent here also is the focus colour: use sky).
    const pastel = stillOf(svg, { theme: 'lamp', colors: { sky: '#e0f2fe' }, inputs: { shade: 'sky' } });
    eq([pastel.dropped, /id="lamp__bulb"><circle cx="120" cy="100" r="36" fill="#e0f2fe"/.test(pastel.svg)], [[], true], 'artwork is not held to a text ratio');
    const bad = stillOf(svg, { colors: { ink: 'red' } });
    eq([bad.roles, bad.warnings[0]?.code, attr(bad.svg, 'lamp__state', 'fill')], [null, 'W-HOST-COLOR-VALUE', '#111827'], 'a refused set leaves the author\'s colours');
    eq(stillOf(svg).roles, null, 'no colours: none used');
  },
  async 'the host theme comes first, then its colours; without a pick every theme is checked'() {
    const svg = themedLamp(await svgOf('k2f'));
    const night = stillOf(svg, { theme: 'night' });
    eq([attr(night.svg, 'lamp__state', 'fill'), /<rect width="400" height="300" fill="#111827"/.test(night.svg)], ['#f9fafb', true]);
    const nightSun = stillOf(svg, { theme: 'night', colors: { sun: '#fde047' } });
    ok(/fill="#fde047"/.test(nightSun.svg) && nightSun.warnings.length === 0, 'the host colour on the host theme');
    // ink #1f2937 passes on the lamp theme's light surface but fails on night's dark one: dropped without a pick.
    eq(stillOf(svg, { theme: 'lamp', colors: { ink: '#1f2937' } }).dropped, []);
    eq(stillOf(svg, { colors: { ink: '#1f2937' } }).warnings[0]?.theme, 'night');
  },
  // ---------- size and layout ----------
  async 'size chooses the layout as the player box does and is written as the picture\'s size'() {
    const loaded = loadExperience(await folderSource(ex('docs', 'guide', 'examples', 'ad')), schemas());
    ok(loaded.experience);
    const tall = drawStill(loaded.experience, { size: { width: 160, height: 600 } });
    const wide = drawStill(loaded.experience, { size: { width: 728, height: 90 } });
    eq([tall.layout, wide.layout], ['tall', 'wide']);
    ok(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"[^>]* width="160" height="600"/.test(tall.svg), tall.svg.slice(0, 160));
    ok(/>Ferry tickets, half price</.test(wide.svg), 'the content field\'s start text');
    ok(/>Ferry tickets/.test(drawStill(loaded.experience, { inputs: { headline: 'Ferry tickets' } }).svg) && !/half price/.test(drawStill(loaded.experience, { inputs: { headline: 'Ferry tickets' } }).svg), 'a content field\'s host value');
    eq(drawStill(loaded.experience).layout, 'wide', 'no size: the first layout');
  },
  async 'the still does not change the experience it draws, and a tampered file is refused'() {
    const loaded = loadExperience(await folderSource(ASSETS.k2f), schemas());
    const before = JSON.stringify(loaded.experience.doc);
    drawStill(loaded.experience, { inputs: { on: true } });
    eq(JSON.stringify(loaded.experience.doc), before);
    const svg = await svgOf('k2f');
    throwsCode(() => stillOf(svg.replace('Lamp on', 'Lamp ON')), 'E-PACKAGE-DIGEST');
    throwsCode(() => stillOf('<svg xmlns="http://www.w3.org/2000/svg"/>'), 'E-ASSET');
    eq(stillOf(svg, { schemas: schemas() }).svg, stillOf(svg).svg, 'with schemas, the full check, then the same picture');
    eq(stillOf(new TextEncoder().encode(svg)).svg, stillOf(svg).svg, 'bytes or text');
  },
  // ---------- describe() ----------
  async 'describe() returns exactly {name, version, viewBox, size, inputs, outputs, roles}, in that order'() {
    const lamp = describe(await svgOf('lamp'));
    eq(lamp, {
      name: 'lamp', version: null, viewBox: [0, 0, 400, 300], size: { width: 400, height: 300 },
      inputs: [{ name: 'lit', type: 'boolean', start: false, min: null, max: null }, { name: 'height', type: 'number', start: 1, min: 0.5, max: 1.5 }],
      outputs: ['switched'], roles: [],
    });
    eq(Object.keys(lamp), ['name', 'version', 'viewBox', 'size', 'inputs', 'outputs', 'roles']);
    if (hasCar) {
      const car = describe(await svgOf('car'));
      eq([car.name, car.inputs.map(i => [i.name, i.type, i.start, i.min, i.max]), car.outputs], ['car', [['length', 'number', 1, 1, 1.8], ['roofOpen', 'boolean', false, null, null], ['colour', 'string', 'cherry', null, null]], ['engineStarted', 'engineStopped']]);
      eq(car.roles.slice(0, 4), ['surface', 'ink', 'accent', 'accent-2']);
    }
    eq(describe(themedLamp(await svgOf('k2f'))).roles, ['surface', 'ink', 'accent', 'sun', 'sky', 'glow'], 'every theme\'s roles with extends, each once, in theme order');
    eq(assetEntry.describe, describe, 'the package\'s ./asset exports describe');
    eq(assetEntry.stillOf, stillOf, 'and stillOf');
  },
  'the still picture places a slider handle that moves by itself, with no page behind it'() {
    // A slider with no move binding of its own puts its handle at the starting value (control-move.mjs). The still
    // picture uses that itself, so a fresh process that never loads the page's code still draws it in place.
    const code = `
      const { folderSource, loadExperience } = await import(${JSON.stringify(pathToFileURL(ex('engine', 'v2', 'src', 'load.mjs')).href)});
      const { drawStill } = await import(${JSON.stringify(pathToFileURL(ex('engine', 'v2', 'src', 'still.mjs')).href)});
      const l = loadExperience(await folderSource(${JSON.stringify(ex('docs', 'guide', 'examples', 'charger'))}), null);
      const at = (speed) => /id="[^"]*handle"[^>]*transform="([^"]*)"/.exec(drawStill(l.experience, { inputs: { speed } }).svg)?.[1] ?? null;
      console.log(JSON.stringify([at(1), at(4)]));`;
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
    eq(r.status, 0, r.stderr);
    eq(JSON.parse(r.stdout), [null, 'translate(160 0)'], 'speed 1 is where it is drawn, 4 at the end of the track');
  },
  'describe(): version, minPlayer, triggers, outputs, viewBox and size by their rules'() {
    const doc = {
      id: 'x', about: { version: '1.2.0' },
      inputs: { go: { kind: 'trigger' }, note: { kind: 'content', type: 'string', initial: 'Hi' }, level: { kind: 'knob', type: 'number', minimum: 0, initial: 2 }, raw: { kind: 'knob' } },
      outputs: { done: { kind: 'event' }, saved: { kind: 'record' }, level: { kind: 'value' } },
      themes: { a: { colorRoles: { ink: '#000000', surface: '#ffffff' } }, b: { extends: 'a', colorRoles: { accent: '#ff0000', ink: '#111111' } }, c: { spacing: {} } },
    };
    const d = describeDoc('x', doc, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0,0 , 120 60" width="240px" height="120"/>', '2.0.1');
    eq(d, {
      name: 'x', version: '1.2.0', minPlayer: '2.0.1', viewBox: [0, 0, 120, 60], size: { width: 240, height: 120 },
      inputs: [{ name: 'note', type: 'string', start: 'Hi', min: null, max: null }, { name: 'level', type: 'number', start: 2, min: 0, max: null }, { name: 'raw', type: null, start: null, min: null, max: null }],
      outputs: ['done', 'saved'], roles: ['ink', 'surface', 'accent'],
    });
    eq(Object.keys(d), ['name', 'version', 'minPlayer', 'viewBox', 'size', 'inputs', 'outputs', 'roles']);
    eq(describeDoc('x', { about: { version: 2 } }, '<svg viewBox="0 0 10" width="50%" height="20"/>'), { name: 'x', version: null, viewBox: null, size: null, inputs: [], outputs: [], roles: [] }, 'not four numbers, a width in %:');
    eq(describeDoc('x', {}, '<svg viewBox="0 0 10 20" width="5em" height="20"/>').size, { width: 10, height: 20 }, 'a size not in px: the viewBox\'s');
    eq(colorRoleNames({}), []);
  },
  async 'describe() on a mount reads the start scene\'s drawing, as describe() reads the file'() {
    const svg = await svgOf(hasCar ? 'car' : 'k2f');
    const a = readAsset(svg);
    const loaded = loadExperience({ read: (r) => a.files[r] ?? null }, schemas());
    eq(describeDoc(loaded.experience.doc.id, loaded.experience.doc, startDrawing(loaded.experience)), describe(svg));
  },
  'the mounts give host.still() and host.describe() where they check host colours'() {
    const src = fs.readFileSync(ex('engine', 'v2', 'web', 'player-web.mjs'), 'utf8');
    ok(/checkColors\?\.attach\?\.\(\{ state, /.test(src), 'player-web.mjs hands its state to the colour check the mounts pass');
    const state = { host: {} };
    hostColors.attach({ state, exp: { doc: { id: 'x' } }, checked: () => ({}), paint() {}, relayout() {}, box: () => ({ width: 0, height: 0 }) });
    eq(['colors', 'still', 'describe'].map(k => typeof state.host[k]), ['function', 'function', 'function'], 'which adds colors(), still() and describe()');
    eq(typeof state.recolour, 'function', 'and the re-colouring in place');
  },
};
