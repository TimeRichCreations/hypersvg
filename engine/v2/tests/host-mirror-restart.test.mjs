// Two host additions (added after 2.0.0-next.2): the host mirror (facing 'left': the art mirrored, its text readable;
// web/facing-web.mjs, the drawing's host face) and restart(inputs) (a new run with new start inputs, as a new mount
// with them; src/host.mjs, src/story.mjs). The page side (the pointer and keys under the mirror, a live facing change,
// the element's facing attribute, restart on a placed asset) is in browser/host-mirror-browser.mjs. A diary recorded
// across a restart is replayed by the replay add-on's own tests (replay/tests/restart.test.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { Player } from '../src/story.mjs';
import { Drawing } from '../src/drawing.mjs';
import { loadExperience } from '../src/load.mjs';
import { logic, fingerprint } from '../src/logic.mjs';
import { readAsset } from '../src/asset.mjs';
import { place } from '../web/asset-lean.mjs';
import { mountChecked } from '../web/mount-checked.mjs';
import { facingSide, addFacing, face as faceHook, faceFor, mirrorOf } from '../web/facing-web.mjs';
import { bundle } from '../tools/pack.mjs';
import { packAsset } from '../tools/pack.mjs';
import { eq, ok, mapSource, schemas, repo } from './helpers.mjs';
import os from 'node:os';

const folder = (dir) => {
  const out = {};
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else out[path.relative(dir, p).split(path.sep).join('/')] = fs.readFileSync(p, 'utf8'); } };
  walk(dir);
  return out;
};
const code = (fn) => { try { fn(); return null; } catch (e) { return e.code; } };

// ---------- the host mirror ----------
// The motion examples' face scene (a bee, a part that faces left at times, with a name tag inside it), where it is here:
// an export that leaves the examples out (the lean base) has none, and the three tests that draw it pass without it.
const FACE = path.join(repo, 'examples', '2.0-motion', 'face');
function face(opts = {}) {
  const f = folder(FACE);
  const loaded = loadExperience(mapSource(f), schemas());
  ok(loaded.experience, loaded.diags.map(d => `${d.code} ${d.message}`).join('; '));
  const p = new Player(loaded.experience);
  ok(p.start().ok);
  const { facing, ...rest } = opts;
  const d = new Drawing(p, { ...rest, face: faceFor(facing) });
  d.mountScene(p.scene);
  d.paint();
  return { p, d, n: (id) => d.frames[p.scene].byLocal.get(id) };
}

// ---------- restart ----------
// The guide's harbour (a shell, timers, a saved value) with start inputs written as their initials, as a mount writes
// them; played by the logic-only player.
function harbour(starts = {}, opts = {}) {
  const f = folder(path.join(repo, 'docs', 'guide', 'examples', 'harbour'));
  const doc = JSON.parse(f['experience.json']);
  for (const [k, v] of Object.entries(starts)) doc.inputs[k].initial = v;
  f['experience.json'] = JSON.stringify(doc);
  const loaded = loadExperience(mapSource(f), schemas());
  ok(loaded.experience, loaded.diags.map(d => `${d.code} ${d.message}`).join('; '));
  return logic(loaded.experience, { epochMs: 0, ...opts });
}
let packed;
async function lamp() { packed ??= await packAsset(path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture'), fs.mkdtempSync(path.join(os.tmpdir(), 'hostmr-'))); return fs.readFileSync(packed.svgPath, 'utf8'); }
const dec = new TextDecoder();
// A stand-in mount whose host records each restart it is asked for.
function standIn(log) {
  return (element, pkg, options) => {
    const doc = JSON.parse(dec.decode(pkg['experience.json']));
    log.options = options;
    const values = Object.fromEntries(Object.entries(doc.inputs).map(([n, d]) => [n, d.initial]));
    return { read: (n) => values[n], set: (n, v) => { values[n] = v; }, on: () => () => {}, restart: (...a) => { log.restarts.push(a); return { ok: true }; } };
  };
}

export const tests = {
  // ---------- 17: the host mirror ----------
  'facing left: the drawing sits in one group mirrored about the viewBox middle; its title stays outside'() {
    if (!fs.existsSync(FACE)) return;
    const { d } = face({ facing: 'left' });
    const root = d.root;
    const g = root.children.find(c => c.name === 'g' && c.attrs['data-player-facing'] === 'left');
    ok(g, 'the mirror group');
    eq(g.attrs.transform, 'translate(640 0) scale(-1 1)', 'viewBox 0 0 640 360: about x 320');
    eq(root.children.filter(c => c.name).map(c => c.name), ['title', 'g'], 'only the title stays on the root');
    ok(g.children.every(c => c.parent === g), 'each moved child knows its new parent');
    ok(d.serialize().includes('<g data-player-facing="left" transform="translate(640 0) scale(-1 1)">'), d.serialize().slice(0, 300));
  },
  'facing left: text reads the right way (turned back about its x); in a part that faces left too, it is as drawn'() {
    if (!fs.existsSync(FACE)) return;
    const { p, d, n } = face({ facing: 'left' });
    eq([n('tag').attrs.transform, n('tag').attrs['text-anchor']], ['translate(200 0) scale(-1 1)', 'end'], 'turned back at rest');
    p.advance(2000); d.paint(); // the bee turns: two mirrors
    ok(n('bee').attrs.transform.includes('scale(-1 1)'));
    eq([n('tag').attrs.transform, n('tag').attrs['text-anchor']], [undefined, undefined], 'two mirrors cancel');
    p.advance(2000); d.paint();
    eq([n('tag').attrs.transform, n('tag').attrs['text-anchor']], ['translate(200 0) scale(-1 1)', 'end'], 'turned back again');
  },
  'facing right, or none, draws exactly as before'() {
    if (!fs.existsSync(FACE)) return;
    const plain = face().d.serialize();
    eq(face({ facing: 'right' }).d.serialize(), plain);
    ok(!plain.includes('data-player-facing'));
  },
  'facing: left or right; anything else is E-TYPE, at every mount before anything plays'() {
    eq([facingSide(undefined), facingSide(null), facingSide('right'), facingSide('left')], ['right', 'right', 'right', 'left']);
    for (const bad of ['Left', 'flip', true, -1]) eq(code(() => facingSide(bad)), 'E-TYPE', String(bad));
    eq(code(() => mountChecked({}, {}, { schemas: schemas(), facing: 'up' }, () => null)), 'E-TYPE', 'mount of a package');
  },
  async 'place() checks facing and hands it to the mount'() {
    const a = readAsset(await lamp());
    const log = { restarts: [] };
    eq(code(() => place({}, a, {}, { facing: 'west' }, standIn(log))), 'E-TYPE');
    eq(log.options, undefined, 'nothing mounted');
    place({}, a, {}, { facing: 'left' }, standIn(log));
    eq(log.options.facing, 'left');
  },
  'host.facing(side): reads without a side; a new side draws again once; E-TYPE; E-HOST-CLOSED after a stop'() {
    let redraws = 0; let closed = false;
    const state = { face: null, redraw: () => redraws++ };
    const host = addFacing({ scene() { if (closed) throw Object.assign(new Error('closed'), { code: 'E-HOST-CLOSED' }); return 'lamp'; } }, state);
    eq(host.facing(), 'right');
    eq(host.facing('left'), 'left');
    eq([state.face, redraws], [faceHook, 1], 'the drawing hook is handed over');
    eq(host.facing('left'), 'left');
    eq(redraws, 1, 'the same side draws nothing again');
    eq(code(() => host.facing('down')), 'E-TYPE');
    eq(host.facing(null), 'right', 'null is the default side');
    eq(redraws, 2);
    closed = true;
    eq(code(() => host.facing()), 'E-HOST-CLOSED');
  },
  // ---------- 18: restart(inputs) ----------
  'restart(inputs) gives the state a new mount with those inputs gives: timers, outputs, every input'() {
    const a = harbour({ pace: 3 });
    a.start(); a.advance(700); a.host.set('title', 'Busy'); a.advance(1234);
    const before = a.heard.length;
    ok(a.host.restart({ pace: 4 }).ok);
    eq([a.read('pace'), a.read('title')], [4, 'Harbour day'], 'the named input is the new start; the others their initials');
    const b = harbour({ pace: 4 });
    b.start();
    eq(a.fingerprint(), b.fingerprint(), 'at the start');
    a.advance(2500); b.advance(2500);
    eq(a.fingerprint(), b.fingerprint(), 'after timers ran');
    eq(a.heard.slice(before), b.heard, 'the same outputs');
  },
  'restart() keeps the inputs\' values; restart({}) starts every input at its initial'() {
    const a = harbour({ pace: 3 });
    a.start(); a.host.set('pace', 5);
    a.host.restart();
    eq(a.read('pace'), 5, 'restart() keeps');
    a.host.restart({});
    eq(a.read('pace'), 3, 'restart({}) is a new mount: the mount\'s start value');
    a.host.restart({ pace: 1 }); a.host.set('pace', 2); a.host.restart();
    eq(a.read('pace'), 2, 'restart() after restart(inputs) still keeps');
  },
  'restart(inputs) refuses at the call and changes nothing: E-TYPE, E-REF-UNKNOWN, E-RANGE'() {
    const a = harbour();
    a.start(); a.advance(400);
    const print = a.fingerprint();
    eq(code(() => a.host.restart([1])), 'E-TYPE');
    eq(code(() => a.host.restart(null)), 'E-TYPE');
    eq(code(() => a.host.restart({ speed: 2 })), 'E-REF-UNKNOWN');
    eq(code(() => a.host.restart({ pace: 9 })), 'E-RANGE');
    eq(code(() => a.host.restart({ title: 7 })), 'E-TYPE');
    eq(code(() => a.host.restart({ toString: 1 })), 'E-REF-UNKNOWN', 'an input by its own name only');
    eq(code(() => a.host.set('toString', 1)), 'E-REF-UNKNOWN');
    eq(a.feed({ t: a.now, source: 'restart', payload: [{ toString: 1 }] }).fault.code, 'E-REF-UNKNOWN', 'a fed move gives the same code');
    eq(a.fingerprint(), print, 'nothing changed');
    const fed = a.feed({ t: a.now, source: 'restart', payload: [{ pace: 'x' }] });
    eq([fed.ok, fed.fault.code], [false, 'E-TYPE'], 'a fed move is refused too');
    eq(a.feed({ t: a.now, source: 'restart', payload: [[1]] }).fault.code, 'E-TYPE');
    eq(a.fingerprint(), print);
  },
  'restart(inputs) is one move with its inputs: the moves fed again give the same state (9.6)'() {
    const moves = [];
    const a = harbour({ pace: 3 }, { onMove: (m) => moves.push(m) });
    a.start(); a.advance(300); a.host.set('pace', 5); a.advance(200);
    a.host.restart({ pace: 2, title: 'Second deal' }); a.advance(900); a.host.set('pace', 4);
    eq(moves.map(m => [m.t, m.source]), [[0, 'start'], [300, 'setInput'], [500, 'restart'], [900, 'setInput']]);
    eq(moves[2].payload, [{ pace: 2, title: 'Second deal' }], 'the move holds the start inputs');
    const b = harbour({ pace: 3 });
    for (const m of moves) b.feed(m);
    eq(b.fingerprint(), a.fingerprint());
    eq(b.read('title'), 'Second deal');
  },
  'a freeText start input is heard by its length only, and fed back as that many x'() {
    const f = folder(path.join(repo, 'docs', 'guide', 'examples', 'harbour'));
    const doc = JSON.parse(f['experience.json']);
    doc.inputs.note = { kind: 'content', type: 'string', contentType: 'freeText', maxLength: 40, initial: '' };
    f['experience.json'] = JSON.stringify(doc);
    const loaded = loadExperience(mapSource(f), schemas());
    ok(loaded.experience, loaded.diags.map(d => `${d.code} ${d.message}`).join('; '));
    const moves = [];
    const a = logic(loaded.experience, { epochMs: 0, onMove: (m) => moves.push(m) });
    a.start(); a.host.restart({ note: 'secret words' });
    eq(moves.at(-1).payload, [{ note: { freeText: 12 } }]);
    const b = logic(loaded.experience, { epochMs: 0 });
    for (const m of moves) b.feed(m);
    eq(b.player.state.blocks.experience.inputs.note, 'x'.repeat(12));
  },
  'a stored knob that comes back over a named start is set to it, as at a mount'() {
    const f = folder(path.join(repo, 'docs', 'guide', 'examples', 'harbour'));
    const doc = JSON.parse(f['experience.json']);
    doc.inputs.pace.lifetime = 'saved';
    f['experience.json'] = JSON.stringify(doc);
    const loaded = loadExperience(mapSource(f), schemas());
    ok(loaded.experience, loaded.diags.map(d => `${d.code} ${d.message}`).join('; '));
    const map = new Map();
    const store = { get: (k) => map.get(k) ?? null, set: (k, v) => map.set(k, v), remove: (k) => map.delete(k) };
    const a = logic(loaded.experience, { epochMs: 0, storage: { saved: store, page: '', partition: 'device', grants: ['saved'] } });
    a.start(); a.host.set('pace', 5);
    a.host.restart();
    eq(a.read('pace'), 5);
    a.host.restart({ pace: 2 });
    eq(a.read('pace'), 2, 'the host\'s value wins over the stored 5');
    a.host.restart({});
    eq(a.read('pace'), 2, 'unnamed: the stored knob comes back, as at a mount');
  },
  async 'place(): restart reads inputs as the mount does; an input the mount was given goes back to the asset\'s initial'() {
    const a = readAsset(await lamp());
    const log = { restarts: [] }; const heard = [];
    const host = place({}, a, { bright: 0.8, shade: 'sky' }, { onError: (w) => heard.push(w) }, standIn(log));
    host.restart({ on: true, outfit: 'party' });
    eq(heard.map(w => [w.code, w.name]), [['W-HOST-INPUT-UNKNOWN', 'outfit']]);
    eq(log.restarts.at(-1), [{ on: true, bright: 0.5, shade: 'sun' }], 'bright and shade: the asset\'s own initials');
    host.restart({ bright: 0.1 });
    eq(log.restarts.at(-1), [{ bright: 0.1, shade: 'sun' }]);
    host.restart();
    eq(log.restarts.at(-1), [], 'restart() as before');
    eq(code(() => host.restart('x')), 'E-TYPE');
    eq(code(() => host.restart({ bright: 4 })), 'E-RANGE');
    eq(log.restarts.length, 3, 'a refusal asks for no restart');
  },
  'the engine keeps fingerprint() unchanged by the start inputs it holds'() {
    const a = harbour({ pace: 3 });
    a.start();
    const print = fingerprint(a.player);
    a.host.restart({ pace: 3 });
    eq(fingerprint(a.player), print, 'the same start values: the same state');
  },
  // ---------- round 5: the tester's findings ----------
  'facing left on a drawing with no viewBox: about its width (attribute, then the page, then the art), never out of sight'() {
    const g = (box) => ({ dom: { getBBox: () => box } });
    eq(mirrorOf({ attrs: { viewBox: '0 0 100 50' } }), 'translate(100 0) scale(-1 1)');
    eq(mirrorOf({ attrs: { viewBox: '-50 0 100 50' } }), 'translate(0 0) scale(-1 1)', 'about x 0: the viewBox middle');
    eq(mirrorOf({ attrs: { width: '200' } }), 'translate(200 0) scale(-1 1)', 'no viewBox: the width, before it is in a page');
    eq(mirrorOf({ attrs: { width: '200px' } }), 'translate(200 0) scale(-1 1)');
    eq(mirrorOf({ attrs: {} }), undefined, 'nothing known: nothing moves (it was translate(0 0), which put the art out of sight)');
    eq(mirrorOf({ attrs: { width: '100%' } }), undefined);
    const page = (w) => ({ isConnected: true, clientWidth: w, getBoundingClientRect: () => ({ width: w }) });
    eq(mirrorOf({ attrs: { width: '200' }, dom: page(320) }), 'translate(320 0) scale(-1 1)', 'in a page: the width it is drawn at (the player draws it at 100%)');
    eq(mirrorOf({ attrs: {}, dom: page(0) }, g({ x: 10, y: 0, width: 30, height: 5 })), 'translate(50 0) scale(-1 1)', 'not laid out: about the art\'s own box');
    // The drawing's hook on such a root: a group with no transform, not one that moves the art away.
    const root = { name: 'svg', attrs: {}, children: [{ name: 'title', attrs: {}, children: [] }, { name: 'rect', attrs: {}, children: [] }] };
    const d = {};
    faceHook(d, root);
    eq([d.faceNode.attrs['data-player-facing'], d.faceNode.attrs.transform], ['left', undefined]);
    root.attrs.width = '80';
    faceHook(d, root);
    eq(d.faceNode.attrs.transform, 'translate(80 0) scale(-1 1)');
  },
  'restart(inputs): a Map, a Date, an array or a class\'s instance is E-TYPE and changes nothing; Object.create(null) is plain'() {
    const a = harbour({ pace: 3 });
    a.start(); a.host.set('pace', 5); a.advance(300);
    const print = a.fingerprint();
    class Deal { constructor() { this.pace = 1; } }
    for (const bad of [new Map([['pace', 1]]), new Date(0), [], new Deal(), 'pace', 4]) eq(code(() => a.host.restart(bad)), 'E-TYPE', Object.prototype.toString.call(bad));
    eq(a.fingerprint(), print, 'nothing changed: the inputs were not reset');
    eq(a.read('pace'), 5);
    const bare = Object.create(null); bare.pace = 1;
    ok(a.host.restart(bare).ok);
    eq(a.read('pace'), 1);
  },
  async 'place(): a Map as start inputs or as restart inputs is E-TYPE, never read as no inputs'() {
    const a = readAsset(await lamp());
    const log = { restarts: [] };
    eq(code(() => place({}, a, new Map([['bright', 0.8]]), {}, standIn(log))), 'E-TYPE', 'at the mount');
    eq(log.options, undefined, 'nothing mounted');
    const host = place({}, a, { bright: 0.8 }, {}, standIn(log));
    eq(code(() => host.restart(new Map([['bright', 0.1]]))), 'E-TYPE');
    eq(code(() => host.restart(new Date(0))), 'E-TYPE');
    eq(log.restarts.length, 0, 'no restart asked for');
  },
  'a packed page carries no host mirror and no restart-inputs module (the core stays small)'() {
    const files = bundle(path.join(repo, 'engine', 'v2', 'web', 'packed-entry.mjs')).files;
    for (const f of ['engine/v2/web/facing-web.mjs', 'engine/v2/src/restart-inputs.mjs', 'engine/v2/web/place-web.mjs']) ok(!files.includes(f), `the core carries ${f}`);
  },
};
