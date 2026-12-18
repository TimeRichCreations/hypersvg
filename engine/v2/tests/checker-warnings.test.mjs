// Five checker warnings, each with a drawing or document that passes and one that warns:
// - W-MOTION-BOUNDS (6.2.1): a part's motion carries it past the stage or a clip above it (check/motion.mjs);
// - W-BLUR-MOVING (6.2.1): a blur filter on or inside a part that moves (check/filters.mjs);
// - W-ACTIVE-AMBIGUOUS (5.14): active() reads a name that two machines hold (check/machines.mjs);
// - W-TIMER-FAST (5.14): a machine timer that comes round again in under 50 ms (check/machines.mjs);
// - W-IDLE-JUMP (6.7): a looping entry clip whose first frame moves a part away from its drawn pose (check/motion.mjs).
// W-MOTION-BOUNDS, W-BLUR-MOVING and W-IDLE-JUMP are review findings (check.mjs --review); the other two are always
// on. Warnings never fail a check. Beside them, an error the same family checks: a cubic-bezier() easing outside its
// bounds (E-RANGE, 6.7, check/motion.mjs).
import { checkExperience } from '../check/index.mjs';
import { motionOutside, motionReach, idleJumps, entryClips, badCurves } from '../check/motion.mjs';
import { blurOnMovers } from '../check/filters.mjs';
import { ambiguousActive, fastTimers } from '../check/machines.mjs';
import { parseXml } from '../schema/xml.mjs';
import { schemas, eq, ok, mapSource } from './helpers.mjs';
import { base } from './check-refs.test.mjs';

const svg = (body, kind = 'screen', vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" data-hsvg-version="2.0"${kind ? ` data-hsvg-kind="${kind}"` : ''}><title>t</title>${body}</svg>`;
const outside = (body, kind) => motionOutside(parseXml(svg(body, kind))).map(p => `${p.id} ${p.where} ${p.edges.map(e => e.edge).join(',')}`);
const blurred = (body) => blurOnMovers(parseXml(svg(body))).map(b => `${b.id ?? b.tag} in ${b.mover}`);

// The base experience with its scene drawn well inside the stage, so the review findings stay quiet.
const KEEP = '<g id="badge-spot" data-hsvg-kind="part" data-hsvg-slot="badge-spot"/><g id="mouth" data-hsvg-kind="part" data-hsvg-pivot="50 50"><g data-hsvg-variant="closed"><rect x="40" y="40" width="5" height="5"/></g><g data-hsvg-variant="open" display="none"><rect x="40" y="40" width="6" height="6"/></g></g>';
const GO = '<rect id="go" data-hsvg-kind="part" data-hsvg-pivot="45 45" data-hsvg-motion="rotate -90..90" x="40" y="40" width="10" height="10"/>';
function withDrawing(body) { const f = base(); f['scenes/one/one.svg'] = svg(GO + KEEP + body); return f; }
const found = (f, code, review = true) => {
  const r = checkExperience(mapSource(f), schemas(), { review });
  return r.diags.filter(d => d.code === code).map(d => `${d.file} ${d.path}`);
};

export const tests = {
  // ---- W-MOTION-BOUNDS ----
  'W-MOTION-BOUNDS: a part that moves inside the stage passes; one that slides partly past an edge warns'() {
    eq(outside('<g id="card" data-hsvg-kind="part" data-hsvg-motion="move-x 0..30"><rect x="20" y="20" width="20" height="20"/></g>'), [], 'inside');
    eq(outside('<g id="card" data-hsvg-kind="part" data-hsvg-motion="move-x 0..60"><rect x="20" y="20" width="30" height="20"/></g>'), ['card the viewBox right'], 'cut at the right');
    eq(outside('<g id="arm" data-hsvg-kind="part" data-hsvg-pivot="50 10" data-hsvg-motion="rotate -90..90"><rect x="48" y="10" width="4" height="60"/></g>'), ['arm the viewBox left,right'], 'a long arm swings out');
  },
  'W-MOTION-BOUNDS: the motion of the parts above counts; a part under a reported one is not reported again'() {
    eq(outside('<g id="hat" data-hsvg-kind="part" data-hsvg-motion="move-y -6..0"><rect x="40" y="10" width="10" height="20"/></g>'), [], 'the hat alone');
    eq(outside('<g id="body" data-hsvg-kind="part" data-hsvg-motion="move-y -9..0"><rect x="40" y="20" width="10" height="40"/><g id="hat" data-hsvg-kind="part" data-hsvg-motion="move-y -6..0"><rect x="40" y="10" width="10" height="20"/></g></g>'), ['hat the viewBox top'], 'the hat rides on the body');
    eq(outside('<g id="body" data-hsvg-kind="part" data-hsvg-motion="move-y -20..0"><rect x="40" y="20" width="10" height="40"/><g id="hat" data-hsvg-kind="part" data-hsvg-motion="move-y -2..0"><rect x="40" y="10" width="10" height="20"/></g></g>'), ['body the viewBox top'], 'one finding');
  },
  'W-MOTION-BOUNDS: a bleed, a scrolling strip, an exit and a component box are not judged'() {
    eq(outside('<g id="sky" data-hsvg-kind="part" data-hsvg-motion="move-x -200..0"><rect x="-10" y="0" width="300" height="40"/></g>'), [], 'a strip wider than the stage');
    eq(outside('<g id="leaf" data-hsvg-kind="part" data-hsvg-motion="move-y 0..200"><rect x="40" y="10" width="10" height="10"/></g>'), [], 'it falls away whole');
    eq(outside('<g id="lid" data-hsvg-kind="part" data-hsvg-motion="move-y -10..0"><rect x="0" y="0" width="50" height="10"/></g>', null), [], 'a component may draw past its box');
    eq(outside('<g id="wheel" data-hsvg-kind="part" data-hsvg-pivot="50 50" data-hsvg-motion="rotate *"><circle cx="50" cy="50" r="40"/></g>'), [], 'a wheel spins in its circle');
  },
  'W-MOTION-BOUNDS: a clip on a group above is a frame too'() {
    const clip = '<defs><clipPath id="window"><rect x="20" y="20" width="40" height="40"/></clipPath></defs>';
    eq(outside(`${clip}<g clip-path="url(#window)"><g id="pupil" data-hsvg-kind="part" data-hsvg-motion="move-x -5..5"><circle cx="40" cy="40" r="5"/></g></g>`), [], 'stays in the window');
    eq(outside(`${clip}<g clip-path="url(#window)"><g id="pupil" data-hsvg-kind="part" data-hsvg-motion="move-x -5..20"><circle cx="40" cy="40" r="5"/></g></g>`), ['pupil the clip of <g> right'], 'cut by the window');
  },
  'W-MOTION-BOUNDS: a part that slides along a tilted group is judged along the tilt'() {
    // A long slide inside a group turned 3 degrees: far off the sides it is high or low, but never in view there.
    const strip = '<g id="car" data-hsvg-kind="part" data-hsvg-motion="move-x -2000..2000"><rect x="40" y="45" width="20" height="10"/></g>';
    eq(outside(`<g transform="rotate(3 50 50)">${strip}</g>`), [], 'a turned group');
    eq(outside(`<g id="road" data-hsvg-kind="part" data-hsvg-pivot="50 50" data-hsvg-motion="rotate -3..3">${strip}</g>`), [], 'a group that tilts');
    eq(outside('<g transform="rotate(3 50 50)"><g id="car" data-hsvg-kind="part" data-hsvg-motion="move-x -2000..2000; move-y -50..0"><rect x="40" y="45" width="20" height="10"/></g></g>'), ['car the viewBox top'], 'a jump past the top still counts');
  },
  'W-MOTION-BOUNDS: a small cut of a large part is not judged'() {
    eq(outside('<g id="cloud" data-hsvg-kind="part" data-hsvg-motion="move-x 0..15"><rect x="10" y="10" width="80" height="20"/></g>'), [], '5 of 80 wide');
    eq(outside('<g id="cloud" data-hsvg-kind="part" data-hsvg-motion="move-x 0..25"><rect x="10" y="10" width="80" height="20"/></g>'), ['cloud the viewBox right'], '15 of 80 wide');
  },
  'W-MOTION-BOUNDS: a range counts as far as the block\'s writers use it'() {
    const art = parseXml(svg('<g id="card" data-hsvg-kind="part" data-hsvg-motion="move-x 0..60; rotate -10..10"><rect x="20" y="20" width="30" height="20"/></g>'));
    const track = (keys) => ({ id: 'slide', target: 'card', channel: 'move', axis: 'x', keys });
    const judged = (doc) => motionOutside(art, motionReach(doc)).map(p => `${p.id} ${p.edges.map(e => e.edge).join(',')}`);
    eq(judged({}), [], 'nothing moves it: the range is unused room');
    eq(judged({ clips: { go: { durationMs: 500, tracks: [track([[0, 0], [500, 10]])] } } }), [], 'the clip slides it 10');
    eq(judged({ clips: { go: { durationMs: 500, tracks: [track([[0, 0], [500, 60]])] } } }), ['card right'], 'the clip slides it 60');
    eq(judged({ bindings: [{ id: 'b', target: 'card', move: 'clamp(score * 10, 0, 60)', axis: 'x' }] }), ['card right'], 'a formula may use the whole range');
    eq(judged({ controls: { drag: { kind: 'drag', target: 'card' } } }), ['card right'], 'a control names it');
    eq(judged({ on: { kick: [{ id: 'k', actions: [{ id: 'a', call: 'physics.kick', with: { body: "'card'" } }] }] } }), ['card right'], 'named in quotes in a formula');
    eq(judged({ bindings: [{ id: 'b', target: 'card', color: "'#ff0000'", as: 'fill' }], values: { who: { type: 'string', initial: 'card', enum: ['card'] } }, about: { title: 'A card slides' } }), [], 'a colour, a value and words do not move it');
    const r = motionReach({ clips: { go: { durationMs: 500, tracks: [track([[0, 5], [500, 30]]), { id: 't', target: 'card', channel: 'rotate', keys: [[0, 0], [500, 'tilt']] }] } } })('card');
    eq([...r].map(([k, v]) => `${k} ${v === 'any' ? v : `${v.lo}..${v.hi}`}`), ['move-x 0..30', 'rotate any'], 'keys and the drawn pose; a formula key');
  },
  'W-MOTION-BOUNDS is a review finding of the checker, a warning that never fails the check'() {
    const bad = withDrawing('<g id="card" data-hsvg-kind="part" data-hsvg-motion="move-x 0..20"><rect x="60" y="70" width="30" height="20"/></g>');
    bad['scenes/one/scene.json'].clips.slide = { durationMs: 500, tracks: [{ id: 'card-slide', target: 'card', channel: 'move', axis: 'x', keys: [[0, 0], [500, 20]] }] };
    eq(found(withDrawing(''), 'W-MOTION-BOUNDS'), [], 'passes');
    eq(found(bad, 'W-MOTION-BOUNDS'), ['scenes/one/one.svg card'], 'warns');
    eq(found(bad, 'W-MOTION-BOUNDS', false), [], 'only with --review');
    ok(checkExperience(mapSource(bad), schemas(), { review: true }).diags.every(d => !d.code.startsWith('E-')), 'no error');
  },

  // ---- W-BLUR-MOVING ----
  'W-BLUR-MOVING: a blur on a still part passes; a blur inside a moving part warns'() {
    const f = '<defs><filter id="soft"><feGaussianBlur stdDeviation="3"/></filter><filter id="tint"><feColorMatrix type="saturate" values="0.5"/></filter></defs>';
    eq(blurred(`${f}<ellipse id="shadow" filter="url(#soft)" cx="50" cy="90" rx="20" ry="4"/><g id="ball" data-hsvg-kind="part" data-hsvg-motion="move-y -40..0"><circle cx="50" cy="70" r="10"/></g>`), [], 'the shadow stays still');
    eq(blurred(`${f}<g id="ball" data-hsvg-kind="part" data-hsvg-motion="move-y -40..0"><ellipse id="shadow" filter="url(#soft)" cx="50" cy="90" rx="20" ry="4"/><circle cx="50" cy="70" r="10"/></g>`), ['shadow in ball'], 'the shadow moves with the ball');
    eq(blurred(`${f}<g id="ball" data-hsvg-kind="part" data-hsvg-motion="move-y -40..0" style="filter: blur(2px)"><circle cx="50" cy="70" r="10"/></g>`), ['ball in ball'], 'a CSS blur on the part');
    eq(blurred(`${f}<g id="ball" data-hsvg-kind="part" data-hsvg-motion="move-y -40..0"><circle filter="url(#tint)" cx="50" cy="70" r="10"/></g>`), [], 'a filter without blur');
    eq(blurred(`${f}<g id="ghost" data-hsvg-kind="part" data-hsvg-motion="opacity 0..1"><circle filter="url(#soft)" cx="50" cy="70" r="10"/></g>`), [], 'fading alone is not moving');
  },
  'W-BLUR-MOVING: a nudge too small to see as motion is not counted'() {
    const f = '<defs><filter id="soft"><feGaussianBlur stdDeviation="3"/></filter></defs>';
    const on = (motion) => blurred(`${f}<g id="ball" data-hsvg-kind="part" data-hsvg-motion="${motion}"><circle filter="url(#soft)" cx="50" cy="70" r="10"/></g>`);
    eq(on('move-y -0.5..0.5; rotate -2..2; scale 1..1.04'), [], 'a press nudge: 1 of 100, 4 degrees, 0.04');
    eq(on('move-y -2..2'), ['circle in ball'], '4 of 100');
    eq(on('rotate -3..3'), ['circle in ball'], '6 degrees');
    eq(on('scale 1..1.1'), ['circle in ball'], 'grows a tenth');
    eq(blurred(`${f}<g id="hop" data-hsvg-kind="part" data-hsvg-motion="move-y -40..0"><g id="ball" data-hsvg-kind="part" data-hsvg-motion="move-y -0.5..0.5"><circle filter="url(#soft)" cx="50" cy="70" r="10"/></g></g>`), ['circle in hop'], 'a nudge inside a part that moves');
  },
  'W-BLUR-MOVING: a follower moves with its leader'() {
    const f = '<defs><filter id="soft"><feDropShadow dx="0" dy="2"/></filter></defs>';
    eq(blurred(`${f}<g id="owl" data-hsvg-kind="part" data-hsvg-motion="move-y -20..0"><rect width="10" height="10"/></g><g id="glow" data-hsvg-kind="part" data-hsvg-follow="owl"><circle filter="url(#soft)" cx="5" cy="5" r="8"/></g>`), ['circle in owl']);
  },
  'W-BLUR-MOVING is a review finding of the checker, a warning that never fails the check'() {
    const blur = '<defs><filter id="soft"><feGaussianBlur stdDeviation="3"/></filter></defs>';
    const good = withDrawing(`${blur}<ellipse id="shadow" filter="url(#soft)" cx="50" cy="90" rx="20" ry="4"/>`);
    const bad = withDrawing(`${blur}<g id="hop" data-hsvg-kind="part" data-hsvg-motion="move-y -10..0"><ellipse id="shadow" filter="url(#soft)" cx="50" cy="90" rx="20" ry="4"/></g>`);
    eq(found(good, 'W-BLUR-MOVING'), [], 'passes');
    eq(found(bad, 'W-BLUR-MOVING'), ['scenes/one/one.svg shadow'], 'warns');
    eq(found(bad, 'W-BLUR-MOVING', false), [], 'only with --review');
    ok(checkExperience(mapSource(bad), schemas(), { review: true }).diags.every(d => !d.code.startsWith('E-')), 'no error');
  },

  // ---- W-ACTIVE-AMBIGUOUS ----
  'W-ACTIVE-AMBIGUOUS: active() of a name one machine holds passes; of a name two machines hold warns'() {
    const doc = (lamp, fan) => ({
      machines: [
        { id: 'lamp', initial: lamp, states: { [lamp]: {}, on: {} } },
        { id: 'fan', initial: fan, states: { [fan]: {}, spinning: {} } },
      ],
      computed: { dark: `active('${lamp}')`, still: `active("${fan}") && !active('on')` },
    });
    eq(ambiguousActive(doc('lamp-off', 'fan-off')), [], 'different names');
    eq(ambiguousActive(doc('off', 'off')).map(a => `${a.path} ${a.name} ${a.machines.join('+')}`), ['/computed/dark off lamp+fan', '/computed/still off lamp+fan']);
    eq(ambiguousActive({ machines: [{ id: 'lamp', initial: 'a', states: { a: {} } }, { id: 'fan', initial: 'lamp', states: { lamp: {} } }], computed: { x: "active('lamp')" } }).map(a => a.name), ['lamp'], 'a machine id and a state of another');
  },
  'W-ACTIVE-AMBIGUOUS: a machine id that is also one of its own states warns (active() of an id is always true)'() {
    const doc = { machines: [{ id: 'door', initial: 'shut', states: { shut: {}, door: {} } }], computed: { x: "active('door')", y: "active('shut')" } };
    eq(ambiguousActive(doc).map(a => `${a.path} ${a.holds.map(h => `${h.as} of ${h.mid}`).join('+')}`), ['/computed/x id of door+state of door']);
    const f = base(); Object.assign(f['scenes/one/scene.json'], { machines: doc.machines }); f['scenes/one/scene.json'].computed.open = "active('door')";
    const msg = checkExperience(mapSource(f), schemas(), {}).diags.find(d => d.code === 'W-ACTIVE-AMBIGUOUS')?.message ?? '';
    ok(msg.includes('the id of machine door or a state of machine door') && msg.includes('always true when a machine has the id'), msg);
  },
  'W-ACTIVE-AMBIGUOUS reads only formulas: words that look like a call are not read'() {
    const machines = [{ id: 'lamp', initial: 'off', states: { off: {}, on: {} } }, { id: 'fan', initial: 'off', states: { off: {}, spin: {} } }];
    const doc = { machines, controls: { go: { kind: 'button', target: 'go', label: "Press to make active('off') true" } }, computed: { x: "active('off')", y: "'active(\\'off\\')'" } };
    eq(ambiguousActive(doc).map(a => a.path), ['/computed/x'], 'the label text and a string in a formula are not calls');
    eq(ambiguousActive({ machines, controls: { go: { kind: 'button', target: 'go', label: "{{ active('off') ? 'Stop' : 'Go' }}" } } }).map(a => a.path), ['/controls/go/label'], 'a template part is');
    eq(ambiguousActive({ machines, controls: { go: { kind: 'button', target: 'go', label: "{{ 1 + }} {{ active('off') ? 'Stop' : 'Go' }}" } } }).map(a => a.path), ['/controls/go/label'], 'a part that does not parse leaves the others read');
  },
  'W-ACTIVE-AMBIGUOUS runs in every check and never fails it'() {
    const two = (a, b) => { const f = base(); Object.assign(f['scenes/one/scene.json'], { machines: [{ id: 'door', initial: a, states: { [a]: {}, open: {} } }, { id: 'light', initial: b, states: { [b]: {}, bright: {} } }] }); f['scenes/one/scene.json'].computed.shut = `active('${a}')`; return f; };
    eq(found(two('closed', 'dim'), 'W-ACTIVE-AMBIGUOUS', false), [], 'passes');
    eq(found(two('off', 'off'), 'W-ACTIVE-AMBIGUOUS', false), ['scenes/one/scene.json /computed/shut'], 'warns');
    ok(checkExperience(mapSource(two('off', 'off')), schemas(), {}).diags.every(d => !d.code.startsWith('E-')), 'no error');
  },
  // ---- W-TIMER-FAST ----
  'W-TIMER-FAST: a slow repeating timer passes; one that comes round in under 50 ms warns'() {
    const m = (states, extra = {}) => ({ machines: [{ id: 'clock', initial: Object.keys(states)[0], states }], ...extra });
    const fast = (doc) => fastTimers(doc).map(f => `${f.path} ${f.ms} ${f.loop.length}`);
    eq(fast(m({ tick: { after: [{ delayMs: 100, target: 'tick' }] } })), [], 'ten a second');
    eq(fast(m({ tick: { after: [{ delayMs: 50, target: 'tick' }] } })), [], '50 ms is not under 50');
    eq(fast(m({ open: { after: [{ delayMs: 3000, target: 'shut' }] }, shut: { after: [{ delayMs: 20, target: 'open' }] } })), [], 'a blink: a short state in a slow loop');
    eq(fast(m({ go: { after: [{ delayMs: 10 }] } })), [], 'no target: it fires once');
    eq(fast(m({ go: { after: [{ delayMs: 10, target: 'done' }] }, done: {} })), [], 'it moves on and stays');
    eq(fast(m({ tick: { after: [{ delayMs: 16, target: 'tick' }] } })), ['/machines/clock/states/tick/after/0 16 1'], 'a self-target');
    eq(fast(m({ a: { after: [{ delayMs: 20, target: 'b' }] }, b: { after: [{ delayMs: 20, target: 'a' }] } })), ['/machines/clock/states/a/after/0 40 2'], 'two timers in a loop, one finding');
    eq(fast(m({ run: { initial: 'step', states: { step: { after: [{ delayMs: 25, target: 'run' }] }, rest: {} } } })), ['/machines/clock/states/run/states/step/after/0 25 1'], 'an ancestor whose initial state leads back');
    eq(fast(m({ run: { initial: 'rest', states: { step: { after: [{ delayMs: 25, target: 'run' }] }, rest: {} } } })), [], 'an ancestor that enters another state');
  },
  'W-TIMER-FAST: a delay formula counts by its lowest proven value'() {
    const doc = (delayMs, minimum) => ({ values: { gap: { type: 'number', initial: 200, minimum, maximum: 1000 } }, machines: [{ id: 'clock', initial: 'tick', states: { tick: { after: [{ delayMs, target: 'tick' }] } } }] });
    eq(fastTimers(doc('gap', 100)).length, 0, 'gap is 100 or more');
    eq(fastTimers(doc('gap', 10)).map(f => f.ms), [10], 'gap can be 10');
    eq(fastTimers(doc('clamp(gap, 60, 900)', 10)).length, 0, 'clamped to 60 or more');
    eq(fastTimers(doc('max(gap / 4, 1)', 100)).map(f => f.ms), [25], 'a quarter of gap');
  },
  'W-TIMER-FAST: a scene delay formula that reads an experience knob counts by the bounds of the knob'() {
    // The knob level is 0 to 3 in the experience; a scene reads it by name.
    const with_ = (delayMs) => { const f = base(); f['scenes/one/scene.json'].machines = [{ id: 'clock', initial: 'tick', states: { tick: { after: [{ delayMs, target: 'tick' }] } } }]; return found(f, 'W-TIMER-FAST', false); };
    eq(with_('level * 10'), ['scenes/one/scene.json /machines/clock/states/tick/after/0'], 'level can be 0, so the timer can come round at once');
    eq(with_('level * 10 + 60'), [], 'never under 60 ms');
  },
  'W-TIMER-FAST: many 1 ms timers that lead to each other are judged in bounded time'() {
    // 30 states, each with a 1 ms timer to every other state but the first: a search of every path never ends.
    const states = {};
    for (let i = 0; i < 30; i++) states[`s${i}`] = { after: Array.from({ length: 30 }, (_, j) => j).filter(j => j !== i && j !== 0).map(j => ({ delayMs: 1, target: `s${j}` })) };
    const t0 = Date.now();
    const found = fastTimers({ machines: [{ id: 'm', initial: 's0', states }] });
    ok(Date.now() - t0 < 3000, `took ${Date.now() - t0} ms`);
    ok(found.length > 0 && found.every(f => f.ms === 2 && f.loop.length === 2), 'each loop is two 1 ms timers');
    eq(found.some(f => f.holder === 's0'), false, 'nothing leads back to the first state');
    // A thousand self-targets in one state: one pass.
    const many = { machines: [{ id: 'm', initial: 'a', states: { a: { after: Array.from({ length: 1000 }, () => ({ delayMs: 1, target: 'a' })) } } }] };
    const t1 = Date.now();
    eq(fastTimers(many).length, 1000, 'each self-target is its own loop');
    ok(Date.now() - t1 < 3000, `took ${Date.now() - t1} ms`);
  },
  'W-TIMER-FAST: the message says how the timer comes back (its own state, a state inside it, an ancestor, a loop)'() {
    const said = (states) => { const f = base(); f['scenes/one/scene.json'].machines = [{ id: 'clock', initial: Object.keys(states)[0], states }]; return checkExperience(mapSource(f), schemas(), {}).diags.filter(d => d.code === 'W-TIMER-FAST').map(d => d.message); };
    ok(said({ tick: { after: [{ delayMs: 16, target: 'tick' }] } })[0]?.includes('it targets its own state tick'), 'self');
    ok(said({ run: { initial: 'a', states: { a: {} }, after: [{ delayMs: 16, target: 'a' }] } })[0]?.includes('it targets a, inside its state run, which is left and entered again'), 'a state inside');
    ok(said({ run: { initial: 'step', states: { step: { after: [{ delayMs: 25, target: 'run' }] } } } })[0]?.includes('it targets run, whose initial states lead back into step'), 'an ancestor');
    ok(said({ a: { after: [{ delayMs: 20, target: 'b' }] }, b: { after: [{ delayMs: 20, target: 'a' }] } })[0]?.includes('it and 1 more timer lead back to it round a loop (a to b to a)'), 'a loop');
    ok(said({ wait: { after: [{ delayMs: 40, target: 'wait', guard: '!ready' }, { delayMs: 40, target: 'go', guard: 'ready' }] }, go: {} })[0]?.includes('while the state is active and its guard holds'), 'a guarded poll');
  },
  'W-TIMER-FAST runs in every check and never fails it'() {
    const ticking = (ms) => { const f = base(); f['scenes/one/scene.json'].machines = [{ id: 'clock', initial: 'tick', states: { tick: { after: [{ delayMs: ms, target: 'tick' }] } } }]; return f; };
    eq(found(ticking(200), 'W-TIMER-FAST', false), [], 'passes');
    eq(found(ticking(16), 'W-TIMER-FAST', false), ['scenes/one/scene.json /machines/clock/states/tick/after/0'], 'warns');
    ok(checkExperience(mapSource(ticking(16)), schemas(), {}).diags.every(d => !d.code.startsWith('E-')), 'no error');
  },

  // ---- E-RANGE: cubic-bezier() bounds ----
  'E-RANGE: a cubic-bezier() easing takes x in 0..1 and y in -4..4'() {
    eq(badCurves({ k: ['cubic-bezier(0.3, -0.5, 0.7, 1.6)', 'cubic-bezier(0,0,1,1)', 'ease-out', 'cubic-bezier(1.5, 0, 0.5, 1)', 'cubic-bezier(0.2, 5, -0.1, 1)'] }).map(c => `${c.path} ${c.why.join('; ')}`), ['/k/3 x1 1.5 is outside 0..1', '/k/4 y1 5 is outside -4..4; x2 -0.1 is outside 0..1']);
    const curve = (e) => { const f = base(); const k = f['scenes/one/scene.json'].clips.wave.tracks[0].keys; k[1] = [k[1][0], k[1][1], e]; return checkExperience(mapSource(f), schemas(), {}).diags.filter(d => d.code === 'E-RANGE').map(d => `${d.file} ${d.path}`); };
    eq(curve('cubic-bezier(0.3, -0.5, 0.7, 1.6)'), [], 'an overshoot is fine');
    eq(curve('cubic-bezier(1.5, 0, 0.5, 1)'), ['scenes/one/scene.json /clips/wave/tracks/0/keys/1/2'], 'x past 1');
  },

  // ---- W-IDLE-JUMP ----
  'W-IDLE-JUMP: a loop that starts at the drawn pose passes; one that starts away from it warns'() {
    const art = svg('<g id="tail" data-hsvg-kind="part" data-hsvg-pivot="50 80" data-hsvg-motion="rotate -20..20; opacity 0..1"><rect x="45" y="40" width="10" height="40"/></g><g id="eyes" data-hsvg-kind="part"><g data-hsvg-variant="open"><circle cx="20" cy="20" r="3"/></g><g data-hsvg-variant="shut" display="none"><rect x="17" y="20" width="6" height="1"/></g></g>');
    const root = parseXml(art);
    const nodes = new Map();
    (function walk(n) { if (!n.name) return; if (n.attrs.id) nodes.set(n.attrs.id, n); n.children.forEach(walk); })(root);
    const doc = (keys, more = {}) => ({ entry: [{ id: 'idle', play: 'idle' }], clips: { idle: { durationMs: 2000, loop: true, tracks: [{ id: 'sway', target: 'tail', channel: 'rotate', keys }] , ...more } } });
    const jumps = (d) => idleJumps(d, [{ root, nodes }]).map(j => `${j.clip} ${j.target} ${Math.round(j.share * 100)}`);
    eq(jumps(doc([[0, 0], [1000, 15], [2000, 0]])), [], 'starts at rest');
    eq(jumps(doc([[0, 1], [1000, 15], [2000, 1]])), [], 'one degree is under 5% of the tail');
    eq(jumps(doc([[0, -15], [1000, 15], [2000, -15]])), ['idle tail 26'], 'starts 15 degrees over');
    eq(jumps({ ...doc([[0, -15], [2000, 15]]), entry: [] }), [], 'not played on entry');
    eq(jumps(doc([[0, -15], [2000, 15]], { loop: false })), [], 'a single run (an entrance) is not idle');
    const eyes = (first) => ({ machines: [{ id: 'face', initial: 'calm', states: { calm: { entry: [{ id: 'blink', play: 'blink' }] } } }], clips: { blink: { durationMs: 3000, loop: true, tracks: [{ id: 'eyes-look', target: 'eyes', channel: 'variant', keys: [[0, first], [2800, "'shut'"], [2900, "'open'"]] }] } } });
    eq(jumps(eyes("'open'")), [], 'the drawn variant first');
    eq(jumps(eyes("'shut'")), ['blink eyes 100'], 'another variant first, from an initial state');
    const fade = (v) => ({ entry: [{ id: 'go', play: 'glow' }], clips: { glow: { durationMs: 900, loop: 3, tracks: [{ id: 'g', target: 'tail', channel: 'opacity', keys: [[0, v], [900, 1]] }] } } });
    eq(jumps(fade(0.98)), [], 'opacity within 0.05');
    eq(jumps(fade(0.5)), ['glow tail 50'], 'half faded');
    eq([...entryClips({ entry: [{ id: 'a', if: 'x', then: [{ id: 'b', play: 'one' }], else: [{ id: 'c', play: 'two' }] }] })], ['one', 'two'], 'both branches');
  },
  'W-IDLE-JUMP: a part the still does not show cannot jump'() {
    const art = svg('<g id="bit" data-hsvg-kind="part" data-hsvg-motion="move-y 0..200"><rect x="40" y="-30" width="6" height="6"/></g><g opacity="0"><g id="card" data-hsvg-kind="part" data-hsvg-motion="move-y 0..50"><rect x="20" y="20" width="20" height="20"/></g></g><g style="display: none"><g id="tip" data-hsvg-kind="part" data-hsvg-motion="move-y 0..50"><rect x="20" y="20" width="20" height="20"/></g></g><g transform="translate(0 -200)"><g id="far" data-hsvg-kind="part" data-hsvg-motion="move-y 0..50"><rect x="20" y="20" width="20" height="20"/></g></g><g id="near" data-hsvg-kind="part" data-hsvg-motion="move-y 0..50"><rect x="20" y="20" width="20" height="20"/></g>');
    const root = parseXml(art);
    const nodes = new Map();
    (function walk(n) { if (!n.name) return; if (n.attrs.id) nodes.set(n.attrs.id, n); n.children.forEach(walk); })(root);
    const tracks = ['bit', 'card', 'tip', 'far', 'near'].map(t => ({ id: `${t}-fall`, target: t, channel: 'move', axis: 'y', keys: [[0, 40], [1000, 50]] }));
    const doc = { entry: [{ id: 'go', play: 'fall' }], clips: { fall: { durationMs: 1000, loop: true, tracks } } };
    eq(idleJumps(doc, [{ root, nodes }]).map(j => j.target), ['near'], 'above the stage, faded out, not displayed, moved off: none is seen');
  },
  'W-IDLE-JUMP is a review finding of the checker, a warning that never fails the check'() {
    const idle = (first) => { const f = base(); const s = f['scenes/one/scene.json']; s.entry = [{ id: 'start-idle', play: 'wave' }]; s.clips.wave = { durationMs: 500, loop: true, tracks: [{ id: 'turn', target: 'go', channel: 'rotate', keys: [[0, first], [250, 10], [500, first]] }] }; return f; };
    eq(found(idle(0), 'W-IDLE-JUMP'), [], 'passes');
    eq(found(idle(20), 'W-IDLE-JUMP'), ['scenes/one/scene.json /clips/wave/tracks/0'], 'warns');
    eq(found(idle(20), 'W-IDLE-JUMP', false), [], 'only with --review');
    ok(checkExperience(mapSource(idle(20)), schemas(), { review: true }).diags.every(d => !d.code.startsWith('E-')), 'no error');
  },
};
