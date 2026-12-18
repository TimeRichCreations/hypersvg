// A HyperSVG with another tool's item beside its asset record in <metadata> (10.15 rule 2), such as a
// content-credentials (C2PA) stamp: it reads, plays and unpacks as the file without the stamp. A stamp cannot carry a
// second record, and the host's integrity value covers the stamp's bytes too.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readAsset, readTrustedAsset } from '../src/asset.mjs';
import { assetSafety } from '../src/asset-safety.mjs';
import { verifyIntegrity } from '../src/integrity.mjs';
import { repack } from '../src/repack.mjs';
import { leanLoad } from '../web/asset-lean.mjs';
import { Player } from '../src/story.mjs';
import { packAsset } from '../tools/pack.mjs';
import { unpack } from '../tools/unpack.mjs';
import { repo, eq, ok, throwsCode, mapSource } from './helpers.mjs';

const fixture = path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture');
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'stamp-'));
let packed;
async function lamp() { packed ??= await packAsset(fixture, temp()); return fs.readFileSync(packed.svgPath, 'utf8'); }
const sri = (text) => `sha256-${crypto.createHash('sha256').update(text, 'utf8').digest('base64')}`;
const STAMP = '<c2pa:manifest xmlns:c2pa="http://c2pa.org/manifest">QzJQQSBtYW5pZmVzdCBzdG9yZQ==</c2pa:manifest>';
const recordOf = (svg) => svg.slice(svg.indexOf('<metadata>') + 10, svg.indexOf('</metadata>'));
// The ways a stamping tool may put its item in the block.
const STAMPED = {
  'after the record': (s) => s.replace('</metadata>', `${STAMP}</metadata>`),
  'before the record': (s) => s.replace('<metadata>', `<metadata>${STAMP}`),
  'on lines of its own, with a namespace on <metadata>': (s) => s.replace('<metadata>', `<metadata xmlns:c2pa="http://c2pa.org/manifest">\n  ${STAMP}\n  `).replace('</metadata>', '\n</metadata>'),
  'as RDF with a comment and a processing instruction': (s) => s.replace('</metadata>', '<rdf:RDF><rdf:Description about=""><dc:title>A &amp; b</dc:title></rdf:Description></rdf:RDF><!-- stamped --><?tool x?></metadata>'),
};

export const tests = {
  async 'Fix 3: a stamp beside the record reads as the file without it'() {
    const svg = await lamp();
    const plain = readAsset(svg);
    for (const [name, stamp] of Object.entries(STAMPED)) {
      const stamped = stamp(svg);
      ok(stamped !== svg, name);
      eq(readAsset(stamped), plain, name);
      const trusted = readTrustedAsset(stamped);
      eq(trusted.files, plain.files, `${name}: the trusted read`);
      ok(!Object.values(trusted.files).some((t) => t.includes('c2pa') || t.includes('rdf:RDF')), `${name}: the stamp is in no member`);
    }
  },
  async 'Fix 3: a stamped file plays, unpacks and re-packs to the file without the stamp'() {
    const svg = await lamp();
    const stamped = STAMPED['after the record'](svg);
    const a = readTrustedAsset(stamped);
    eq(assetSafety(a.files), [], 'the safety pass passes it');
    const loaded = leanLoad(mapSource(a.files));
    ok(loaded.experience, JSON.stringify(loaded.diags));
    const p = new Player(loaded.experience, {});
    ok(p.start().ok);
    ok(p.activate('lamp', 'power', undefined, 'person').ok);
    eq(repack(readAsset(stamped).files), svg, 'a re-pack gives the packed file back, without the stamp');
    const dir = temp();
    const file = path.join(dir, 'lamp.svg');
    fs.writeFileSync(file, stamped);
    const out = path.join(dir, 'out');
    const r = unpack(file, out);
    eq(fs.readFileSync(path.join(out, ...r.drawing.split('/')), 'utf8'), readAsset(svg).files[r.drawing], 'unpack writes the drawing without the stamp');
  },
  async 'Fix 3: the host integrity value covers the stamp; the member digests do not'() {
    const svg = await lamp();
    const stamped = STAMPED['after the record'](svg);
    const bytes = new TextEncoder().encode(stamped);
    eq(await verifyIntegrity(bytes, sri(stamped)), 'subtle', 'the value of the stamped file matches it');
    let e = null;
    try { await verifyIntegrity(bytes, sri(svg)); } catch (err) { e = err; }
    eq(e?.code, 'E-ASSET-INTEGRITY', 'a value stored before the stamp no longer matches');
    // A changed drawing beside a stamp is still caught by the member digests.
    throwsCode(() => readAsset(stamped.replace('<title>Lamp</title>', '<title>Lamb</title>')), 'E-PACKAGE-DIGEST');
  },
  async 'Fix 3: a stamp cannot carry a second asset record'() {
    const svg = await lamp();
    const record = recordOf(svg);
    const other = record.replace('"id":"lamp"', '"id":"other"');
    // Two texts at the top of the block: two records, or a record cut in two.
    throwsCode(() => readAsset(svg.replace('</metadata>', `${STAMP}${other}</metadata>`)), 'E-ASSET');
    throwsCode(() => readAsset(svg.replace('<metadata>', `<metadata>${other}${STAMP}`)), 'E-ASSET');
    throwsCode(() => readAsset(svg.replace(record, `${record.slice(0, 30)}<!-- -->${record.slice(30)}`)), 'E-ASSET');
    // A <metadata> inside the block, even in a comment, so a reader that looks for the first <metadata> finds no other.
    throwsCode(() => readAsset(svg.replace('</metadata>', `<metadata>${other}</metadata></metadata>`)), 'E-ASSET');
    throwsCode(() => readAsset(svg.replace('</metadata>', `<!-- <metadata>${other}</metadata> --></metadata>`)), 'E-ASSET');
    // A second block elsewhere in the file is in the drawing: its digest and step 7 refuse it.
    throwsCode(() => readAsset(svg.replace('</svg>', `<metadata>${other}</metadata></svg>`)), 'E-PACKAGE-DIGEST');
    // Text inside another tool's element is that tool's own: never read as the record.
    eq(readAsset(svg.replace('</metadata>', `<x>${other}</x></metadata>`)).id, 'lamp');
    // A record in CDATA, or only a stamp: no record.
    throwsCode(() => readAsset(svg.replace(record, `<![CDATA[${record}]]>`)), 'E-ASSET');
    throwsCode(() => readAsset(svg.replace(record, STAMP)), 'E-ASSET');
  },
  async 'Fix 3: a block that is not well-formed is refused'() {
    const svg = await lamp();
    for (const bad of ['<a><b></a></b>', '<a>', '<!-- x', '<![CDATA[ x', '<? x', '<>', '<a b="x>']) {
      let e = null;
      try { readAsset(svg.replace('</metadata>', `${bad}</metadata>`)); } catch (err) { e = err; }
      eq(e?.code, 'E-ASSET', bad);
      ok(/not well-formed|no asset record/.test(e.message), e.message);
    }
  },
};
