// The minimum player contract (10.15, src/min-player.mjs) and remap() (5.6.4). The packer records minPlayer, the lowest
// player an asset needs, only when it uses something newer than 2.0.0-next.2; a player older than it refuses the file
// with E-ASSET, names both versions and shows the still picture; a file with no minPlayer reads as before.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readAsset, readTrustedAsset, makeAsset } from '../src/asset.mjs';
import { compareVersions, isVersion, minPlayerOf, NEXT_PLAYER, PLAYER, SINCE } from '../src/min-player.mjs';
import { unpack } from '../tools/unpack.mjs';
import { parse, evaluate } from '../src/formula.mjs';
import { repack } from '../src/repack.mjs';
import { VERSION } from '../src/version.mjs';
import { mountAsync } from '../web/asset-lean.mjs';
import { checkExperience } from '../check/index.mjs';
import { infer } from '../check/formula/infer.mjs';
import { packAsset } from '../tools/pack.mjs';
import { repo, eq, ok, throwsCode, mapSource, schemas } from './helpers.mjs';

const fixture = path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture');
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'minplayer-'));
const SCENE = 'scenes/lamp/scene.json';
// The lamp's files, with an edit to its scene.
function lampFiles(edit = (s) => s) {
  const files = {};
  for (const rel of ['experience.json', SCENE, 'scenes/lamp/lamp.svg']) files[rel] = fs.readFileSync(path.join(fixture, ...rel.split('/')), 'utf8');
  files[SCENE] = edit(files[SCENE]);
  return files;
}
const REMAP_MOVE = (s) => s.replace('"move": "bright * 200"', '"move": "remap(bright, 0, 1, 0, 200)"');
// The lamp as a folder on disk, to pack.
function folder(files) {
  const dir = temp();
  for (const [rel, t] of Object.entries(files)) { const to = path.join(dir, ...rel.split('/')); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, t); }
  return dir;
}
const ev = (f) => evaluate(parse(f), { name: () => { throw new Error('no names'); } });
const caught = (fn) => { try { fn(); } catch (e) { return e; } return null; };

export const tests = {
  'Fix 6: versions compare by semantic versioning, pre-releases included'() {
    // The order of the semantic versioning 2.0.0 text, then this engine's own names.
    const order = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0',
      '2.0.0-next', '2.0.0-next.0', '2.0.0-next.2', '2.0.0-next.10', '2.0.0-rc.1', '2.0.0', '2.0.1', '2.1.0', '10.0.0', '99999999999999999999.0.0', '99999999999999999999.0.1'];
    for (let i = 0; i < order.length; i++) {
      for (let j = 0; j < order.length; j++) eq(compareVersions(order[i], order[j]), Math.sign(i - j), `${order[i]} against ${order[j]}`);
    }
    for (const v of ['2.0.0', '2.0.0-next.2', '0.0.0', '1.2.3-a-b.0.x7', '1.0.0-0', '1.0.0-0a']) ok(isVersion(v), v);
    for (const v of ['2.0', 'v2.0.0', '2.0.0+b', '02.0.0', '2.0.0-01', '2.0.0-', '2.0.0-a..b', '2.0.0\n', ' 2.0.0', '', null, 2, ['2.0.0']]) ok(!isVersion(v), JSON.stringify(v));
    ok(caught(() => compareVersions('2.0', '2.0.0')) instanceof TypeError, 'a text that is not a version');
    ok(isVersion(VERSION) && isVersion(NEXT_PLAYER), 'the engine version and the next player are versions');
    // Everything a 2.0.0-next.2 player has is left out of the table: each row is newer.
    for (const v of [...Object.values(SINCE.functions), ...SINCE.features.map(f => f.since)]) ok(compareVersions(v, '2.0.0-next.2') > 0, v);
  },
  'Fix 7: remap maps a number from one range to another, clamped to the out range'() {
    eq(ev('remap(5, 0, 10, 0, 100)'), 50);
    eq(ev('remap(1, 0, 4, 10, 30)'), 15);
    eq(ev('remap(-3, 0, 10, 0, 100)'), 0, 'below the in range: outMin');
    eq(ev('remap(13, 0, 10, 0, 100)'), 100, 'above the in range: outMax');
    eq(ev('remap(0.1, 0.1, 0.7, 0.1, 0.3)'), 0.1, 'at inMin: outMin exactly');
    eq(ev('remap(0.7, 0.1, 0.7, 0.1, 0.3)'), 0.3, 'at inMax: outMax exactly');
    eq(ev('remap(2.5, 0, 10, 100, 0)'), 75, 'an out range high to low');
    eq(ev('remap(12, 0, 10, 100, 0)'), 0);
    eq(ev('remap(-2, 0, 10, 100, 0)'), 100);
    eq(ev('remap(7.5, 10, 0, 0, 1)'), 0.25, 'an in range high to low');
    eq(ev('remap(2, 3, 3, 7, 9)'), 7, 'inMin equal to inMax: below gives outMin');
    eq(ev('remap(3, 3, 3, 7, 9)'), 9, 'inMin equal to inMax: at it gives outMax');
    eq(ev('remap(4, 0, 10, 5, 5)'), 5);
    ok(Object.is(ev('remap(-1, 0, 1, -0, 1)'), 0), '-0 is returned as 0');
    for (let x = -2; x <= 12; x += 0.37) {
      const v = ev(`remap(${x}, 0, 10, 0.1, 0.3)`);
      ok(v >= 0.1 && v <= 0.3, `remap(${x}) = ${v} stays in 0.1..0.3`);
    }
    for (const f of ["remap('5', 0, 10, 0, 1)", 'remap(5, 0, 10, 0)', 'remap(5, 0, 10, 0, 1, 2)', 'remap(1e308, -1e308, 1e308, 0, 1)']) {
      throwsCode(() => ev(f), 'E-FORMULA');
    }
  },
  'Fix 7: the checker proves remap inside its out range'() {
    const proof = (src) => {
      const said = [];
      const t = infer(parse(src), { name: () => ({ t: 'number', lo: -1e9, hi: 1e9 }), eventOk: false, states: new Set(), uses: () => undefined }, (k, m) => said.push(`${k}: ${m}`));
      return [t.t, t.lo, t.hi, said];
    };
    eq(proof('remap(speed, 0, 1, -20, 20)'), ['number', -20, 20, []], 'whatever x is');
    eq(proof('remap(speed, 0, 1, 90, -90)'), ['number', -90, 90, []], 'an out range high to low');
    eq(proof("remap(speed, 0, 1, 0, 'a')")[3].length, 1, 'remap needs numbers');
    // A move binding written with remap passes the motion range check; one that reaches past it fails.
    const good = checkExperience(mapSource(lampFiles(REMAP_MOVE)), schemas()).diags.filter(d => d.code.startsWith('E-'));
    eq(good, [], 'remap(bright, 0, 1, 0, 200) is inside move-x 0..200');
    const bad = checkExperience(mapSource(lampFiles((s) => s.replace('"move": "bright * 200"', '"move": "remap(bright, 0, 1, 0, 300)"'))), schemas()).diags.filter(d => d.code.startsWith('E-'));
    eq(bad.map(d => d.code), ['E-MOTION-RANGE'], bad.map(d => d.message).join(' | '));
    const words = checkExperience(mapSource(lampFiles((s) => s.replace('"move": "bright * 200"', '"move": "remap(bright, 0, 1, 0, \'far\')"'))), schemas()).diags.filter(d => d.code.startsWith('E-'));
    ok(words.length > 0, 'remap needs numbers');
  },
  'Fix 6: minPlayerOf finds the newer functions an asset calls'() {
    eq(minPlayerOf(lampFiles()), null, 'the lamp uses nothing newer');
    eq(minPlayerOf(lampFiles(REMAP_MOVE)), NEXT_PLAYER, 'a formula');
    eq(minPlayerOf(lampFiles((s) => s.replace("\"{{ on ? 'On' : 'Off' }}\"", '"Level {{ remap(bright, 0, 1, 0, 10) }}"'))), NEXT_PLAYER, 'a template');
    eq(minPlayerOf(lampFiles((s) => s.replace('"label": "Brightness"', '"label": "Remap (new)"'))), null, 'words that do not read as a formula');
    eq(minPlayerOf(lampFiles((s) => s.replace('"label": "Brightness"', '"label": "use remap (x, y) here"'))), null, 'words with remap( that do not read as a formula');
    eq(minPlayerOf({ 'a.svg': '<svg>remap(1, 0, 1, 0, 1)</svg>', 'b.json': '{ not json remap(1,0,1,0,1)' }), null, 'only JSON documents count');
  },
  async 'Fix 6: the packer writes minPlayer only when needed; without it the file is as before'() {
    const plain = await packAsset(fixture, temp());
    const plainSvg = fs.readFileSync(plain.svgPath, 'utf8');
    eq(plain.minPlayer, null);
    ok(!plainSvg.includes('minPlayer'), 'no minPlayer in the record');
    const a = readAsset(plainSvg);
    eq(Object.keys(a), ['id', 'drawing', 'files'], 'the read result is as before');
    eq(makeAsset({ id: a.id, drawing: a.drawing, files: a.files, minPlayer: null }), plainSvg, 'the same bytes as a record of five keys');
    eq(repack(a.files), plainSvg);

    const r = await packAsset(folder(lampFiles(REMAP_MOVE)), temp());
    const svg = fs.readFileSync(r.svgPath, 'utf8');
    eq(r.minPlayer, NEXT_PLAYER);
    ok(svg.includes(`<metadata>{"asset":{"format":"hsvg/2.0","id":"lamp","minPlayer":"${NEXT_PLAYER}","drawing":`), 'minPlayer is written after id');
    const read = readAsset(svg, { player: NEXT_PLAYER });
    eq(read.minPlayer, NEXT_PLAYER, 'the reader returns it');
    eq(repack(read.files), svg, 'repack works it out again: the same bytes');
    throwsCode(() => makeAsset({ id: 'lamp', drawing: read.drawing, files: read.files, minPlayer: '2.0' }), 'E-ASSET');
  },
  async 'Fix 6: an older player refuses a newer asset and names both versions'() {
    const r = await packAsset(folder(lampFiles(REMAP_MOVE)), temp());
    const svg = fs.readFileSync(r.svgPath, 'utf8');
    for (const player of ['2.0.0-next.2', '2.0.0-rc.1', '1.9.9']) {
      for (const read of [readAsset, readTrustedAsset]) {
        const e = caught(() => read(svg, { player }));
        eq(e?.code, 'E-ASSET', player);
        ok(e.message.includes(NEXT_PLAYER) && e.message.includes(player), e.message);
        eq([e.minPlayer, e.player], [NEXT_PLAYER, player]);
      }
    }
    for (const player of [NEXT_PLAYER, '2.0.1', '2.1.0', '3.0.0-next.0']) eq(readAsset(svg, { player }).minPlayer, NEXT_PLAYER, player);
    // The minimum player is read before the rest of the record: a newer record with a key this player does not know
    // still gets the clear message.
    const future = svg.replace(`"minPlayer":"${NEXT_PLAYER}"`, '"minPlayer":"9.0.0","glow":{"x":1}');
    const e = caught(() => readAsset(future, { player: NEXT_PLAYER }));
    ok(/needs player 9\.0\.0 or newer/.test(e?.message), e?.message);
    // This engine's own player against a file made for a newer one.
    const later = caught(() => readAsset(makeAsset({ id: 'lamp', drawing: 'scenes/lamp/lamp.svg', files: lampFiles(), minPlayer: '999.0.0' })));
    eq([later?.code, later?.minPlayer, later?.player], ['E-ASSET', '999.0.0', PLAYER]);
  },
  'Fix 6: a minPlayer that is not a version is refused; an older one reads'() {
    const files = lampFiles();
    const svg = makeAsset({ id: 'lamp', drawing: 'scenes/lamp/lamp.svg', files, minPlayer: '2.0.0-next.0' });
    eq(readAsset(svg).minPlayer, '2.0.0-next.0');
    for (const bad of ['"2.0"', 'null', '2', '"2.0.0+x"']) {
      const e = caught(() => readAsset(svg.replace('"minPlayer":"2.0.0-next.0"', `"minPlayer":${bad}`)));
      eq(e?.code, 'E-ASSET', bad);
      ok(/minPlayer is not a version/.test(e.message), e.message);
    }
  },
  async 'Fix 6: mountAsync shows the still picture of a file made for a newer player'() {
    const svg = makeAsset({ id: 'lamp', drawing: 'scenes/lamp/lamp.svg', files: lampFiles(), minPlayer: '999.0.0' });
    const made = [];
    const had = globalThis.document;
    globalThis.document = { createElement: (name) => { const el = { name, style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }; made.push(el); return el; } };
    try {
      const element = { children: [], replaceChildren(...n) { this.children = n; } };
      const e = await mountAsync(element, svg).then(() => null, (err) => err);
      eq(e?.code, 'E-ASSET');
      ok(e.message.includes('999.0.0') && e.message.includes(PLAYER), e.message);
      eq(element.children.length, 1, 'the element shows one picture');
      const img = element.children[0];
      eq(img.name, 'img');
      ok('data-hsvg-still' in img.attrs, 'it is the still picture');
      ok(img.src.startsWith('blob:'), img.src);
      URL.revokeObjectURL(img.src);
      // An element that holds something keeps it.
      const held = { children: ['fallback'], replaceChildren(...n) { this.children = n; } };
      await mountAsync(held, svg).catch(() => {});
      eq(held.children, ['fallback']);
      // A file refused for any other reason shows nothing, as before.
      const other = { children: [], replaceChildren(...n) { this.children = n; } };
      const bad = await mountAsync(other, svg.replace('"minPlayer":"999.0.0"', '"minPlayer":"x"')).then(() => null, (err) => err);
      eq(bad?.code, 'E-ASSET');
      eq(other.children, []);
    } finally {
      if (had === undefined) delete globalThis.document; else globalThis.document = had;
    }
  },
  // Round 5 item 1: a reader compares minPlayer with the feature level this code plays (PLAYER), not with the
  // published VERSION, so this tree plays the remap files it packs; a player of the older level still refuses them.
  async 'Round 5 item 1: this engine reads, unpacks and mounts the remap assets it packs'() {
    ok(compareVersions(PLAYER, VERSION) >= 0, `the player level ${PLAYER} is at least the published ${VERSION}`);
    for (const v of [...Object.values(SINCE.functions), ...SINCE.features.map(f => f.since)]) ok(compareVersions(PLAYER, v) >= 0, `the player level plays every row of SINCE (${v})`);
    const r = await packAsset(folder(lampFiles(REMAP_MOVE)), temp());
    const svg = fs.readFileSync(r.svgPath, 'utf8');
    eq(r.minPlayer, NEXT_PLAYER);
    eq(readAsset(svg).minPlayer, NEXT_PLAYER, 'readAsset with no player given');
    eq(readTrustedAsset(svg).minPlayer, NEXT_PLAYER, 'readTrustedAsset with no player given');
    const out = temp();
    unpack(r.svgPath, out, { force: true });
    ok(fs.readFileSync(path.join(out, ...SCENE.split('/')), 'utf8').includes('remap(bright, 0, 1, 0, 200)'), 'unpack writes the files');
    // mountAsync gets past the record (here it stops later, at the page this test has not got), not at minPlayer.
    const integrity = `sha256-${Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(svg))).toString('base64')}`;
    const element = { children: [], replaceChildren(...n) { this.children = n; } };
    const e = await mountAsync(element, svg, {}, { integrity }).then(() => null, (err) => err);
    ok(!e?.minPlayer && !/needs player/.test(e?.message ?? ''), `mountAsync does not refuse it for its player (${e?.message})`);
    // An older player level (the published 2.0.0-next.2 has no remap) still refuses it, naming both versions.
    for (const read of [readAsset, readTrustedAsset]) {
      const old = caught(() => read(svg, { player: '2.0.0-next.2' }));
      eq([old?.code, old?.minPlayer, old?.player], ['E-ASSET', NEXT_PLAYER, '2.0.0-next.2']);
    }
  },
  // Round 5 item 3: with integrity, the bytes are checked before the record, so a newer-player file that does not
  // match is E-ASSET-INTEGRITY and shows nothing (the host never approved it); one that matches shows its still picture.
  async 'Round 5 item 3: with integrity, a file that does not match is refused for that first and shows nothing'() {
    const svg = makeAsset({ id: 'lamp', drawing: 'scenes/lamp/lamp.svg', files: lampFiles(), minPlayer: '999.0.0' });
    const sri = async (t) => `sha256-${Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))).toString('base64')}`;
    const had = globalThis.document;
    globalThis.document = { createElement: (name) => ({ name, style: {}, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }) };
    try {
      const other = { children: [], replaceChildren(...n) { this.children = n; } };
      const e = await mountAsync(other, svg, {}, { integrity: await sri(svg.replace('</svg>', ' </svg>')) }).then(() => null, (err) => err);
      eq([e?.code, e?.minPlayer], ['E-ASSET-INTEGRITY', undefined], e?.message);
      eq(other.children, [], 'nothing shows');
      const matched = { children: [], replaceChildren(...n) { this.children = n; } };
      const m = await mountAsync(matched, svg, {}, { integrity: await sri(svg) }).then(() => null, (err) => err);
      eq([m?.code, m?.minPlayer], ['E-ASSET', '999.0.0']);
      eq(matched.children.length, 1, 'a file that matched shows its still picture');
      URL.revokeObjectURL(matched.children[0].src);
    } finally {
      if (had === undefined) delete globalThis.document; else globalThis.document = had;
    }
  },
  // Round 5 item 2: the other features of this release that an older player cannot play, keyed by their shape.
  'Round 5 item 2: a range item, a colour-font style and an interlock rule need the next player'() {
    const doc = (o) => ({ 'shell.json': JSON.stringify(o) });
    const form = (items) => doc({ kind: 'shell', addons: { widgets: { filter: { form: { items, apply: 'live' } } } } });
    eq(minPlayerOf(form(['priceMin', 'priceMax'])), null, 'a form of input names');
    eq(minPlayerOf(form(['size', { low: 'priceMin', high: 'priceMax', label: 'Price' }])), NEXT_PLAYER, 'a range item');
    eq(minPlayerOf(doc({ addons: { widgets: { settings: { groups: [{ items: [{ low: 'a', high: 'b' }] }] } } } })), NEXT_PLAYER, 'a range item at any depth of the widgets');
    eq(minPlayerOf(doc({ items: [{ low: 'a', high: 'b' }] })), null, 'low and high outside the widgets add-on');
    const rt = (styles) => ({ 'experience.json': JSON.stringify({ addons: { 'rich-text': { styles } } }) });
    eq(minPlayerOf(rt({ badge: { typeRole: 'heading', weight: 700 } })), null, 'a plain text style');
    eq(minPlayerOf(rt({ badge: { colorFont: 'badge-colr', palette: ['accent', 'ink'] } })), NEXT_PLAYER, 'a colour-font style');
    eq(minPlayerOf({ 'experience.json': JSON.stringify({ resources: { colorFont: {} } }) }), null, 'the word elsewhere');
    const rules = (list) => ({ 'scenes/a/scene.json': JSON.stringify({ kind: 'scene', rules: list }) });
    eq(minPlayerOf(rules([{ id: 'r', kind: 'solvable' }])), null, 'an older rule kind');
    eq(minPlayerOf(rules([{ id: 'r', kind: 'interlock', states: ['A', 'B'] }])), NEXT_PLAYER, 'an interlock rule');
    eq(SINCE.features.map(f => f.what), ['range slider', 'colour-font text', 'interlock rule', 'slider or dial that moves by itself']);
  },
  'a slider or dial that moves by itself needs the next player; one the author moves does not'() {
    // An older player leaves such a handle still and glides it back to its drawn place on release (5.11).
    const dir = path.join(repo, 'docs', 'guide', 'examples', 'charger');
    const charger = (edit = (j) => j, svg = (t) => t) => {
      const files = {};
      for (const f of fs.readdirSync(dir)) files[f] = fs.readFileSync(path.join(dir, f), 'utf8');
      files['charger.json'] = JSON.stringify(edit(JSON.parse(files['charger.json'])));
      files['charger.svg'] = svg(files['charger.svg']);
      return files;
    };
    eq(minPlayerOf(charger()), NEXT_PLAYER, 'the charger slider has no move binding');
    const bind = (target) => (j) => ({ ...j, bindings: [...(j.bindings || []), { target, move: '(speed - 1) / 3 * 160', axis: 'x' }] });
    eq(minPlayerOf(charger(bind('handle'))), null, 'a move binding on the handle');
    eq(minPlayerOf(charger(bind('battery'))), NEXT_PLAYER, 'a move binding on another part');
    const follows = (t) => t.replace('<g id="handle" ', '<g id="rail" data-hsvg-kind="part"/><g id="handle" data-hsvg-follow="rail" ');
    eq(minPlayerOf(charger(bind('rail'), follows)), null, 'a move binding on the leader the handle follows');
    eq(minPlayerOf(charger((j) => ({ ...j, bindings: [...(j.bindings || []), { target: 'handle', move: '(speed - 1) / 3 * 160', axis: 'y' }] }))), NEXT_PLAYER, 'a binding on the other axis');
  },
};
