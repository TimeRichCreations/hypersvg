// Idle loops run by the browser (6.7): the page part of src/idle-loops.mjs. A plain idle loop (see there) is played by
// Element.animate on its parts instead of the drawing's clip path, so an idling piece writes no attribute per frame
// and the page's sleep (sleep.mjs) can start. The engine still owns the time: each animation's time is the clip's local
// time, (now - startedAt) * speed, and its rate is the clip's speed times its block's clock rate. A paused host, a
// paused or hidden stage, a manual clock and a stopped page hold the animations at that time (a stopped page is never
// drawn again, 9.2: every part stays where it is); off the screen they run on, as the engine does, and are set to its
// time as the piece comes back. Reduced motion, stop with keep, a replacing clip and every other case the plan does
// not cover give the clip back to the drawing, which paints it from script as before. Where Element.animate is
// missing nothing is handed over. The player syncs it once a frame with the capabilities' page parts (player-web.mjs
// state.caps). It gives itself to each new drawing there (drawing.handoff) and has it painted again, so the clips are
// handed over at once.
// It is not in the core: it gives itself to the player when it loads (player-web.mjs useIdle), and a page has
// it only when an experience has a clip that may run as an idle loop, or a slider or dial (src/on-demand.mjs
// usesMotionPart), as sound. It also brings the move of a slider's handle and a dial's part from the value
// (src/control-move.mjs, 5.11), which it gives to the drawing (drawing.mjs useMover).
import { handOver, cssKeyframes } from '../src/idle-loops.mjs';
import { moveControls } from '../src/control-move.mjs';
import { useMover } from '../src/drawing.mjs';
import { useIdle } from './player-web.mjs';

// How far (ms of clip time) an animation may run from the engine before its time is set again: about one frame. The
// page's clock moves the engine in whole milliseconds a frame, so the two drift slowly apart.
const DRIFT = 20;

export function idleLoops(player, state, manualClock = false) {
  let running = new Map(); // `${address}|${clip}|${part}|${property}` -> {el, anim, addr, cid, fresh}
  let seen = []; // the drawing's block memos the running animations were made from
  // The drawing asks, for each clip run it paints: true when the page plays it (drawing.mjs paint). The plan is noted
  // in the block's memo of this paint (memo.idle: clip id -> {plan, f}), which a later paint keeps or replaces. The
  // drawing that asks is the page's (state.drawing): the page shows each drawing before it paints it.
  const takes = (addr, cid, f, memo) => {
    const doc = player.def(addr); const block = player.state.blocks[addr];
    const { plan } = state.stopped ? {} : handOver(doc.clips[cid], state.drawing.theme, { addr, cid, run: block.clips[cid], f, doc, block, reduced: player.state.ambient?.reducedMotion, mouths: player.mouthLooks || [] });
    const ok = !!plan?.effects.every(e => typeof f.byLocal.get(e.target).dom?.animate === 'function');
    if (ok) (memo.idle ??= new Map()).set(cid, { plan, f });
    return ok;
  };
  // After every paint and once a frame: start and stop animations as the drawing hands clips over, and keep each
  // one's time and rate on the engine's.
  const sync = () => {
    const d = state.drawing;
    // A drawing the page shows is painted once before this part sees it, every clip from script. Hand it over now: it
    // is painted again, whole, with the hand-off, when a block runs a clip (once per drawing).
    if (d && d.handoff !== me && !state.destroyed && !state.stopped) {
      d.handoff = me;
      if (Object.values(player.state.blocks).some(b => Object.keys(b.clips || {}).length)) { player.noteChanged('all'); state.repaint?.(); }
    }
    const memos = state.destroyed ? [] : Object.entries(d?.memo || {});
    if (memos.length !== seen.length || memos.some(([a, m], i) => seen[i][0] !== a || seen[i][1] !== m)) {
      seen = memos;
      const next = new Map();
      for (const [addr, { idle }] of memos) {
        for (const [cid, { plan, f }] of idle || []) {
          for (const e of plan.effects) {
            const node = f.byLocal.get(e.target); const el = node.dom; const key = `${addr}|${cid}|${e.target}|${e.property}`; // one animation per part and property
            let en = running.get(key);
            if (en?.el !== el) {
              // A file the checker never saw (a trusted mount) may hold keys the browser refuses: that part does not
              // move, and the rest still plays.
              let anim;
              try { anim = el.animate(cssKeyframes(e, String(node.attrs['data-hsvg-pivot'] || '0 0').split(/\s+/).map(Number)), { duration: plan.durationMs, iterations: plan.iterations, direction: plan.direction, fill: plan.fill }); } catch { continue; }
              anim.pause();
              en = { el, anim, addr, cid, fresh: true };
            }
            next.set(key, en);
          }
        }
      }
      for (const [key, en] of running) if (next.get(key) !== en) en.anim.cancel();
      running = next;
    }
    if (!running.size) return;
    const still = manualClock || state.stopped || state.destroyed || state.host?.paused;
    const rates = still ? null : player.clockRates();
    for (const en of running.values()) {
      const run = player.state.blocks[en.addr]?.clips?.[en.cid];
      if (!run) continue; // the next paint gives it back
      const a = en.anim; const speed = run.speed || 1;
      const local = Math.max(0, (player.state.now - run.startedAt) * speed);
      const rate = still ? 0 : (rates?.get(en.addr) ?? 1) * speed;
      if (rate && a.playbackRate !== rate) a.playbackRate = rate;
      if (en.fresh || !(Math.abs(a.currentTime - local) <= (rate ? DRIFT * rate : 0.5))) a.currentTime = local;
      if (!rate && a.playState !== 'paused') a.pause();
      if (rate && a.playState !== 'running') a.play();
      en.fresh = false;
    }
  };
  // For tests: the clips the page plays now, as `address|clip|part|property` keys.
  const playing = () => [...running.keys()].sort();
  // A stopped page: every animation holds where it is (it is never drawn again, 9.2).
  const freeze = () => { for (const en of running.values()) en.anim.pause(); };
  const me = { takes, sync, freeze, destroy: () => { seen = [0]; sync(); }, playing };
  return me;
}
useIdle(idleLoops);
useMover(moveControls);
