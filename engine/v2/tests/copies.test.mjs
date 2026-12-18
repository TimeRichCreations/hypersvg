// One check for many copies: a page that places one HyperSVG several times reads it once (asset-lean.mjs readOnce)
// and checks it once (mount-checked.mjs); each later copy takes its own copy of the checked result. A changed byte, other
// schemas or another loader is checked again; a refused file is never kept; every copy has its own experience.
// In Node the player cannot play (it needs a page), so each mount here stops at play(), after every check has run:
// mountOnce() keeps a refusal (it has a code) and lets the page's absence pass.
import fs from 'node:fs';
import path from 'node:path';
import { makeAsset, readAsset, assetPackage } from '../src/asset.mjs';
import { sha256 } from '../src/members.mjs';
import { loadAsset } from '../src/load-asset.mjs';
import { mountChecked } from '../web/mount-checked.mjs';
import { readOnce } from '../web/asset-lean.mjs';
import { repo, schemas, eq, ok } from './helpers.mjs';

const fixture = path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture');
const enc = new TextEncoder();
// The lamp fixture, with English words (a words resource), so host words can be given (src/host-words.mjs).
function lampFiles(title = 'Lamp') {
  const files = {};
  const walk = (d, pre) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const rel = pre ? `${pre}/${e.name}` : e.name; if (e.isDirectory()) walk(path.join(d, e.name), rel); else files[rel] = fs.readFileSync(path.join(d, e.name), 'utf8'); } };
  walk(fixture, '');
  const csv = `id,text\nhi,Hello\n`;
  const exp = JSON.parse(files['experience.json']);
  exp.about.title = title;
  exp.resources = { ...(exp.resources || {}), 'words-en': { kind: 'words', file: 'words/en.csv', language: 'en', digest: sha256(enc.encode(csv)) } };
  files['experience.json'] = JSON.stringify(exp);
  files['words/en.csv'] = csv;
  return files;
}
const lamp = (title) => makeAsset({ id: 'lamp', drawing: 'scenes/lamp/lamp.svg', files: lampFiles(title) });
const pkgOf = (svg) => { const a = readAsset(svg); return assetPackage({ id: a.id, files: a.files }); };
// A loader that counts its calls.
const counted = () => { const load = (source, s) => { load.calls++; return loadAsset(source, s); }; load.calls = 0; return load; };
// Mounts as the asset path does; a refusal (with a code) is returned, the page's absence in Node is not.
function mountOnce(pkg, load, options = {}) {
  try { mountChecked(null, pkg, { schemas: schemas(), ...options }, load); } catch (e) { if (e?.code) return e; }
  return null;
}

export const tests = {
  'copies: a later copy with the same bytes is not checked again'() {
    const load = counted();
    const pkg = pkgOf(lamp());
    for (let i = 0; i < 5; i++) eq(mountOnce({ ...pkg }, load), null, `copy ${i + 1} is not refused`);
    eq(load.calls, 1, 'one check for five copies');
    // The same text read again (another copy of the bytes): still one check.
    eq(mountOnce(pkgOf(lamp()), load), null);
    eq(load.calls, 1);
  },
  'copies: a changed byte, other schemas or another loader is checked again'() {
    const load = counted();
    const pkg = pkgOf(lamp());
    mountOnce(pkg, load);
    eq(mountOnce(pkgOf(lamp('Lamp two')), load), null);
    eq(load.calls, 2, 'another file is checked');
    eq(mountOnce(pkg, load, { schemas: { ...schemas() } }), null);
    eq(load.calls, 3, 'other schemas: checked again');
    const other = counted();
    mountOnce(pkg, other);
    eq(other.calls, 1, 'another loader checks for itself');
  },
  'copies: a tampered member after good copies is still refused'() {
    const load = counted();
    const pkg = pkgOf(lamp());
    mountOnce(pkg, load);
    const drawing = new TextDecoder().decode(pkg['scenes/lamp/lamp.svg']).replace('<title>Lamp</title>', '<title>Lamb</title>');
    ok(drawing.includes('Lamb'), 'the fixture has a title to change');
    eq(mountOnce({ ...pkg, 'scenes/lamp/lamp.svg': enc.encode(drawing) }, load)?.code, 'E-PACKAGE-DIGEST');
    eq(mountOnce({ ...pkg, 'extra.json': enc.encode('{}') }, load)?.code, 'E-PACKAGE-MEMBER');
    eq(mountOnce(pkg, load), null, 'the good copy still plays');
  },
  'copies: two byte strings that read as the same text are not the same file'() {
    const load = counted();
    const pkg = pkgOf(lamp());
    mountOnce(pkg, load);
    // A byte order mark before a member: the text a page reads is the same, the bytes (and the digest) are not.
    const bom = new Uint8Array([0xef, 0xbb, 0xbf, ...pkg['words/en.csv']]);
    eq(mountOnce({ ...pkg, 'words/en.csv': bom }, load)?.code, 'E-PACKAGE-DIGEST', 'not taken as the kept copy');
    // Bytes that are not UTF-8 read as replacement characters: such a package is checked every time.
    const bad = new Uint8Array([...pkg['words/en.csv'], 0xff]);
    const sealed = (b) => { const d = JSON.parse(new TextDecoder().decode(b['package.json'])); d.members['words/en.csv'] = sha256(b['words/en.csv']); return { ...b, 'package.json': enc.encode(JSON.stringify(d)) }; };
    const before = load.calls;
    mountOnce(sealed({ ...pkg, 'words/en.csv': bad }), load);
    mountOnce(sealed({ ...pkg, 'words/en.csv': bad }), load);
    eq(load.calls - before, 2, 'checked each time');
  },
  'copies: a package that joins two members into one text is not taken for a valid look-alike'() {
    const load = counted();
    const a = readAsset(lamp());
    // A valid package whose last member's text holds what reads as a second member, NUL-separated.
    const good = assetPackage({ id: a.id, files: { ...a.files, 'note.txt': 'hi\0extra.json\0{}' } });
    eq(mountOnce(good, load), null, 'the valid package plays');
    // The same descriptor and bytes in the same order, note.txt split into two members: extra.json is not listed.
    const { 'package.json': desc, 'note.txt': note, ...rest } = good;
    eq(Object.keys(good).slice(-2), ['note.txt', 'package.json'], 'note.txt comes just before the descriptor');
    const bad = { ...rest, 'note.txt': enc.encode('hi'), 'extra.json': enc.encode('{}'), 'package.json': desc };
    eq(mountOnce(bad, load)?.code, 'E-PACKAGE-MEMBER');
    eq(load.calls, 1, 'only the valid package was checked and kept');
  },
  'copies: a refused file is not kept'() {
    const load = counted();
    const a = readAsset(lamp());
    const exp = JSON.parse(a.files['experience.json']); exp.script = 'x';
    const pkg = assetPackage({ id: a.id, files: { ...a.files, 'experience.json': JSON.stringify(exp) } });
    eq(mountOnce(pkg, load)?.code, 'E-KEY-UNKNOWN');
    eq(mountOnce(pkg, load)?.code, 'E-KEY-UNKNOWN');
    eq(load.calls, 2, 'checked, and refused, each time');
  },
  'copies: each copy has its own experience (host words change one copy only)'() {
    const load = (source, s) => { load.got.push(loadAsset(source, s)); return load.got.at(-1); };
    load.got = [];
    const pkg = pkgOf(lamp());
    const fr = { language: 'fr', words: { hi: 'Salut' } };
    eq(mountOnce(pkg, load, { hostWords: fr }), null, 'the first copy takes French words');
    ok(Object.hasOwn(load.got[0].experience.words, 'fr'), 'the first copy\'s own experience has them');
    // With one shared experience, the second copy would find French words already there (E-WORDS).
    eq(mountOnce(pkg, load, { hostWords: fr }), null, 'a second copy takes them too');
    eq(mountOnce(pkg, load, { hostWords: { language: 'de', words: { hi: 'Hallo' } } }), null, 'and a third its own');
    eq(load.got.length, 1, 'checked once');
  },
  'copies: one read of a text per page; a read with integrity is kept apart; a refused text is not kept'() {
    const svg = lamp();
    const a = readOnce(svg);
    ok(readOnce(svg) === a, 'the same read for the same text');
    ok(readOnce(String(svg.slice(0, 5) + svg.slice(5))) === a, 'the same text made again');
    eq(a.files, readAsset(svg).files, 'what readAsset reads');
    eq(Object.keys(a.digests).sort(), Object.keys(a.files).sort(), 'with the members\' digests, checked by readAsset');
    for (const [p, d] of Object.entries(a.digests)) eq(d, sha256(enc.encode(a.files[p])), `${p}: the digest of its text`);
    ok(readOnce(svg, true) !== a, 'a read with integrity is not a checked read');
    ok(readOnce(lamp('Lamp two')) !== a, 'another text');
    const tampered = svg.replace('<title>Lamp</title>', '<title>Lamb</title>');
    for (let i = 0; i < 2; i++) { let code = null; try { readOnce(tampered); } catch (e) { code = e.code; } eq(code, 'E-PACKAGE-DIGEST', `refused, read ${i + 1}`); }
  },
};
