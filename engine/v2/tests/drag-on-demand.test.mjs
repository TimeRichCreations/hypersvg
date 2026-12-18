// Dragged controls only when used (added for 2.0 final): the code for sliders, dials and drag items that a person drags
// (web/drag-web.mjs: calmer events, the pointer under scaled pages) is not in the core. A packed page carries it only
// when a scene, component or shell has such a control; a HyperSVG page loads it (a dynamic import) only for such a
// file; the synchronous mounts keep it. The page side is in browser/events-browser.mjs and scaled-pages-browser.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { usesDrags, assetUsesDrags } from '../src/on-demand.mjs';
import { pack, engineSizes, bundle } from '../tools/pack.mjs';
import { FORMAT } from '../src/limits.mjs';
import { repo, eq, ok } from './helpers.mjs';

const v2 = path.join(repo, 'engine', 'v2');
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'drags-'));
const PART = 'engine/v2/web/drag-web.mjs';

export const tests = {
  'drags: a slider, a dial or a drag item in any controls asks for the part; other controls do not'() {
    eq(usesDrags([{ controls: { a: { kind: 'button' }, b: { kind: 'choice' } } }, {}]), false);
    for (const kind of ['slider', 'dial', 'drag']) eq(usesDrags([{}, { controls: { x: { kind } } }]), true, kind);
    eq(assetUsesDrags({ 'experience.json': '{}', 'scenes/a/scene.json': '{"controls":{"d":{"kind":"slider"}}}' }), true);
    eq(assetUsesDrags({ 'experience.json': '{}', 'scenes/a/scene.json': '{"controls":{"d":{"kind":"toggle"}}}', 'x.json': '{' }), false);
  },
  'drags: the core carries none of it; the part is its own row under the capability limit'() {
    const core = bundle(path.join(v2, 'web', 'packed-entry.mjs')).files;
    ok(!core.includes(PART), 'no drag-web.mjs in the core');
    const s = engineSizes();
    ok(s.drags && s.drags.gzip9 > 500 && s.drags.gzip9 <= FORMAT.capabilityBundleBytes, `the row: ${JSON.stringify(s.drags)}`);
    eq(engineSizes([], [], { drags: false }).drags, undefined, 'no row for a page without dragged controls');
  },
  async 'drags: a packed page carries the part only when its experience has a dragged control'() {
    const still = await pack(path.join(v2, 'tests', 'sound-fixture'), temp());
    const moving = await pack(path.join(v2, 'tests', 'k1-fixture'), temp());
    eq([still.drags, moving.drags], [false, true]);
    ok(!still.files.includes(PART) && moving.files.includes(PART), 'the module lists');
    ok(!fs.readFileSync(still.htmlPath, 'utf8').includes('OUTPUT_EVENTS_PER_SECOND') && fs.readFileSync(moving.htmlPath, 'utf8').includes('OUTPUT_EVENTS_PER_SECOND'), 'the page script');
  },
  'drags: the player imports no drag code; the synchronous mounts do; the lean entry and the dev player load it on demand'() {
    const has = (f) => fs.readFileSync(path.join(v2, 'web', f), 'utf8');
    ok(!/from '\.\/drag-web\.mjs'|import '\.\/drag-web\.mjs'/.test(has('player-web.mjs') + has('input-web.mjs') + has('asset-lean.mjs')), 'no static import in the player');
    ok(/import '\.\/drag-web\.mjs'/.test(has('mount-web.mjs')) && /import '\.\/drag-web\.mjs'/.test(has('asset-web.mjs')), 'the synchronous mounts');
    ok(/import\('\.\/drag-web\.mjs'\)/.test(has('asset-lean.mjs')) && /import\('\.\/drag-web\.mjs'\)/.test(has('player-web.mjs')), 'on demand');
  },
};
