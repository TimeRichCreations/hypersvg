// Host additions to the HyperSVG mounts (added after 2.0.0-next.2): a start input the asset does not declare is
// skipped with a warning; the element a mount is given takes the drawing's proportions when it has no height;
// loading: 'lazy' waits until the element comes near the screen; controls: 'pointer-only' takes the controls' tab
// stops away; host.bounds() gives the drawn art's box; check() checks a file without placing it. place() is shared by mount, mountAsync (both paths)
// and the element, so these tests run it with a stand-in mount; mountAsync runs with a stand-in full player, as in
// n2b-lean.test.mjs, and is given its schemas, so the page's shared set stays untouched for the other tests. The
// page-side play is in browser/host-additions-browser.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readAsset, makeAsset } from '../src/asset.mjs';
import { place, mountAsync, check } from '../web/asset-lean.mjs';
import * as full from '../web/asset-web.mjs';
import { pointerOnly } from '../web/controls-web.mjs';
import { mountChecked } from '../web/mount-checked.mjs';
import { addPlace, artBox } from '../web/place-web.mjs';
import { loadAsset } from '../src/load-asset.mjs';
import { bundleAsset } from '../tools/bundle-asset.mjs';
import { viewBoxSize, fitToViewBox, fitted } from '../web/aspect-web.mjs';
import { whenSeen, isLazy } from '../web/lazy-web.mjs';
import { VERSION } from '../src/version.mjs';
import { packAsset } from '../tools/pack.mjs';
import { repo, schemas, eq, ok } from './helpers.mjs';

const fixture = path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture');
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'hostadd-'));
let packed;
async function lamp() { packed ??= await packAsset(fixture, temp()); return fs.readFileSync(packed.svgPath, 'utf8'); }
const refusal = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
const code = (fn) => { try { fn(); return null; } catch (e) { return e.code; } };
const dec = new TextDecoder();

// A stand-in for the checked or lean mount: records the start values written into the copy it is handed.
function standIn(log = []) {
  return (element, pkg, options) => {
    const doc = JSON.parse(dec.decode(pkg['experience.json']));
    log.push({ element, options, initial: Object.fromEntries(Object.entries(doc.inputs).map(([n, d]) => [n, d.initial])) });
    const values = Object.fromEntries(Object.entries(doc.inputs).map(([n, d]) => [n, d.initial]));
    return { read: (n) => values[n], set: (n, v) => { values[n] = v; }, on: () => () => {} };
  };
}
// A lamp asset with a trigger added to its inputs (the stand-in mount does not check digests).
async function lampWithTrigger() {
  const a = readAsset(await lamp());
  const doc = JSON.parse(a.files['experience.json']);
  doc.inputs.reset = { kind: 'trigger' };
  return { ...a, files: { ...a.files, 'experience.json': JSON.stringify(doc) } };
}
// A stand-in for the full one-file player, as n2b-lean.test.mjs writes one.
function fullPlayerFile() {
  const dir = temp();
  const file = path.join(dir, 'hypersvg-asset.js');
  fs.writeFileSync(file, `
const log = (globalThis.__hostAddFull ??= { mounts: [] });
export const VERSION = ${JSON.stringify(VERSION)};
export function sharedSchemas() { throw new Error('the tests give their schemas'); }
export const checkedParts = {
  mountChecked(element, pkg, options) {
    log.mounts.push({ element, options, aspect: element.style.aspectRatio });
    if (options.onError && globalThis.__hostAddFail) throw Object.assign(new Error('refused'), { code: 'E-TEST' });
    return { read: () => undefined, set() {}, on() { return () => {}; } };
  },
  loadAsset() { return null; },
};
`);
  return pathToFileURL(file).href;
}
const fullLog = () => (globalThis.__hostAddFull ??= { mounts: [] });
// A fake IntersectionObserver: each instance is kept, so a test can say when its element comes into view.
function fakeObserver() {
  const made = [];
  class IO {
    constructor(fn, opts) { this.fn = fn; this.opts = opts; this.seen = []; this.off = false; made.push(this); }
    observe(el) { this.seen.push(el); }
    disconnect() { this.off = true; }
    show(yes = true) { this.fn(this.seen.map(target => ({ target, isIntersecting: yes }))); }
  }
  return { IO, made };
}
async function withObserver(IO, fn) {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'IntersectionObserver');
  if (IO) globalThis.IntersectionObserver = IO; else delete globalThis.IntersectionObserver;
  try { return await fn(); } finally { if (had) Object.defineProperty(globalThis, 'IntersectionObserver', had); else delete globalThis.IntersectionObserver; }
}
const box = (clientHeight = 0) => ({ clientHeight, style: { aspectRatio: '' } });
// The lamp with one member edited and sealed again (a file that passes the digests and fails a later check).
function resealed(svg, rel, edit) {
  const a = readAsset(svg);
  const files = { ...a.files, [rel]: edit(a.files[rel]) };
  const drawing = files[a.drawing].replace(/\r?\n<metadata>[^<]*<\/metadata>/, '');
  return makeAsset({ id: a.id, drawing: a.drawing, files: { ...files, [a.drawing]: drawing } });
}
// A stand-in full player that has the checks alone (checkPackage), or none; it records each check.
function fullWithCheck(withCheck = true) {
  const dir = temp();
  const file = path.join(dir, 'hypersvg-asset.js');
  fs.writeFileSync(file, `
const log = (globalThis.__hostAddCheck ??= []);
export const VERSION = ${JSON.stringify(VERSION)};
export function sharedSchemas() { throw new Error('the tests give their schemas'); }
export const checkedParts = {
  mountChecked() { throw new Error('check() mounts nothing'); },
  loadAsset() { return { experience: {}, diags: [{ code: 'W-TEST', file: 'experience.json', message: 'a warning' }] }; },
  ${withCheck ? `checkPackage(pkg, schemas, load) { log.push(Object.keys(pkg).sort()); return { warnings: load().diags }; },` : ''}
};
`);
  return pathToFileURL(file).href;
}
// A fake <svg> of a drawing: one shape with its box (getBBox) and its user units to the screen (getScreenCTM) in it, or
// the shapes given (kids); its area; computed styles from each element's css.
const shape = (tag, { box = { x: 10, y: 20, width: 100, height: 50 }, ctm = { a: 2, b: 0, c: 0, d: 2, e: 5, f: 7 }, css = {}, attrs = {}, kids = [], throws = false } = {}) => ({
  localName: tag, children: kids, css, hasAttribute: (k) => Object.hasOwn(attrs, k),
  getBBox() { if (throws) throw new Error('not rendered'); return box; }, getScreenCTM() { return ctm; },
});
const STYLE = { display: 'inline', opacity: '1', visibility: 'visible', fill: 'rgb(0, 0, 0)', fillOpacity: '1', stroke: 'none', strokeOpacity: '1', strokeWidth: '1px' };
function fakeSvg({ bbox, ctm, area = { left: 0, top: 0, right: 1000, bottom: 1000 }, connected = true, scroll = [3, 4], throws = false, kids = null } = {}) {
  return {
    ...shape('svg', { kids: kids ?? [shape('rect', { box: bbox, ctm, throws })] }),
    isConnected: connected,
    getBoundingClientRect() { return area; },
    ownerDocument: { defaultView: { scrollX: scroll[0], scrollY: scroll[1], getComputedStyle: (e) => ({ ...STYLE, ...e.css }) } },
  };
}
const fakeState = (svg, closed = false) => ({ drawing: { root: { dom: svg } }, host: { scene() { if (closed) throw Object.assign(new Error('closed'), { code: 'E-HOST-CLOSED' }); return 'lamp'; } } });
const findings = (r) => ({ code: r.code, message: r.message, diagnostics: r.diagnostics });
const settled = (p) => Promise.race([p.then(() => true, () => true), new Promise(r => setTimeout(() => r(false), 30))]);

export const tests = {
  // ---------- lenient start inputs ----------
  async 'a start input the asset does not declare is skipped with W-HOST-INPUT-UNKNOWN; the rest are written'() {
    const a = readAsset(await lamp());
    const log = []; const heard = [];
    const host = place(box(100), a, { outfit: 'party', bright: 0.8 }, { onError: (w) => heard.push(w) }, standIn(log));
    eq(heard.map(w => [w.code, w.name, w.source]), [['W-HOST-INPUT-UNKNOWN', 'outfit', 'host']]);
    ok(/outfit is not an input of the asset \(on, bright, shade\)/.test(heard[0].message), heard[0].message);
    eq(log[0].initial, { on: false, bright: 0.8, shade: 'sun' }, 'bright is the host\'s; outfit is nowhere');
    eq(host.inputs().map(i => i.name), ['on', 'bright', 'shade']);
  },
  async 'without onError the warning goes to the console, and the mount plays'() {
    const a = readAsset(await lamp());
    const said = []; const warn = console.warn; console.warn = (m) => said.push(String(m));
    try { place(box(100), a, { nope: 1, other: 'x' }, {}, standIn()); } finally { console.warn = warn; }
    eq(said.length, 2);
    ok(said.every(m => m.startsWith('hsvg: W-HOST-INPUT-UNKNOWN')), said.join('\n'));
  },
  async 'a declared input with a bad value, and a trigger given as a start input, still refuse the mount'() {
    const a = readAsset(await lamp());
    const log = [];
    eq(code(() => place(box(100), a, { bright: 2, nope: 1 }, { onError: () => {} }, standIn(log))), 'E-RANGE');
    eq(code(() => place(box(100), a, { shade: 'moon' }, {}, standIn(log))), 'E-RANGE');
    eq(code(() => place(box(100), a, { on: 'yes' }, {}, standIn(log))), 'E-TYPE');
    const withTrigger = await lampWithTrigger();
    eq(code(() => place(box(100), withTrigger, { reset: true }, {}, standIn(log))), 'E-REF-UNKNOWN');
    eq(log.length, 0, 'nothing was mounted');
  },
  'the warning code is registered: a warning of 10.6 and 10.14, found while playing'() {
    const reg = JSON.parse(fs.readFileSync(path.join(repo, 'spec', '2.0', 'errors.json'), 'utf8'));
    const row = reg.codes.find(c => c.code === 'W-HOST-INPUT-UNKNOWN');
    ok(row, 'in errors.json');
    eq([row.severity, row.where, row.proof], ['warning', ['10.6', '10.14'], ['playing']]);
  },

  // ---------- the drawing's proportions ----------
  'viewBoxSize reads the width and height of the viewBox, or null'() {
    eq(viewBoxSize('<svg viewBox="0 0 400 300">'), [400, 300]);
    eq(viewBoxSize("<svg viewBox='-10,-5, 20.5,10'>"), [20.5, 10]);
    eq(viewBoxSize('<svg viewBox = " 0 0 1e2 50 ">'), [100, 50]);
    eq(viewBoxSize('<svg width="10" height="10">'), null);
    eq(viewBoxSize('<svg viewBox="0 0 0 10">'), null);
    eq(viewBoxSize(null), null);
  },
  async 'one box at every mount: an inline element becomes a block; the page\'s own aspect-ratio stays; a box sized by its proportions gets min-height 0; a refusal takes it all back; the element uses the same rule'() {
    const a = readAsset(await lamp());
    const [w, h] = viewBoxSize(a.files[a.drawing]);
    const had = globalThis.getComputedStyle;
    globalThis.getComputedStyle = (el) => ({ display: el.style.display || el.shown, aspectRatio: el.style.aspectRatio || 'auto', minHeight: el.style.minHeight || el.minHeight || '0px' });
    try {
      const inline = { clientHeight: 0, shown: 'inline', style: { aspectRatio: '', display: '', minHeight: '' } };
      const undo = fitToViewBox(inline, a);
      eq([inline.style.display, inline.style.aspectRatio, inline.style.minHeight], ['block', `${w} / ${h}`, '0'], 'min-height 0: the line under the art does not make the box taller');
      undo();
      eq([inline.style.display, inline.style.aspectRatio, inline.style.minHeight], ['', '', ''], 'taken back');
      const tall = { clientHeight: 0, shown: 'block', minHeight: '50px', style: { aspectRatio: '', display: '', minHeight: '' } };
      fitToViewBox(tall, a);
      eq([tall.style.aspectRatio, tall.style.minHeight], [`${w} / ${h}`, ''], 'the page\'s own min-height stays');
      const high = { clientHeight: 120, shown: 'block', style: { aspectRatio: '', display: '', minHeight: '' } };
      eq(fitToViewBox(high, a), null, 'a box with a height of its own is left as it is');
      const sized = { clientHeight: 0, shown: 'inline', style: { aspectRatio: '3 / 1', display: '' } };
      ok(fitToViewBox(sized, a));
      eq([sized.style.display, sized.style.aspectRatio], ['block', '3 / 1'], 'a block, with the page\'s own proportions');
      const div = { clientHeight: 0, shown: 'block', style: { aspectRatio: '', display: '' } };
      fitToViewBox(div, a);
      eq([div.style.display, div.style.aspectRatio], ['', `${w} / ${h}`]);
    } finally { if (had) globalThis.getComputedStyle = had; else delete globalThis.getComputedStyle; }
    // The element's own code: the same function, taken back with its fallback when the file is refused.
    const src = fs.readFileSync(path.join(repo, 'engine', 'v2', 'web', 'asset-lean.mjs'), 'utf8');
    ok(/const undo = fitToViewBox\(this, asset\);/.test(src) && /this\.replaceChildren\(\.\.\.fallback\); undo\?\.\(\);/.test(src), 'the element uses fitToViewBox');
    ok(!/this\.style\.aspectRatio =/.test(src), 'and sets no aspect-ratio of its own');
  },
  async 'fitToViewBox sets the aspect-ratio only on an element with no height and none set; fitted takes it back on a refusal'() {
    const a = readAsset(await lamp());
    const [w, h] = viewBoxSize(a.files[a.drawing]);
    const empty = box(0);
    ok(fitToViewBox(empty, a), 'changed');
    eq(empty.style.aspectRatio, `${w} / ${h}`);
    const tall = box(240);
    eq(fitToViewBox(tall, a), null); eq(tall.style.aspectRatio, '', 'a box with a height keeps it');
    const set = box(0); set.style.aspectRatio = '2 / 1';
    eq(fitToViewBox(set, a), null); eq(set.style.aspectRatio, '2 / 1', 'the page\'s own aspect-ratio stays');
    const refused = box(0);
    eq(code(() => fitted(refused, a, () => { ok(refused.style.aspectRatio, 'set before the mount'); throw Object.assign(new Error('no'), { code: 'E-TEST' }); })), 'E-TEST');
    eq(refused.style.aspectRatio, '', 'taken back');
  },
  async 'mountAsync gives an element with no height the drawing\'s proportions before it mounts'() {
    const svg = await lamp();
    const a = readAsset(svg);
    const [w, h] = viewBoxSize(a.files[a.drawing]);
    const full = fullPlayerFile();
    const el = box(0);
    await mountAsync(el, svg, {}, { fullPlayer: full, schemas: schemas() });
    const m = fullLog().mounts.at(-1);
    eq([m.element === el, m.aspect], [true, `${w} / ${h}`], 'set before the player measured it');
    const sized = box(300);
    await mountAsync(sized, svg, {}, { fullPlayer: full, schemas: schemas() });
    eq(sized.style.aspectRatio, '', 'a box with a height keeps it');
    globalThis.__hostAddFail = true;
    const refused = box(0);
    try { eq((await refusal(() => mountAsync(refused, svg, {}, { fullPlayer: full, schemas: schemas(), onError: () => {} })))?.code, 'E-TEST'); } finally { delete globalThis.__hostAddFail; }
    eq(refused.style.aspectRatio, '', 'a refused mount takes it back');
  },

  // ---------- loading on view ----------
  'isLazy: lazy or eager, else E-TYPE'() {
    eq([isLazy('lazy'), isLazy('eager'), isLazy(null), isLazy(undefined)], [true, false, false, false]);
    eq(code(() => isLazy('soon')), 'E-TYPE');
    eq(code(() => isLazy(true)), 'E-TYPE');
  },
  async 'whenSeen waits for the element to come into view, once; without IntersectionObserver it goes at once'() {
    const { IO, made } = fakeObserver();
    await withObserver(IO, async () => {
      let went = 0;
      const el = {};
      whenSeen(el, () => went++);
      eq([made.length, made[0].seen[0] === el, made[0].opts.rootMargin], [1, true, '200px']);
      made[0].show(false); eq(went, 0, 'not in view yet');
      made[0].show(true); eq([went, made[0].off], [1, true]);
      made[0].show(true); eq(went, 1, 'once');
      const stop = whenSeen({}, () => went++);
      stop(); made[1].show(true);
      eq([went, made[1].off], [1, true], 'stopped: never called');
    });
    await withObserver(null, async () => { let went = 0; whenSeen({}, () => went++); eq(went, 1); });
  },
  async 'mountAsync with loading: lazy mounts only when the element comes into view; a bad value is E-TYPE'() {
    const svg = await lamp();
    const full = fullPlayerFile();
    const { IO, made } = fakeObserver();
    await withObserver(IO, async () => {
      const before = fullLog().mounts.length;
      const el = box(100);
      const p = mountAsync(el, svg, {}, { fullPlayer: full, schemas: schemas(), loading: 'lazy' });
      eq(await settled(p), false, 'waits');
      eq(fullLog().mounts.length, before, 'nothing mounted yet');
      made.at(-1).show(true);
      const host = await p;
      ok(host && typeof host.inputs === 'function', 'the host API');
      eq(fullLog().mounts.length, before + 1);
      ok(!('loading' in fullLog().mounts.at(-1).options), 'loading is the mount\'s own, not passed on');
      await mountAsync(box(100), svg, {}, { fullPlayer: full, schemas: schemas(), loading: 'eager' });
      eq(fullLog().mounts.length, before + 2, 'eager mounts at once');
    });
    eq((await refusal(() => mountAsync(box(100), svg, {}, { loading: 'later' })))?.code, 'E-TYPE');
  },
  // ---------- pointer-only controls ----------
  'pointerOnly: pointer-only or all, else E-TYPE'() {
    eq([pointerOnly('pointer-only'), pointerOnly('all'), pointerOnly(null), pointerOnly(undefined)], [true, false, false, false]);
    eq(code(() => pointerOnly('none')), 'E-TYPE');
    eq(code(() => pointerOnly(true)), 'E-TYPE');
  },
  async 'place() passes controls on to the mount; a bad value refuses before anything is mounted'() {
    const a = readAsset(await lamp());
    const log = [];
    place(box(100), a, {}, { controls: 'pointer-only' }, standIn(log));
    eq(log[0].options.controls, 'pointer-only');
    place(box(100), a, {}, {}, standIn(log));
    eq(log[1].options.controls, null, 'all by default');
    eq(code(() => place(box(100), a, {}, { controls: 'keys' }, standIn(log))), 'E-TYPE');
    eq(log.length, 2, 'nothing mounted');
  },
  async 'mount of a package checks controls first; the asset mounts take it (mount, mountAsync)'() {
    eq(code(() => mountChecked({}, {}, { schemas: schemas(), controls: 'tab' }, loadAsset)), 'E-TYPE');
    eq(code(() => mountChecked({}, {}, { schemas: schemas(), controls: 'pointer-only' }, loadAsset)), 'E-PACKAGE-DESCRIPTOR', 'a good value goes on to the package checks');
    const svg = await lamp();
    eq(code(() => full.mount(box(100), svg, {}, { schemas: schemas(), controls: 'tab' })), 'E-TYPE');
    eq((await refusal(() => mountAsync(box(100), svg, {}, { schemas: schemas(), controls: 'tab' })))?.code, 'E-TYPE');
    const { integrity } = await check(svg, { schemas: schemas() });
    eq((await refusal(() => mountAsync(box(100), svg, {}, { integrity, controls: 'tab' })))?.code, 'E-TYPE', 'the lean path too');
  },
  'the player gives the input layer pointerOnly; the input layer writes no tabindex then; the element reads controls'() {
    const read = (f) => fs.readFileSync(path.join(repo, 'engine', 'v2', 'web', f), 'utf8');
    ok(/attachInput\(player, state, container, window, drag\.part, pointerOnly\)/.test(read('player-web.mjs')), 'player-web.mjs');
    ok(/pointerOnly: pointerOnly\(controls\)/.test(read('asset-lean.mjs')) && /pointerOnly: pointer,/.test(read('mount-checked.mjs')), 'the mounts hand it over checked');
    ok(/if \(pointerOnly && k === 'tabindex'\) v = null;/.test(read('input-web.mjs')), 'input-web.mjs: every tab stop goes through set');
    ok(/const OPTS = \[[^\]]*'controls'/.test(read('asset-lean.mjs')) && /controls: opt\('controls'\)/.test(read('asset-lean.mjs')), 'the element');
  },

  // ---------- host.bounds() ----------
  'bounds(): the shapes\' box through the screen matrix, in page pixels (scrolling included)'() {
    const host = addPlace(fakeState(fakeSvg()));
    eq(host.bounds(), { x: 2 * 10 + 5 + 3, y: 2 * 20 + 7 + 4, width: 200, height: 100 });
    // a turned drawing: the box of the four corners
    eq(artBox(fakeState(fakeSvg()).host, fakeState(fakeSvg({ ctm: { a: 0, b: 1, c: -1, d: 0, e: 500, f: 0 }, scroll: [0, 0] }))), { x: 500 - 70, y: 10, width: 50, height: 100 });
  },
  'bounds() is cut to the drawing area; null when nothing is drawn, and after destroy or a stop'() {
    eq(addPlace(fakeState(fakeSvg({ area: { left: 50, top: 0, right: 120, bottom: 60 }, scroll: [0, 0] }))).bounds(), { x: 50, y: 47, width: 70, height: 13 });
    eq(addPlace(fakeState(fakeSvg({ area: { left: 900, top: 900, right: 1000, bottom: 1000 } }))).bounds(), null, 'all of it outside the area');
    eq(addPlace(fakeState(fakeSvg({ bbox: { x: 0, y: 0, width: 0, height: 0 } }))).bounds(), null, 'nothing displayed');
    eq(addPlace(fakeState(fakeSvg({ connected: false }))).bounds(), null, 'not in the page');
    eq(addPlace(fakeState(fakeSvg({ throws: true }))).bounds(), null, 'not rendered');
    eq(addPlace(fakeState(null)).bounds(), null, 'no drawing');
    eq(addPlace(fakeState(fakeSvg(), true)).bounds(), null, 'after destroy or a stop: null, not a throw');
  },

  'bounds(): only the art that paints: no slider band or dial disc, no focus ring copy, nothing hidden; a background counts'() {
    const at = (x, y, width, height) => ({ x, y, width, height });
    const one = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const s = (tag, box, more = {}) => shape(tag, { box, ctm: one, ...more });
    const art = s('path', at(100, 100, 50, 50));
    const bounds = (...kids) => addPlace(fakeState(fakeSvg({ scroll: [0, 0], kids: [art, ...kids] }))).bounds();
    eq(bounds(), at(100, 100, 50, 50), 'the art');
    eq(bounds(s('circle', at(0, 0, 400, 400), { attrs: { 'data-hsvg-band': '' }, css: { fill: 'none' } })), at(100, 100, 50, 50), 'a dial\'s disc (the engine\'s hit area)');
    eq(bounds(s('rect', at(0, 90, 400, 10), { attrs: { 'data-hsvg-band': '' } })), at(100, 100, 50, 50), 'a slider\'s band');
    eq(bounds(shape('g', { attrs: { 'data-hsvg-ring-copy': '' }, kids: [s('use', at(0, 0, 900, 900))] })), at(100, 100, 50, 50), 'the focus ring\'s copy');
    eq(bounds(shape('g', { css: { display: 'none' }, kids: [s('rect', at(0, 0, 900, 900))] })), at(100, 100, 50, 50), 'a part not displayed');
    eq(bounds(shape('g', { css: { opacity: '0' }, kids: [s('rect', at(0, 0, 900, 900))] })), at(100, 100, 50, 50), 'a part fully transparent');
    eq(bounds(s('rect', at(0, 0, 900, 900), { css: { visibility: 'hidden' } })), at(100, 100, 50, 50), 'a hidden shape');
    eq(bounds(s('rect', at(0, 0, 900, 900), { css: { fill: 'none' } })), at(100, 100, 50, 50), 'a shape that paints nothing (an author\'s hit area)');
    eq(bounds(s('rect', at(0, 0, 900, 900), { css: { fillOpacity: '0' } })), at(100, 100, 50, 50));
    eq(bounds(s('rect', at(0, 0, 900, 900), { css: { fill: 'none', stroke: 'red', strokeWidth: '0px' } })), at(100, 100, 50, 50));
    eq(bounds(s('title', at(0, 0, 900, 900)), shape('defs', { kids: [s('rect', at(0, 0, 900, 900))] })), at(100, 100, 50, 50), 'defs and title');
    eq(bounds(s('rect', at(0, 0, 400, 300))), at(0, 0, 400, 300), 'a background the art draws counts: it paints');
    eq(bounds(shape('g', { kids: [s('rect', at(200, 0, 10, 10), { css: { fill: 'none', stroke: 'red' } })] })), at(100, 0, 110, 150), 'a stroke paints; inside a group');
    eq(addPlace(fakeState(fakeSvg({ kids: [s('rect', at(0, 0, 9, 9), { css: { visibility: 'hidden' } })] }))).bounds(), null, 'nothing paints');
  },
  // ---------- check() ----------
  async 'check(): a good file is ok, with the integrity value pack --asset gives; text, bytes and an ArrayBuffer agree'() {
    const dir = temp();
    const p = await packAsset(fixture, dir);
    const svg = fs.readFileSync(p.svgPath, 'utf8');
    const r = await check(svg, { schemas: schemas() });
    eq(r, { ok: true, code: null, message: '', diagnostics: [], warnings: [], id: 'lamp', integrity: p.integrity });
    const bytes = new Uint8Array(fs.readFileSync(p.svgPath));
    eq(await check(bytes, { schemas: schemas() }), r);
    eq(await check(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), { schemas: schemas() }), r);
    ok(full.check === check, 'the full entry exports the same check');
  },
  async 'check(): a refused file gives what a refused mount throws, and no integrity'() {
    const svg = await lamp();
    const cases = {
      changed: svg.replace('Brightness\\"', 'Dimmer\\"'),
      unsafe: resealed(svg, readAsset(svg).drawing, (t) => t.replace('</svg>', '<script>window.hacked = 1</script></svg>')),
      'unknown key': resealed(svg, 'scenes/lamp/scene.json', (t) => t.replace('"kind": "scene",', '"kind": "scene", "script": "x",')),
      'a need it cannot name': resealed(svg, 'experience.json', (t) => t.replace('{', '{"needs": ["teleport"],')),
    };
    const codes = {};
    for (const [name, file] of Object.entries(cases)) {
      const r = await check(file, { schemas: schemas() });
      const thrown = await refusal(() => mountAsync(box(100), file, {}, { schemas: schemas() }));
      ok(thrown?.code, `${name}: the mount refuses`);
      eq([r.ok, r.integrity, r.warnings], [false, null, []], name);
      eq(findings(r), { code: thrown.code, message: thrown.message, diagnostics: thrown.diagnostics ?? [{ code: thrown.code, message: thrown.message }] }, `${name}: the same findings`);
      codes[name] = r.code;
    }
    eq(codes, { changed: 'E-PACKAGE-DIGEST', unsafe: 'E-SVG-UNSAFE', 'unknown key': 'E-KEY-UNKNOWN', 'a need it cannot name': 'E-ASSET' });
    eq(findings(await check(42)), { code: 'E-ASSET', message: 'a HyperSVG is text or its bytes', diagnostics: [{ code: 'E-ASSET', message: 'a HyperSVG is text or its bytes' }] });
    eq((await check('<svg/>', { schemas: schemas() })).code, 'E-ASSET', 'not a HyperSVG');
  },
  async 'check() always resolves: without schemas, a schema that does not load or a full player that does not: E-HOST-ERROR, not E-ASSET'() {
    const svg = await lamp();
    const r0 = await check(svg, { schemas: { kinds: null } });
    eq([r0.ok, r0.code, r0.id, r0.integrity], [false, 'E-HOST-ERROR', 'lamp', null], 'no schemas: the page\'s to fix');
    ok(/needs options.schemas/.test(r0.message), r0.message);
    const had = globalThis.fetch;
    globalThis.fetch = async () => ({ ok: false, status: 404 });
    try {
      const r1 = await check(new TextEncoder().encode(svg)); // no schemas given: the page's shared set, which 404s
      eq([r1.ok, r1.code], [false, 'E-HOST-ERROR'], r1.message);
      ok(/cannot load the schema/.test(r1.message), r1.message);
      eq((await check('<svg/>')).code, 'E-ASSET', 'a bad file is still the file\'s fault, before any setup');
    } finally { globalThis.fetch = had; }
    const r2 = await check(svg, { schemas: schemas(), fullPlayer: 'file:///no/such/hypersvg-asset.js' });
    eq([r2.ok, r2.code], [false, 'E-HOST-ERROR'], r2.message);
    ok(/cannot load the full player/.test(r2.message), r2.message);
    const before = fullLog().mounts.length;
    const r = await check(svg, { schemas: schemas() });
    ok(r.ok);
    eq(fullLog().mounts.length, before, 'it mounts and places nothing');
  },
  async 'check() with a full player uses its checks (warnings come back); a full player without them is E-HOST-ERROR'() {
    const svg = await lamp();
    const r = await check(svg, { schemas: schemas(), fullPlayer: fullWithCheck() });
    eq([r.ok, r.warnings.map(w => w.code)], [true, ['W-TEST']]);
    eq(globalThis.__hostAddCheck.at(-1), ['experience.json', 'package.json', 'scenes/lamp/lamp.svg', 'scenes/lamp/scene.json']);
    const old = await check(svg, { schemas: schemas(), fullPlayer: fullWithCheck(false) });
    eq([old.ok, old.code], [false, 'E-HOST-ERROR']);
    ok(/has no check/.test(old.message), old.message);
  },
  async 'describe() of a HyperSVG mount names the record\'s minPlayer after version, as describe(asset) does'() {
    const a = readAsset(await lamp());
    const shape = { name: a.id, version: null, viewBox: [0, 0, 1, 1], size: null, inputs: [], outputs: [], roles: [] };
    const withDescribe = (element, pkg, options) => Object.assign(standIn()(element, pkg, options), { describe: () => structuredClone(shape) });
    eq(Object.keys(place(box(100), { ...a, minPlayer: '2.0.0' }, {}, {}, withDescribe).describe()), ['name', 'version', 'minPlayer', 'viewBox', 'size', 'inputs', 'outputs', 'roles']);
    eq(place(box(100), { ...a, minPlayer: '2.0.0' }, {}, {}, withDescribe).describe().minPlayer, '2.0.0');
    eq(place(box(100), a, {}, {}, withDescribe).describe(), shape, 'no minPlayer: the mount\'s own describe()');
    eq(place(box(100), a, {}, {}, standIn()).describe, undefined, 'no describe() where the mount gives none');
    // The mount's copy holds the start values it was given as initials; describe() names the file's own.
    const given = (element, pkg, options) => Object.assign(standIn()(element, pkg, options), {
      describe: () => ({ ...structuredClone(shape), inputs: Object.entries(JSON.parse(pkg.files?.['experience.json'] ?? new TextDecoder().decode(pkg['experience.json'])).inputs).map(([name, d]) => ({ name, type: d.type, start: d.initial, min: null, max: null })) }),
    });
    const starts = (d) => Object.fromEntries(d.inputs.map(i => [i.name, i.start]));
    const own = JSON.parse(a.files['experience.json']).inputs;
    eq(starts(place(box(100), a, { on: !own.on.initial }, {}, given).describe()), Object.fromEntries(Object.entries(own).map(([n, d]) => [n, d.initial])), 'the file\'s initials, not the mount\'s');
  },
  'the one-file players export check (full and lean)'() {
    for (const kind of ['full', 'lean']) {
      const { text } = bundleAsset(kind);
      ok(/^export const \{[^}]*\bcheck\b[^}]*\} = __hsvg;$/m.test(text), `${kind}: check is exported`);
    }
    ok(/checkPackage: checked\.checkPackage/.test(fs.readFileSync(path.join(repo, 'engine', 'v2', 'web', 'asset-bundle-entry.mjs'), 'utf8')), 'the full one\'s checkedParts has the checks for the lean one');
  },
};
