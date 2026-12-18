// Idle loops run by the browser (6.7; src/idle-loops.mjs, web/idle-web.mjs). The keyframes a plain idle loop is
// handed over with must give the drawing's own pose at every moment: a small model of Web Animations (iterations,
// alternate direction, keyframe offsets and per-step CSS easing) is sampled against the script path (drawing.mjs
// clipTime and sampleKeys, then write) over several loops. Then which clips and runs are handed over, the drawing's
// hook, and the page part's clock (a stand-in for Element.animate). Last, the page part is not in the core: a page
// carries or loads it only for a clip that may run as an idle loop. The browser half is
// engine/v2/tests/browser/idle-loops-browser.mjs.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Drawing, sampleKeys, parseTransform } from '../src/drawing.mjs';
import { idlePlan, cssEasing, cssKeyframes, transformCss, handOver } from '../src/idle-loops.mjs';
import { idleLoops } from '../web/idle-web.mjs';
import { channelOf } from '../src/binding-words.mjs';
import { noIds, scene, play } from './b1a-format.test.mjs';
import { usesIdleLoops, assetUsesIdleLoops } from '../src/on-demand.mjs';
import { pack, engineSizes, bundle } from '../tools/pack.mjs';
import { FORMAT } from '../src/limits.mjs';
import { repo, eq, ok } from './helpers.mjs';

// ---------- a model of Web Animations, written apart from the drawing ----------
// CSS cubic-bezier: solve x(t) = x by Newton steps, then bisection where Newton stalls.
function bezierY([x1, y1, x2, y2], x) {
  const b = (t, a, c) => 3 * a * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + t ** 3;
  const db = (t, a, c) => 3 * a * (1 - t) ** 2 + 6 * (c - a) * t * (1 - t) + 3 * (1 - c) * t * t;
  let t = x;
  for (let i = 0; i < 12; i++) { const d = db(t, x1, x2); if (Math.abs(d) < 1e-7) break; t -= (b(t, x1, x2) - x) / d; }
  if (!(t >= 0 && t <= 1) || Math.abs(b(t, x1, x2) - x) > 1e-9) { let lo = 0; let hi = 1; for (let i = 0; i < 80; i++) { t = (lo + hi) / 2; if (b(t, x1, x2) < x) lo = t; else hi = t; } }
  return b(t, y1, y2);
}
const KEYWORDS = { ease: 'cubic-bezier(0.25, 0.1, 0.25, 1)', 'ease-in': 'cubic-bezier(0.42, 0, 1, 1)', 'ease-out': 'cubic-bezier(0, 0, 0.58, 1)', 'ease-in-out': 'cubic-bezier(0.42, 0, 0.58, 1)' };
function cssEase(e, x) {
  if (e === 'linear') return x;
  if (KEYWORDS[e]) return cssEase(KEYWORDS[e], x);
  if (e === 'steps(1, end)') return x >= 1 ? 1 : 0;
  return bezierY(/^cubic-bezier\((.*)\)$/.exec(e)[1].split(',').map(Number), x);
}
// An effect's channel values at local time ms (the animation's current time), as a browser computes them.
function modelAt(plan, effect, ms) {
  const dur = plan.durationMs; let iter; let p;
  if (ms >= plan.iterations * dur) { iter = plan.iterations - 1; p = 1; } else { iter = Math.floor(ms / dur); p = ms / dur - iter; }
  if (plan.direction === 'alternate' && iter % 2 === 1) p = 1 - p;
  const ks = effect.keyframes;
  let i = ks.length - 2;
  for (let j = 0; j < ks.length - 1; j++) if (p >= ks[j].offset && p < ks[j + 1].offset) { i = j; break; }
  const a = ks[i]; const b = ks[i + 1];
  const x = b.offset > a.offset ? (p - a.offset) / (b.offset - a.offset) : 1;
  const k = cssEase(a.easing, Math.min(1, Math.max(0, x)));
  return Object.fromEntries(Object.keys(a.channels).map(c => [c, a.channels[c] + (b.channels[c] - a.channels[c]) * k]));
}
// The script path: the drawing's clip time and each track's sample, per part and channel.
const scriptDrawing = { engine: { state: { ambient: {} } } };
function scriptAt(clip, run, now, theme) {
  const t = Drawing.prototype.clipTime.call(scriptDrawing, clip, run, now);
  const out = {};
  for (const tr of clip.tracks) {
    for (const [target, delay] of [[tr.target, 0], ...(tr.stagger?.targets || []).map((x, i) => [x, (i + 1) * tr.stagger.eachMs])]) {
      (out[target] ??= {})[channelOf(tr)] = sampleKeys(tr.keys, t - delay, (x) => x, theme);
    }
  }
  return out;
}
// Samples both over several loops (never exactly on a key, where a hold step changes) and compares every channel.
function same(clip, { speed = 1, theme = null, until = 3600 } = {}) {
  const { plan, why } = idlePlan(clip, theme);
  ok(plan, `handed over: ${why}`);
  const run = { startedAt: 250, speed };
  let n = 0;
  for (let now = 250; now < 250 + until; now += 6.37) {
    const want = scriptAt(clip, run, now, theme);
    for (const e of plan.effects) {
      const got = modelAt(plan, e, (now - run.startedAt) * speed);
      for (const [c, v] of Object.entries(got)) {
        ok(Math.abs(v - want[e.target][c]) < 1e-6, `${e.target} ${c} at ${now.toFixed(2)}: script ${want[e.target][c]}, keyframes ${v}`);
        n++;
      }
    }
  }
  return n;
}

const bob = () => ({ durationMs: 1000, loop: true, tracks: [
  { target: 'body', channel: 'move', axis: 'y', keys: [[0, 0], [400, -6, 'ease-in-out'], [1000, 0, 'ease']] },
  { target: 'body', channel: 'rotate', keys: [[0, 0], [400, 8, 'ease-in-out'], [1000, 0, 'ease']] },
  { target: 'head', channel: 'scale', keys: [[100, 1], [500, 1.1, [0.3, -0.4, 0.6, 1.5]], [900, 1, 'theme']] },
] });
const blink = () => ({ durationMs: 800, loop: 5, loopMode: 'ping-pong', tracks: [
  { target: 'eye', channel: 'opacity', keys: [[200, 1], [500, 0.2, 'hold'], [700, 0.6, 'cubic-bezier(0.1, 0.7, 1, 0.1)']] },
  { target: 'eye', channel: 'scale', axis: 'y', keys: [[0, 1], [800, 0.5, 'ease-out']] },
] });
const wave = () => ({ durationMs: 900, loop: true, tracks: [
  { target: 'a', channel: 'rotate', as: 'lean', keys: [[0, 0], [600, 10, 'ease-in']], stagger: { targets: ['b', 'c'], eachMs: 150 } },
] });

// A test experience: the tiny scene with a part that idles (pivot 10 20).
const BOB_PART = '<g id="bob" data-hsvg-kind="part" data-hsvg-pivot="10 20" data-hsvg-motion="move-y -10..10; rotate -20..20; opacity 0..1"><rect width="5" height="5"/></g>';
function idleScene(edit = () => {}) {
  const f = noIds();
  f['scenes/one/one.svg'] = f['scenes/one/one.svg'].replace('</svg>', `${BOB_PART}</svg>`);
  scene(f).clips.idle = { durationMs: 1000, loop: true, tracks: [
    { target: 'bob', channel: 'move', axis: 'y', keys: [[0, 0], [500, -6, 'ease-in-out'], [1000, 0, 'ease-in-out']] },
    { target: 'bob', channel: 'rotate', keys: [[0, 0], [500, 8, 'ease-in-out'], [1000, 0, 'ease-in-out']] },
    { target: 'bob', channel: 'opacity', keys: [[0, 1], [500, 0.6], [1000, 1]] },
  ] };
  scene(f).entry = [{ play: 'idle' }];
  edit(scene(f), f);
  return f;
}
// The drawing's hand-off as the page asks it, without the element check (no DOM here).
const handoff = (p, d) => ({
  takes(addr, cid, f, memo) {
    const doc = p.def(addr); const block = p.state.blocks[addr];
    const { plan } = handOver(doc.clips[cid], d.theme, { addr, cid, run: block.clips[cid], f, doc, block, reduced: p.state.ambient.reducedMotion, mouths: p.mouthLooks });
    if (plan) (memo.idle ??= new Map()).set(cid, { plan, f });
    return !!plan;
  },
});
// The clips a drawing handed over, per block (each block's memo of its last paint).
const idleOf = (d) => Object.fromEntries(Object.entries(d.memo).filter(([, m]) => m.idle).map(([a, m]) => [a, m.idle]));
const drawn = (p, withHandoff) => { const d = new Drawing(p); if (withHandoff) d.handoff = handoff(p, d); d.mountScene('one'); d.paint(); return d; };
const act = (p, actions) => { const r = p.transaction('test', () => p.runActions('one', actions, 'test')); ok(r.ok, JSON.stringify(r.fault)); };

// A stand-in for Element.animate: records keyframes and timing, keeps a current time, rate and play state.
function fakeElement() {
  const el = { style: {}, anims: [], setAttribute() {}, removeAttribute() {}, getAttribute() { return null; } };
  el.animate = (keyframes, timing) => {
    const a = { keyframes, timing, currentTime: 0, playbackRate: 1, playState: 'running', sets: 0, cancelled: false,
      pause() { this.playState = 'paused'; }, play() { this.playState = 'running'; }, cancel() { this.cancelled = true; this.playState = 'idle'; } };
    let t = 0; Object.defineProperty(a, 'currentTime', { get: () => t, set: (v) => { t = v; a.sets++; } });
    el.anims.push(a);
    return a;
  };
  return el;
}
// The page part over a Node drawing: the part's node gets the stand-in element; state as player-web.mjs keeps it.
function pageOf(p, { manualClock = false } = {}) {
  const state = { drawing: null, host: { paused: false }, stopped: null, destroyed: false };
  const idle = idleLoops(p, state, manualClock);
  const d = new Drawing(p); d.mountScene('one');
  const el = fakeElement();
  d.frames.one.byLocal.get('bob').dom = el;
  d.handoff = idle; state.drawing = d;
  const paint = () => { d.paint(); idle.sync(); };
  paint();
  return { state, idle, d, el, paint, anim: () => el.anims[el.anims.length - 1] };
}

const v2 = path.join(repo, 'engine', 'v2');
// The static imports a module reaches (dynamic imports are not followed), as repository paths under engine/v2.
function graph(file) {
  const seen = new Set();
  const walk = (f) => {
    if (seen.has(f)) return; seen.add(f);
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/^\s*(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm)) { const s = m[1] || m[2]; if (s.startsWith('.')) walk(path.resolve(path.dirname(f), s)); }
  };
  walk(path.join(v2, ...file.split('/')));
  return [...seen].map(f => path.relative(v2, f).split(path.sep).join('/'));
}

export const tests = {
  // ---------- the keyframes give the script path's pose ----------
  'idle loops: CSS easings are the drawing\'s easings'() {
    eq(cssEasing(undefined), 'linear'); eq(cssEasing('linear'), 'linear'); eq(cssEasing('hold'), 'steps(1, end)');
    eq(cssEasing('ease'), 'cubic-bezier(0.25,0.1,0.25,1)'); eq(cssEasing('ease-in-out'), 'cubic-bezier(0.42,0,0.58,1)'); eq(cssEasing('bounce'), 'linear'); eq(cssEasing('easeX'), 'linear'); eq(cssEasing('constructor'), 'linear');
    eq(cssEasing([0.1, 2, 0.3, -1]), 'cubic-bezier(0.1,2,0.3,-1)');
    eq(cssEasing('cubic-bezier(0.1, 0.7, 1, 0.1)'), 'cubic-bezier(0.1,0.7,1,0.1)');
    eq(cssEasing('theme', { motion: { easing: 'ease-out' } }), 'cubic-bezier(0,0,0.58,1)'); eq(cssEasing('theme'), 'linear');
    // A curve CSS refuses (an x outside 0..1, not four numbers): none.
    for (const e of [[1.2, 0, 0.5, 1], [0.2, 0, -0.1, 1], 'cubic-bezier(0.1, 0.7, 1.5, 0.1)', 'cubic-bezier(0.1, 0.7)', [0.1, 'a', 0.3, 1]]) eq(cssEasing(e), null, JSON.stringify(e));
  },
  'idle loops: a clip with a curve CSS refuses stays on the script path'() {
    const why = (e) => { const c = bob(); c.tracks[0].keys[1][2] = e; c.tracks[1].keys[1][2] = e; return idlePlan(c).why; };
    eq(why([0.3, 0, 0.6, 1]), undefined);
    eq(why([1.2, 0, 0.5, 1]), 'easing'); eq(why('cubic-bezier(0.1, 0.7, -0.5, 0.1)'), 'easing'); eq(why('cubic-bezier(0.1, 0.7)'), 'easing');
    eq(idlePlan(bob(), { motion: { easing: [0.5, 0, 2, 1] } }).why, 'easing', 'the theme\'s easing, refused');
  },
  'idle loops: keys past the clip\'s end (late keys, stagger delays) stop where the script path stops'() {
    // A late last key cut in a Bézier step, in a hold step and in a linear step; a delay longer than the clip.
    same({ durationMs: 1000, loop: true, tracks: [{ target: 'a', channel: 'rotate', keys: [[0, 0], [600, 20, 'ease-in'], [1500, -40, 'ease-out']] }] });
    same({ durationMs: 1000, loop: 4, loopMode: 'ping-pong', tracks: [{ target: 'a', channel: 'opacity', keys: [[0, 1], [1400, 0.2, 'hold']] }] }, { until: 5000 });
    same({ durationMs: 1000, loop: true, tracks: [{ target: 'a', channel: 'scale', keys: [[100, 1], [1300, 2]] }] });
    same({ durationMs: 800, loop: true, tracks: [{ target: 'a', channel: 'move', axis: 'x', keys: [[0, 0], [800, 30, [0.7, -0.6, 0.2, 1.8]]], stagger: { targets: ['b', 'c', 'd', 'e', 'f'], eachMs: 190 } }] });
    const { plan } = idlePlan({ durationMs: 800, loop: true, tracks: [{ target: 'a', channel: 'opacity', keys: [[0, 0], [400, 1]], stagger: { targets: ['b'], eachMs: 900 } }] });
    eq(plan.effects[1].keyframes.map(k => [k.offset, k.channels.opacity]), [[0, 0], [1, 0]], 'b never starts');
  },
  'idle loops: the showcase clips with staggered keys (honeybee vapour, party card twinkle) match the script path'() {
    const clipOf = (file, id) => JSON.parse(fs.readFileSync(path.join(repo, ...file.split('/')), 'utf8')).clips[id];
    if (!fs.existsSync(path.join(repo, 'examples', '2.0-showcase', 'honeybee'))) return; // the showcase, where it is here (not in the lean base)
    for (const [file, id] of [['examples/2.0-showcase/honeybee/scenes/s8/scene.json', 'vapour'], ['examples/2.0-showcase/party-card/scenes/envelope/scene.json', 'twinkle']]) {
      const clip = clipOf(file, id);
      ok(clip?.tracks.some(t => t.stagger), `${id} is staggered`);
      ok(same(clip, { until: 3 * clip.durationMs }) > 500, id);
    }
  },
  'idle loops: a bob (move, rotate and scale, named and custom easings, the theme\'s) matches the script path over four loops'() {
    ok(same(bob(), { theme: { motion: { easing: 'ease-out' } } }) > 1000, 'sampled');
  },
  'idle loops: a ping-pong count with a hold step and a late first key matches, through its end (fill forwards)'() {
    same(blink(), { until: 5000 });
    const { plan } = idlePlan(blink());
    eq([plan.iterations, plan.direction, plan.fill], [5, 'alternate', 'forwards']);
  },
  'idle loops: staggered copies hold their first key through their delay and match'() {
    same(wave());
    const { plan } = idlePlan(wave());
    eq(plan.effects.map(e => [e.target, e.keyframes[0].offset, e.keyframes[1].offset]), [['a', 0, 600 / 900], ['b', 0, 150 / 900], ['c', 0, 300 / 900]]);
  },
  'idle loops: at another speed the animation time is clip time and the poses match'() {
    same(bob(), { speed: 1.7 }); same(wave(), { speed: 0.4 });
  },
  'idle loops: the CSS transform is the matrix the drawing writes, pivot included'() {
    const d = Object.create(Drawing.prototype); d.batch = null; d.faults = [];
    const css = (s) => parseTransform(s.replace(/px|deg/g, '').replace(/,/g, ' '));
    for (const ch of [{ 'translate-y': -4.25, rotate: 7.5 }, { scale: 1.08 }, { 'scale-y': 0.7, skew: -12, 'translate-x': 3 }, {}]) {
      const n = { name: 'g', attrs: { 'data-hsvg-pivot': '10 20' }, attrOrder: ['data-hsvg-pivot'], base: {}, children: [] };
      d.write(n, ch);
      const want = parseTransform(n.attrs.transform); const got = css(transformCss(ch, [10, 20]));
      ok(want.every((v, i) => Math.abs(v - got[i]) < 1e-5), `${JSON.stringify(ch)}: ${n.attrs.transform} vs ${transformCss(ch, [10, 20])}`);
    }
    const { plan } = idlePlan(blink());
    const kf = cssKeyframes(plan.effects.find(e => e.property === 'opacity'), [0, 0]);
    eq(kf[0], { offset: 0, easing: 'linear', opacity: '1' });
    ok(cssKeyframes(plan.effects.find(e => e.property === 'transform'), [1, 2])[0].transform.startsWith('translate(0px, 0px) translate(1px, 2px) rotate(0deg)'), 'every function written');
  },

  // ---------- which clips are handed over ----------
  'idle loops: a clip that does not loop, has markers, a formula key, a colour, mirrors or mixes keys on one part stays on the script path'() {
    const why = (edit) => { const c = bob(); edit(c); return idlePlan(c).why; };
    eq(why(() => {}), undefined);
    eq(why(c => { delete c.loop; }), 'loop');
    eq(why(c => { c.loop = 1; }), 'loop');
    eq(why(c => { c.markers = [{ id: 'top', atMs: 400, event: 'top' }]; }), 'markers');
    eq(why(c => { c.tracks[0].keys[1][1] = 'lift'; }), 'value');
    eq(why(c => { c.tracks.push({ target: 'body', channel: 'color', as: 'fill', keys: [[0, "'#000000'"], [1000, "'#ffffff'"]] }); }), 'channel');
    eq(why(c => { c.tracks.push({ target: 'body', channel: 'variant', keys: [[0, "'a'"], [500, "'b'"]] }); }), 'channel');
    eq(why(c => { c.tracks[2].keys[1][1] = -1; }), 'value');
    eq(why(c => { c.tracks[1].keys[1][2] = 'ease'; }), 'keys');
    eq(why(c => { c.tracks[1].keys[1][0] = 450; }), 'keys');
    eq(why(c => { c.tracks[1].keys[2][1] = -3; }), undefined, 'a negative rotate is no mirror');
    // a move and an opacity on one part need not share keys: two properties
    eq(why(c => { c.tracks.push({ target: 'body', channel: 'opacity', keys: [[0, 1], [300, 0.5]] }); }), undefined);
  },
  'idle loops: a step cut where its curve is back at the start stays on the script path'() {
    // The clip ends halfway through a step whose curve dips and comes back to 0 there: no CSS curve fits that part.
    const k = -1 / 6;
    const cut = { durationMs: 1000, loop: true, tracks: [{ target: 'bob', channel: 'move', axis: 'x', keys: [[0, 0], [2000, 10, [0.5, k, 0.5, k]]] }] };
    eq(idlePlan(cut, null).why, 'easing');
    const plain = { ...cut, tracks: [{ ...cut.tracks[0], keys: [[0, 0], [2000, 10, 'ease-in-out']] }] };
    ok(idlePlan(plain, null).plan, 'a curve that has moved by then still goes to the browser');
  },
  'idle loops: a run that is kept, ended or reduced, physics, another clip or a mouth on its parts stays on the script path'() {
    const p = play(idleScene()); const d = drawn(p, false);
    const f = d.frames.one; const doc = p.def('one'); const clip = doc.clips.idle; const block = p.state.blocks.one;
    const at = (o = {}) => { const r = handOver(o.clip || clip, null, { addr: 'one', cid: 'idle', run: block.clips.idle, f, doc, block, ...o }); return r.plan ? null : r.why; };
    eq(at(), null);
    eq(at({ run: { startedAt: 0, keptAt: 5 } }), 'run');
    eq(at({ run: { startedAt: 0, ended: true } }), 'run');
    eq(at({ run: { startedAt: 0, dropped: ['bob|rotate'] } }), 'run');
    eq(at({ reduced: true }), 'reduced');
    eq(at({ reduced: true, clip: { ...clip, reducedMotion: 'keep' } }), null);
    eq(at({ block: { ...block, physics: { bodies: { x: {} } } } }), 'physics');
    eq(at({ doc: { ...doc, clips: { ...doc.clips, nod: { tracks: [{ target: 'bob', channel: 'rotate', keys: [[0, 0]] }] } } }, block: { ...block, clips: { ...block.clips, nod: {} } } }), 'clip');
    eq(at({ mouths: [{ address: 'one', target: 'bob' }] }), 'mouth');
    eq(at({ mouths: [{ address: 'other', target: 'bob' }] }), null);
    eq(at({ clip: { ...clip, loop: false } }), 'loop');
  },
  'idle loops: a part a binding writes, a slider names, a follow holds, or that is drawn with a transform stays on the script path'() {
    const p = play(idleScene()); const d = drawn(p, false);
    const f = d.frames.one; const doc = p.def('one'); const block = p.state.blocks.one;
    const at = (o = {}) => { const r = handOver(doc.clips.idle, null, { addr: 'one', cid: 'idle', run: block.clips.idle, f, doc, block, ...o }); return r.plan ? null : r.why; };
    eq(at(), null);
    eq(at({ doc: { ...doc, bindings: [...doc.bindings, { target: 'bob', opacity: '0.5' }] } }), 'binding');
    eq(at({ doc: { ...doc, controls: { s: { kind: 'slider', target: 'go', handle: 'bob', value: 'score' } } } }), 'control');
    eq(at({ doc: { ...doc, controls: { b: { kind: 'button', target: 'bob' } } } }), null);
    eq(at({ doc: { ...doc, bindings: [...doc.bindings, { target: 'go', text: "'bobble'" }] } }), null, 'an id that only starts the same is another part');
    f.byLocal.get('bob').base.transform = 'translate(1 2)'; eq(at(), 'part'); delete f.byLocal.get('bob').base.transform;
    f.byLocal.get('go').attrs['data-hsvg-follow'] = f.byLocal.get('bob').attrs.id;
    eq(at(), 'follow');
  },

  // ---------- the drawing's hook ----------
  'idle loops: a handed-over loop is not painted from script and does not keep the page painting'() {
    const p = play(idleScene());
    const script = drawn(p, false); const handed = drawn(p, true);
    const node = (d) => d.frames.one.byLocal.get('bob');
    ok(script.live.has('one'), 'the script path reads time');
    ok(!handed.live.has('one'), 'handed over: the block does not read time');
    eq([...idleOf(handed).one.keys()], ['idle']);
    p.advance(250); script.paint(); handed.paint();
    ok(node(script).attrs.transform, 'script path moved it');
    eq(node(handed).attrs.transform, undefined);
    eq(node(handed).attrs.opacity, undefined);
    // a non-full paint keeps the hand-over of a block it does not evaluate
    handed.paint(new Set()); eq(Object.keys(idleOf(handed)), ['one']);
  },
  'idle loops: reduced motion, stop with keep and stop give the clip back with the script path\'s pose'() {
    for (const [what, step] of [['reduced', (p) => ok(p.motion(true).ok)], ['keep', (p) => act(p, [{ stop: 'idle', keep: true }])], ['stop', (p) => act(p, [{ stop: 'idle' }])]]) {
      const p = play(idleScene()); const q = play(idleScene());
      const script = drawn(p, false); const handed = drawn(q, true);
      p.advance(320); q.advance(320); step(p); step(q); script.paint(); handed.paint();
      eq(Object.keys(idleOf(handed)), [], what);
      eq(handed.frames.one.byLocal.get('bob').attrs.transform, script.frames.one.byLocal.get('bob').attrs.transform, what);
      eq(handed.frames.one.byLocal.get('bob').attrs.opacity, script.frames.one.byLocal.get('bob').attrs.opacity, what);
    }
  },

  // ---------- the page part (Element.animate stood in) ----------
  'idle loops: two parts that both move each keep their own animation'() {
    const p = play(idleScene((sc, f) => {
      f['scenes/one/one.svg'] = f['scenes/one/one.svg'].replace('</svg>', `${BOB_PART.replace('id="bob"', 'id="hop"')}</svg>`);
      sc.clips.idle.tracks.push({ target: 'hop', channel: 'rotate', keys: [[0, 0], [500, -8, 'ease-in-out'], [1000, 0, 'ease-in-out']] });
    }));
    const pg = pageOf(p);
    const hop = fakeElement(); pg.d.frames.one.byLocal.get('hop').dom = hop;
    pg.paint();
    eq(pg.idle.playing(), ['one|idle|bob|opacity', 'one|idle|bob|transform', 'one|idle|hop|transform']);
    eq(hop.anims.filter(a => !a.cancelled).length, 1, 'the second part has its own animation');
    p.advance(250); pg.idle.sync();
    ok([...pg.el.anims, ...hop.anims].filter(a => !a.cancelled).every(a => a.currentTime === 250 && a.playState === 'running'), 'each one follows the clip');
  },
  'idle loops: a drawing painted before the page part sees it is handed over at its first sync, with no clock tick'() {
    // As player-web.mjs: the first scene is painted before the page parts exist; then each part syncs once.
    const p = play(idleScene());
    const d = new Drawing(p); d.mountScene('one');
    const el = fakeElement(); d.frames.one.byLocal.get('bob').dom = el;
    const state = { drawing: d, host: { paused: false }, stopped: null, destroyed: false };
    state.repaint = () => d.paint(p.takeDirty());
    d.paint(p.takeDirty());
    eq(idleOf(d), {}, 'painted from script');
    const idle = idleLoops(p, state, true);
    idle.sync();
    eq(idle.playing(), ['one|idle|bob|opacity', 'one|idle|bob|transform'], 'handed over without waiting for time to move');
    eq(d.handoff, idle);
    const before = el.anims.length; idle.sync(); eq(el.anims.length, before, 'painted again once per drawing');
  },
  'idle loops: the page starts one animation per property with the plan\'s keyframes and timing'() {
    const p = play(idleScene()); const pg = pageOf(p);
    eq(pg.el.anims.length, 2);
    eq(pg.idle.playing(), ['one|idle|bob|opacity', 'one|idle|bob|transform']);
    const a = pg.el.anims.find(x => x.keyframes[0].transform);
    eq([a.timing.duration, a.timing.iterations, a.timing.direction, a.timing.fill], [1000, Infinity, 'normal', 'none']);
    eq(a.keyframes.map(k => [k.offset, k.easing]), [[0, 'cubic-bezier(0.42,0,0.58,1)'], [0.5, 'cubic-bezier(0.42,0,0.58,1)'], [1, 'linear']]);
    eq(a.keyframes[0].transform, 'translate(0px, 0px) translate(10px, 20px) rotate(0deg) skewX(0deg) scale(1, 1) translate(-10px, -20px)');
    ok(pg.el.anims.every(x => x.playState === 'running'), 'running');
  },
  'idle loops: time follows the engine: drift is corrected, a manual clock and a host pause hold it, a block clock sets the rate'() {
    const p = play(idleScene()); const pg = pageOf(p); const a = pg.anim();
    p.advance(16); pg.idle.sync(); const sets = a.sets;
    a.currentTime = 30; const s2 = a.sets; p.advance(16); pg.idle.sync(); eq(a.sets, s2, 'within a frame: left alone');
    a.currentTime = 500; p.advance(16); pg.idle.sync(); eq(a.currentTime, 48, 'drifted: set to clip time');
    ok(sets >= 1, 'set at start');
    pg.state.host.paused = true; p.advance(100); pg.idle.sync(); eq([a.playState, a.currentTime], ['paused', 148]);
    pg.state.host.paused = false; pg.idle.sync(); eq(a.playState, 'running');
    const m = play(idleScene()); const mp = pageOf(m, { manualClock: true }); const b = mp.anim();
    m.advance(333); mp.idle.sync(); eq([b.playState, b.currentTime], ['paused', 333]);
    p.clockRates = () => new Map([['one', 0.5]]); pg.idle.sync(); eq(a.playbackRate, 0.5);
    p.clockRates = () => new Map([['one', 0]]); pg.idle.sync(); eq(a.playState, 'paused');
  },
  'idle loops: stop with keep cancels the animation and the script path shows the kept pose; freeze and destroy'() {
    const p = play(idleScene()); const pg = pageOf(p);
    p.advance(320); act(p, [{ stop: 'idle', keep: true }]); pg.paint();
    ok(pg.el.anims.every(a => a.cancelled), 'cancelled'); eq(pg.idle.playing(), []);
    ok(pg.d.frames.one.byLocal.get('bob').attrs.transform, 'kept pose written');
    act(p, [{ play: 'idle' }]); pg.paint(); eq(pg.idle.playing().length, 2);
    pg.idle.freeze(); ok(pg.el.anims.slice(-2).every(a => a.playState === 'paused'), 'frozen');
    pg.state.destroyed = true; pg.idle.destroy(); ok(pg.el.anims.every(a => a.cancelled), 'destroyed');
  },
  'idle loops: without Element.animate nothing is handed over'() {
    const p = play(idleScene()); const pg = pageOf(p);
    delete pg.el.animate; pg.d.paint(); pg.idle.sync();
    ok(pg.d.live.has('one'), 'script path'); eq(pg.idle.playing(), []);
  },

  // ---------- the page part only where it is used (as sound) ----------
  'idle loops: a document may run an idle loop only with a looping clip of plain tracks; every clip the plan takes counts'() {
    for (const c of [bob(), blink(), wave(), scene(idleScene()).clips.idle]) {
      ok(idlePlan(c).plan, 'the plan takes it'); eq(usesIdleLoops([{}, { clips: { c } }]), true);
    }
    const one = (edit) => { const c = bob(); edit(c); return usesIdleLoops([{ clips: { c } }]); };
    eq(one(c => { delete c.loop; }), false, 'no loop');
    eq(one(c => { c.loop = 1; }), false, 'one pass');
    eq(one(c => { c.markers = [{ id: 'top', atMs: 400, event: 'top' }]; }), false, 'markers');
    eq(one(c => { c.tracks[0].keys[1][1] = 'lift'; }), false, 'a formula key');
    eq(one(c => { c.tracks.push({ target: 'body', channel: 'variant', keys: [[0, "'a'"]] }); }), false, 'a variant track');
    eq(usesIdleLoops([{}, { clips: {} }, null, { clips: { x: 3 } }]), false);
    eq(assetUsesIdleLoops({ 'experience.json': '{}', 'scenes/a/a.json': JSON.stringify({ clips: { c: bob() } }), 'a.svg': '<svg/>' }), true);
    eq(assetUsesIdleLoops({ 'experience.json': '{', 'a.svg': '<svg/>' }), false, 'a file that does not parse');
  },
  'idle loops: the core carries no idle-loop code, only the hook; the idle code is its own row under the capability limit'() {
    const s = engineSizes();
    const core = bundle(path.join(v2, 'web', 'packed-entry.mjs')).files;
    ok(!core.includes('engine/v2/web/idle-web.mjs') && !core.includes('engine/v2/src/idle-loops.mjs') && !core.includes('engine/v2/src/control-move.mjs'), 'no idle or control-move code in the core');
    ok(s.idle && s.idle.gzip9 > 1000 && s.idle.gzip9 <= FORMAT.capabilityBundleBytes, `the idle row: ${JSON.stringify(s.idle)}`);
    ok(s.core.gzip9 <= FORMAT.coreBundleBytes, `core ${s.core.gzip9} is over coreBundleBytes`);
    eq(engineSizes([], [], { idle: false }).idle, undefined, 'no row for a page without an idle loop');
  },
  async 'idle loops: a packed page carries the idle code only when a clip may run as an idle loop, or it has a slider or dial'() {
    const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'idle-'));
    const plain = await pack(path.join(v2, 'tests', 'pack-fixture'), temp());
    const idler = await pack(path.join(v2, 'tests', 'browser', 'idle-fixture'), temp());
    const slider = await pack(path.join(v2, 'tests', 'k2f-fixture'), temp()); // the lamp's slider, no idle loop
    eq([plain.idle, idler.idle, slider.idle], [false, true, true]);
    ok(!plain.files.includes('engine/v2/web/idle-web.mjs') && idler.files.includes('engine/v2/web/idle-web.mjs') && idler.files.includes('engine/v2/src/idle-loops.mjs'), 'the module lists');
    ok(slider.files.includes('engine/v2/src/control-move.mjs') && !plain.files.includes('engine/v2/src/control-move.mjs'), 'the control move comes with it');
  },
  'idle loops: the player imports no idle code; the synchronous mounts do; the lean entry and the dev player load it by a dynamic import'() {
    ok(!graph('web/player-web.mjs').includes('web/idle-web.mjs'), 'player-web.mjs');
    ok(!graph('web/mount-checked.mjs').includes('web/idle-web.mjs'), 'mount-checked.mjs');
    ok(!graph('web/asset-lean.mjs').includes('web/idle-web.mjs'), 'asset-lean.mjs');
    ok(graph('web/mount-web.mjs').includes('web/idle-web.mjs'), 'mount-web.mjs');
    ok(graph('web/asset-web.mjs').includes('web/idle-web.mjs'), 'asset-web.mjs');
    ok(/import\('\.\/idle-web\.mjs'\)/.test(fs.readFileSync(path.join(v2, 'web', 'asset-lean.mjs'), 'utf8')), 'asset-lean.mjs imports it on demand');
    ok(/import\('\.\/idle-web\.mjs'\)/.test(fs.readFileSync(path.join(v2, 'web', 'player-web.mjs'), 'utf8')), 'the dev player (boot, unchecked) loads it');
  },
};
