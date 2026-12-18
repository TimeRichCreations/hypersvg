// A slider's handle and a dial's turning part move by themselves from the value (5.11, src/control-move.mjs): with no
// binding or clip track of the author on that channel, the drawing places the part as the usual binding would. An
// author's own writer wins. The checker's W-CONTROL-STILL warns only when the part is left still. The move is a page
// part (it comes with web/idle-web.mjs), so these tests give it to the drawing as that file does (useMover).
// Uses the k1 fixture (tests/k1-fixture): two dials (oven, fan) and a line slider (level, range [0, 200]).
import path from 'node:path';
import { folderSource } from '../src/load.mjs';
import { parseTransform, useMover } from '../src/drawing.mjs';
import { checkExperience } from '../check/index.mjs';
import { controlChannel, movesByItself, ownWriters, placeFor, moveControls } from '../src/control-move.mjs';
import { usesMotionPart } from '../src/on-demand.mjs';
import { playKnobs } from './k1-dial.test.mjs';
import { repo, schemas, eq, ok } from './helpers.mjs';

useMover(moveControls);

const FIXTURE = path.join(repo, 'engine', 'v2', 'tests', 'k1-fixture');
const near = (a, b, msg) => ok(Math.abs(a - b) < 1e-6, `${msg}: expected ${b}, got ${a}`);
const turnOf = (t) => { const m = parseTransform(t); return Math.atan2(m[1], m[0]) * 180 / Math.PI; };
const shiftOf = (t) => parseTransform(t)[4];
const KNOB = 'components/knob/component.json';
const LEVEL = 'components/level/component.json';
// Plays the fixture with both components edited (edit(knob, level, files)).
const play = (edit = () => {}) => playKnobs((f, knob) => { f[LEVEL] = JSON.parse(f[LEVEL]); edit(knob, f[LEVEL], f); });
const noMove = (doc, target) => { doc.bindings = doc.bindings.filter(b => b.target !== target); };
// The checker's findings for the fixture with both components edited.
async function findings(edit) {
  const src = await folderSource(FIXTURE);
  const rels = ['experience.json', KNOB, 'components/knob/knob.svg', LEVEL, 'components/level/level.svg', 'scenes/s/scene.json', 'scenes/s/s.svg'];
  const f = Object.fromEntries(rels.map(r => [r, src.read(r)]));
  f[KNOB] = JSON.parse(f[KNOB]); f[LEVEL] = JSON.parse(f[LEVEL]);
  edit(f[KNOB], f[LEVEL], f);
  const read = (rel) => (rel in f ? (typeof f[rel] === 'string' ? f[rel] : JSON.stringify(f[rel])) : null);
  return checkExperience({ read }, schemas()).diags.filter(d => d.code === 'W-CONTROL-STILL').map(d => `${d.file} ${d.message}`);
}

export const tests = {
  'the rules: channel, which controls move, the place, the author\'s writers'() {
    eq([controlChannel({ kind: 'dial' }), controlChannel({ kind: 'slider' }), controlChannel({ kind: 'slider', axis: 'y' })], ['rotate', 'translate-x', 'translate-y'], 'channels');
    ok(movesByItself({ kind: 'slider', target: 'h', value: 'v', range: [0, 10] }), 'a slider');
    ok(!movesByItself({ kind: 'slider', target: 'h', value: 'v' }), 'no range');
    ok(!movesByItself({ kind: 'button', target: 'h', value: 'v', range: [0, 10] }), 'not a slider');
    const d = { type: 'number', minimum: 10, maximum: 100 };
    eq([placeFor({ range: [0, 200] }, d, 10), placeFor({ range: [0, 200] }, d, 55), placeFor({ range: [0, 200] }, d, 100)], [0, 100, 200], 'slider places');
    eq([placeFor({ range: [-135, 135] }, { type: 'number', minimum: 0, maximum: 1 }, 0.5), placeFor({ range: [135, -135] }, { type: 'number', minimum: 0, maximum: 1 }, 0)], [0, 135], 'dial turns, either way round');
    eq([placeFor({ range: [0, 200] }, d, 500), placeFor({ range: [0, 200] }, d, -5)], [200, 0], 'held inside the bounds');
    eq([placeFor({ range: [0, 200] }, d, 'x'), placeFor({ range: [0, 200] }, { type: 'string' }, 5)], [null, null], 'not numbers');
    const doc = {
      bindings: [{ target: 'h', move: 'v', axis: 'y' }, { target: 'h', opacity: '1' }, { target: 'k', rotate: '0' }],
      clips: { c: { tracks: [{ target: 'x', channel: 'move', axis: 'x', keys: [] }, { target: 'y', channel: 'rotate', stagger: { targets: ['h'], eachMs: 10 }, keys: [] }] } },
    };
    eq(ownWriters(doc, t => t === 'h', 'translate-x'), [], 'a move on y is not x');
    eq(ownWriters(doc, t => t === 'h', 'translate-y').length, 1, 'a move on y');
    eq(ownWriters(doc, t => t === 'h', 'rotate'), [{ clip: 'c', track: 1 }], 'a staggered track');
    eq(ownWriters(doc, t => t === 'k', 'rotate'), [{ binding: doc.bindings[2], index: 2 }], 'a rotate binding');
  },
  'a dial with no binding turns its part from the value'() {
    return play((knob) => noMove(knob, 'knob')).then(({ p, d, node }) => {
      near(turnOf(node('oven', 'knob').attrs.transform), -135, 'oven at 0');
      near(turnOf(node('fan', 'knob').attrs.transform || ''), 0, 'fan at 0.5');
      ok(p.activate('s/oven', 'turn', 0.3).ok, 'activates'); d.paint();
      near(turnOf(node('oven', 'knob').attrs.transform), -135 + 0.3 * 270, 'oven at 0.3');
      ok(p.activate('s/fan', 'turn', 1).ok, 'activates'); d.paint();
      near(turnOf(node('fan', 'knob').attrs.transform), 135, 'fan at 1');
    });
  },
  'the move is a page part: without it the core drawing leaves the part; a page with a slider or dial carries it'() {
    useMover(null);
    return play((knob) => noMove(knob, 'knob')).then(({ node }) => {
      useMover(moveControls);
      near(turnOf(node('oven', 'knob').attrs.transform || ''), 0, 'the oven knob stays as drawn');
      eq([usesMotionPart([{ controls: { a: { kind: 'slider' } } }]), usesMotionPart([{}, { controls: { a: { kind: 'dial' } } }]), usesMotionPart([{ controls: { a: { kind: 'button' } } }, null])], [true, true, false]);
    }, (e) => { useMover(moveControls); throw e; });
  },
  'a slider with no binding moves its handle along the travel from the value'() {
    return play((knob, level) => noMove(level, 'handle')).then(({ p, d, node }) => {
      const h = node('level', 'handle');
      ok(!h.attrs.transform || shiftOf(h.attrs.transform) === 0, `at the start of its travel: ${h.attrs.transform}`);
      ok(p.activate('s/level', 'slide', 0.6).ok, 'activates'); d.paint();
      near(shiftOf(h.attrs.transform), 120, 'three fifths of [0, 200]');
      near(parseTransform(h.attrs.transform)[5], 0, 'only along x');
    });
  },
  'the automatic move gives what the usual binding gives'() {
    return Promise.all([play(), play((knob, level) => { noMove(knob, 'knob'); noMove(level, 'handle'); })]).then(([a, b]) => {
      for (const { p, d } of [a, b]) {
        ok(p.activate('s/oven', 'turn', 0.7).ok && p.activate('s/fan', 'turn', 0.2).ok && p.activate('s/level', 'slide', 0.4).ok, 'activates');
        d.paint();
      }
      for (const [use, id] of [['oven', 'knob'], ['fan', 'knob'], ['level', 'handle']]) {
        const ta = parseTransform(a.node(use, id).attrs.transform); const tb = parseTransform(b.node(use, id).attrs.transform);
        for (let i = 0; i < 6; i++) near(tb[i], ta[i], `${use} ${id} [${i}]`);
      }
    });
  },
  'an author\'s binding of the channel wins, even one that does not read the value'() {
    return play((knob, level) => { knob.bindings[0].rotate = '-135'; level.bindings[0].move = '7'; }).then(({ p, d, node }) => {
      ok(p.activate('s/oven', 'turn', 1).ok && p.activate('s/level', 'slide', 1).ok, 'activates'); d.paint();
      near(turnOf(node('oven', 'knob').attrs.transform), -135, 'the dial stays where its binding puts it');
      near(shiftOf(node('level', 'handle').attrs.transform), 7, 'the handle stays where its binding puts it');
    });
  },
  'a clip track on the handle\'s channel turns the automatic move off'() {
    return play((knob, level) => {
      noMove(level, 'handle');
      level.clips = { nudge: { durationMs: 200, tracks: [{ id: 'n', target: 'handle', channel: 'move', axis: 'x', keys: [[0, 0], [200, 4]] }] } };
    }).then(({ p, d, node }) => {
      ok(p.activate('s/level', 'slide', 1).ok, 'activates'); d.paint();
      const t = node('level', 'handle').attrs.transform;
      ok(!t || shiftOf(t) === 0, `left where it is drawn: ${t}`);
    });
  },
  'a held handle with no binding follows the hold, then settles on its value\'s place'() {
    return play((knob, level) => noMove(level, 'handle')).then(({ p, d, node }) => {
      const h = node('level', 'handle');
      ok(p.activate('s/level', 'slide', 0.4).ok, 'activates'); d.paint();
      near(shiftOf(h.attrs.transform), 80, 'at its value');
      d.hold(h, { addr: 's/level', axis: 'x', at: 150 }); d.paint();
      near(shiftOf(h.attrs.transform), 150, 'at the hold');
      d.hold(h, null); d.paint(); // reduced motion: the hold goes at once
      near(shiftOf(h.attrs.transform), 80, 'back at its value');
    });
  },
  'W-CONTROL-STILL: none when nothing writes the channel; one when a writer leaves the part still'() {
    return Promise.all([
      findings((knob, level) => { noMove(knob, 'knob'); noMove(level, 'handle'); }),
      findings((knob, level) => { noMove(level, 'handle'); level.clips = { nudge: { durationMs: 200, tracks: [{ id: 'n', target: 'handle', channel: 'move', axis: 'x', keys: [[0, 0], [200, 4]] }] } }; }),
      findings((knob) => { knob.bindings[0].rotate = '-135'; }),
      findings(() => {}),
    ]).then(([none, clip, constant, usual]) => {
      eq(none, [], 'the parts move by themselves');
      ok(clip.length === 1 && clip[0].includes('clip nudge writes its translate-x') && clip[0].includes('"move": "share * 200", "axis": "x"'), clip.join('; '));
      ok(constant.length === 1 && constant[0].includes('binding #0 writes its rotate without reading share'), constant.join('; '));
      eq(usual, [], 'bindings that read the value');
    });
  },
};
