// Hints (check/hints.mjs): a repeated formula points to `computed` (H-FORMULA-REPEATED, 5.2); a host colour role that
// barely shows at rest (H-COLOR-ROLE-FAINT, 6.2.3, 7.7.1). A hint is returned apart from the findings and never fails
// a check: the file still checks clean, and check.mjs exits 0.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { checkExperience } from '../check/index.mjs';
import { describe } from '../check/diagnostics.mjs';
import { rolePaint } from '../check/hints.mjs';
import { parseXmlShared } from '../check/xml-shared.mjs';
import { schemas, eq, ok, mapSource, repo } from './helpers.mjs';

const head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-hsvg-version="2.0" data-hsvg-kind="screen"><title>Card</title>';
const parts = '<g id="spin" data-hsvg-kind="part" data-hsvg-pivot="20 20" data-hsvg-motion="rotate -90..90"><rect x="10" y="10" width="20" height="20" fill="#336699"/></g>'
  + '<g id="tilt" data-hsvg-kind="part" data-hsvg-pivot="70 20" data-hsvg-motion="rotate -90..90"><rect x="60" y="10" width="20" height="20" fill="#336699"/></g>'
  + '<g id="roll" data-hsvg-kind="part" data-hsvg-pivot="45 45" data-hsvg-motion="rotate -90..90"><rect x="35" y="35" width="20" height="20" fill="#336699"/></g>';
// A big accent band that shows at rest.
const BOLD = '<rect id="band" data-hsvg-kind="part" data-hsvg-color="accent" x="0" y="60" width="100" height="30" fill="#bf360c"/>';
// Accent only on a faint band, a tiny dot and a hidden badge.
const WEAK = '<rect id="band" data-hsvg-kind="part" data-hsvg-color="accent" x="0" y="60" width="100" height="30" fill="#bf360c" opacity="0.02"/>'
  + '<circle id="dot" data-hsvg-kind="part" data-hsvg-color="accent" cx="50" cy="50" r="1" fill="#bf360c"/>'
  + '<g id="badge" data-hsvg-kind="part" data-hsvg-color="accent" fill="#bf360c" display="none"><rect x="0" y="0" width="100" height="50"/></g>';

function files({ bindings, art = BOLD, computed } = {}) {
  const scene = {
    format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg',
    values: { angle: { type: 'number', initial: 10, minimum: 0, maximum: 40 } },
    ...(computed ? { computed } : {}),
    bindings: bindings ?? [{ id: 'turn', target: 'spin', rotate: 'angle * 2 + 1' }, { id: 'lean', target: 'tilt', rotate: 'angle + 1' }],
  };
  return {
    'experience.json': { format: 'hsvg/2.0', kind: 'experience', id: 'card', language: 'en', story: { start: 'one', scenes: { one: 'scenes/one/scene.json' }, ends: ['one'] } },
    'scenes/one/scene.json': scene, 'scenes/one/one.svg': `${head}${parts}${art}</svg>`,
  };
}
const run = (f) => checkExperience(mapSource(f), schemas());
const of = (r, code) => r.hints.filter(h => h.code === code);
// The same formula (spacing aside) in three bindings: the hint's least (MIN_COPIES).
const thrice = [{ id: 'turn', target: 'spin', rotate: 'angle * 2 + 1' }, { id: 'lean', target: 'tilt', rotate: 'angle*2+1' }, { id: 'tip', target: 'roll', rotate: 'angle * 2+1' }];

export const tests = {
  'different formulas in each binding: no hint, no finding'() {
    const r = run(files());
    eq(r.diags.map(d => d.code), []);
    eq(r.hints, []);
  },
  'the same formula in three bindings (spacing aside) points to computed; the check still passes'() {
    const r = run(files({ bindings: thrice }));
    eq(r.diags.map(d => d.code), [], 'a hint is no finding');
    ok(r.ok);
    const h = of(r, 'H-FORMULA-REPEATED');
    eq(h.map(x => [x.file, x.path]), [['scenes/one/scene.json', '/bindings/0/rotate']]);
    ok(h[0].message.includes('"angle * 2 + 1" is written in 3 bindings (turn, lean, tip): give it a name in computed'), h[0].message);
    const d = describe(r.hints, mapSource(files({ bindings: thrice })), r.experience)[0];
    eq(d.severity, 'hint');
    ok(d.fix.includes('computed'), d.fix);
  },
  'a formula that is already a computed value names it'() {
    const h = of(run(files({ bindings: thrice, computed: { doubled: 'angle * 2 + 1' } })), 'H-FORMULA-REPEATED');
    ok(h.length === 1 && h[0].message.includes('it is already the computed value doubled: read doubled there'), JSON.stringify(h));
  },
  'a formula inside a text template counts as the engine reads it, a }} inside a string too'() {
    // Each {{ }} part is read by the engine's own template reader, so a closing brace pair inside a string stays in it.
    const texts = ["Speed {{ angle * 2 + 1 }}", "Lean {{ angle*2+1 }} now", "Tip {{ angle * 2 + 1 }}"].map((text, i) => ({ id: `t${i}`, target: ['spin', 'tilt', 'roll'][i], text }));
    const h = of(run(files({ bindings: texts })), 'H-FORMULA-REPEATED');
    eq(h.map(x => x.path), ['/bindings/0/text']);
    const braces = ["{{ angle > 99 ? '}}' : angle * 2 + 1 }}", "{{ angle > 99 ? '}}' : angle*2+1 }}", "{{ angle > 99 ? '}}' : angle * 2 + 1 }}"].map((text, i) => ({ id: `t${i}`, target: ['spin', 'tilt', 'roll'][i], text }));
    eq(of(run(files({ bindings: braces })), 'H-FORMULA-REPEATED').map(x => x.path), ['/bindings/0/text'], 'one formula, not a cut piece of it');
    const broken = ["Speed {{ angle * 2 + 1 }} {{ angle + }}", "Lean {{ angle*2+1 }}", "Tip {{ angle * 2 + 1 }}"].map((text, i) => ({ id: `t${i}`, target: ['spin', 'tilt', 'roll'][i], text }));
    eq(of(run(files({ bindings: broken })), 'H-FORMULA-REPEATED').map(x => x.path), ['/bindings/0/text'], 'a part that does not parse leaves the others counted');
  },
  'a bare name or a flip of one name is not worth a computed value'() {
    const plain = [{ id: 'turn', target: 'spin', rotate: 'angle' }, { id: 'lean', target: 'tilt', rotate: 'angle' }, { id: 'tip', target: 'roll', rotate: 'angle' }];
    eq(of(run(files({ bindings: plain })), 'H-FORMULA-REPEATED'), []);
  },
  'two copies, or a small formula in three, give no hint (less noise)'() {
    eq(of(run(files({ bindings: thrice.slice(0, 2) })), 'H-FORMULA-REPEATED'), [], 'two copies are often a part and its twin');
    const small = thrice.map(b => ({ ...b, rotate: 'angle + 1' }));
    eq(of(run(files({ bindings: small })), 'H-FORMULA-REPEATED'), [], 'angle + 1 reads as easily as a name');
  },
  'an accent that shows at rest gives no hint'() {
    eq(of(run(files()), 'H-COLOR-ROLE-FAINT'), []);
  },
  'an accent that is faint, tiny or hidden at rest is hinted, part by part; the check still passes'() {
    const r = run(files({ art: WEAK }));
    eq(r.diags.map(d => d.code), []);
    const h = of(r, 'H-COLOR-ROLE-FAINT');
    eq(h.map(x => x.file), ['scenes/one/one.svg']);
    ok(/the colour role accent paints 0\.\d+% of the drawing at rest/.test(h[0].message), h[0].message);
    for (const w of ['band faint (opacity 0.02)', 'dot tiny', 'badge hidden at rest (display none)']) ok(h[0].message.includes(w), `${w}: ${h[0].message}`);
  },
  'a straight stroked line counts its stroke (width times length), not a box of no area'() {
    // A level accent line 100 long and 2 wide paints 2% of a 100 x 100 drawing: it shows.
    const line = '<line id="rule" data-hsvg-kind="part" data-hsvg-color="stroke:accent" x1="0" y1="95" x2="100" y2="95" stroke="#bf360c" stroke-width="2"/>';
    eq(of(run(files({ art: line })), 'H-COLOR-ROLE-FAINT'), []);
    const p = rolePaint(parseXmlShared(`${head}${line}</svg>`)).accent;
    ok(Math.abs(p[0].area - 0.02) < 1e-9, JSON.stringify(p));
    // A level path and an upright polyline are measured the same way.
    const path2 = '<path d="M0 95H100" data-hsvg-color="stroke:accent" stroke="#bf360c" stroke-width="2" fill="none"/>';
    ok(Math.abs(rolePaint(parseXmlShared(`${head}${path2}</svg>`)).accent[0].area - 0.02) < 0.001);
    const poly = '<polyline points="95 0 95 100" data-hsvg-color="stroke:accent" stroke="#bf360c" stroke-width="2" fill="none"/>';
    ok(Math.abs(rolePaint(parseXmlShared(`${head}${poly}</svg>`)).accent[0].area - 0.02) < 1e-9);
    // A short thin line is still tiny.
    const short = '<line id="tick" data-hsvg-kind="part" data-hsvg-color="stroke:accent" x1="0" y1="95" x2="10" y2="95" stroke="#bf360c" stroke-width="1"/>';
    ok(of(run(files({ art: short })), 'H-COLOR-ROLE-FAINT')[0].message.includes('tick tiny (0.1% of the drawing)'));
  },
  'an accent drawn in a variant that is not the rest variant shows when chosen: no hint, and never "hidden at rest"'() {
    // A chip: idle at rest, selected (accent, large) and focus (accent ring) chosen by interaction.
    const chip = '<g id="chip" data-hsvg-kind="part" data-hsvg-role="action"><g data-hsvg-variant="idle"><rect x="0" y="0" width="60" height="30" fill="#eeeeee"/></g>'
      + '<g data-hsvg-variant="selected" display="none"><rect x="0" y="0" width="60" height="30" fill="#bf360c" data-hsvg-color="accent"/></g>'
      + '<g data-hsvg-variant="focus" display="none"><rect x="1" y="1" width="58" height="28" fill="none" stroke="#bf360c" stroke-width="2" data-hsvg-color="stroke:accent"/></g></g>';
    eq(of(run(files({ art: chip })), 'H-COLOR-ROLE-FAINT'), []);
    // The same variants with a tiny accent: hinted, and worded as variants, not as a part hidden at rest.
    const small = chip.replace('width="60" height="30" fill="#bf360c"', 'width="2" height="2" fill="#bf360c"').replace('stroke-width="2"', 'stroke-width="0.05"');
    const h = of(run(files({ art: small })), 'H-COLOR-ROLE-FAINT');
    eq(h.length, 1);
    ok(h[0].message.includes('chip only in its selected, focus variants'), h[0].message);
    ok(!h[0].message.includes('hidden at rest'), h[0].message);
  },
  'check.mjs prints hints after the count and exits 0'() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hsvg-hints-'));
    try {
      for (const [rel, v] of Object.entries(files({ bindings: thrice, art: WEAK }))) {
        fs.mkdirSync(path.dirname(path.join(dir, ...rel.split('/'))), { recursive: true });
        fs.writeFileSync(path.join(dir, ...rel.split('/')), typeof v === 'string' ? v : JSON.stringify(v, null, 2));
      }
      const c = spawnSync(process.execPath, [path.join(repo, 'engine', 'v2', 'tools', 'check.mjs'), dir], { encoding: 'utf8' });
      eq(c.status, 0, c.stdout + c.stderr);
      const lines = c.stdout.trim().split('\n');
      eq(lines[0], '0 findings');
      ok(lines.some(l => l.startsWith('H-FORMULA-REPEATED scenes/one/scene.json:')), c.stdout);
      eq(lines.at(-1), '2 hints {"H-FORMULA-REPEATED":1,"H-COLOR-ROLE-FAINT":1}');
      const j = JSON.parse(spawnSync(process.execPath, [path.join(repo, 'engine', 'v2', 'tools', 'check.mjs'), dir, '--json'], { encoding: 'utf8' }).stdout);
      eq(j.map(x => [x.code, x.level]), [['H-FORMULA-REPEATED', 'hint'], ['H-COLOR-ROLE-FAINT', 'hint']]);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  },
};
