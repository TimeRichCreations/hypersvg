// Time per copy when a page places one HyperSVG several times with mount() (web/asset-web.mjs), in Node: the read, the
// safety pass, the member digests and the document check, up to play(). Play itself needs a page, so in Node each mount
// stops there; its cost is the same for every copy. No browser.
// Run alone: node engine/v2/tests/bench/copies-bench.mjs [copies] [asset .svg]
// Default: 10 copies of examples/2.0-asset-car/car.svg (the lamp test fixture where the examples are not there).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mount } from '../../web/asset-web.mjs';
import { packAsset } from '../../tools/pack.mjs';
import { repo, schemas } from '../helpers.mjs';

export async function copies(n = 10, file = null) {
  const car = path.join(repo, 'examples', '2.0-asset-car', 'car.svg');
  const svgPath = file ?? (fs.existsSync(car) ? car : (await packAsset(path.join(repo, 'engine', 'v2', 'tests', 'k2f-fixture'), fs.mkdtempSync(path.join(os.tmpdir(), 'copies-')))).svgPath);
  const svg = fs.readFileSync(svgPath, 'utf8');
  const s = schemas();
  const ms = [];
  for (let i = 0; i < n; i++) {
    const t = process.hrtime.bigint();
    try { mount(null, svg, {}, { schemas: s }); } catch (e) { if (e?.code) throw e; } // a refusal has a code; the page's absence has none
    ms.push(Number(process.hrtime.bigint() - t) / 1e6);
  }
  const later = ms.slice(1);
  return { file: path.basename(svgPath), bytes: Buffer.byteLength(svg), first: ms[0], later: later.reduce((a, b) => a + b, 0) / later.length, ms };
}
if (process.argv[1] && process.argv[1].endsWith('copies-bench.mjs')) {
  const r = await copies(Number(process.argv[2]) || 10, process.argv[3] ? path.resolve(process.argv[3]) : null);
  console.log(`${r.file} (${r.bytes} bytes), ${r.ms.length} copies: first ${r.first.toFixed(1)} ms, each later copy ${r.later.toFixed(1)} ms (${r.ms.map(x => x.toFixed(1)).join(' ')})`);
}
