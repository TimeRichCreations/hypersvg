// A slider's handle and a dial's part move by themselves (5.11; added after 2.0.0-next.2). Not in the core: the page
// part web/idle-web.mjs gives moveControls to the drawing (drawing.mjs useMover) when it loads, and a page carries it
// only when a document has a slider or dial (src/on-demand.mjs usesMotionPart). Plain data work, no DOM; the checker
// reads the same rules.
import { channelOf } from './binding-words.mjs';

// A slider's handle and a dial's turning part move by themselves from the control's value (5.11). The player places
// the part on its travel (a slider: along its axis, in its parent's units) or turns it over its range (a dial: degrees
// from its drawn angle), as the binding `start + (v - min) / (max - min) * span` would. It does so only while nothing
// of the author writes that channel of the part (or of a leader it follows, 6.2.1): a binding or a clip track on it
// wins, and the player then writes nothing. The checker (check/sliders.mjs) and moveControls below share these rules,
// so W-CONTROL-STILL warns exactly when the part is left still.

// The channel a slider or dial moves its part on.
export const controlChannel = (c) => (c.kind === 'dial' ? 'rotate' : c.axis === 'y' ? 'translate-y' : 'translate-x');

// Whether a control may move its part from its value: a slider or dial with a target, a value and a [start, end] range.
export const movesByItself = (c) => !!c && (c.kind === 'slider' || c.kind === 'dial') && typeof c.target === 'string' && typeof c.value === 'string'
  && Array.isArray(c.range) && c.range.length === 2 && c.range.every(Number.isFinite);

// The author's writers of channel ch on the parts isPart accepts: bindings ({binding, index}) and clip tracks
// ({clip, track}). Any one of them turns the automatic move off.
export function ownWriters(doc, isPart, ch) {
  const out = [];
  (Array.isArray(doc?.bindings) ? doc.bindings : []).forEach((b, i) => { if (b && isPart(b.target) && channelOf(b) === ch) out.push({ binding: b, index: i }); });
  for (const [cid, clip] of Object.entries(doc?.clips || {})) {
    (Array.isArray(clip?.tracks) ? clip.tracks : []).forEach((t, i) => {
      const targets = [t?.target, ...(Array.isArray(t?.stagger?.targets) ? t.stagger.targets : [])];
      if (t && channelOf(t) === ch && targets.some(isPart)) out.push({ clip: cid, track: i });
    });
  }
  return out;
}

// Where the part goes for value v of a number with bounds d: start + (v - min) / (max - min) * span, the value held
// inside its bounds. null when the value or its bounds are not numbers.
export function placeFor(c, d, v) {
  if (typeof v !== 'number' || !Number.isFinite(v) || d?.type !== 'number' || !Number.isFinite(d.minimum) || !Number.isFinite(d.maximum)) return null;
  const [a, b] = c.range;
  const s = d.maximum > d.minimum ? Math.max(0, Math.min(1, (v - d.minimum) / (d.maximum - d.minimum))) : 0;
  return a + s * (b - a);
}

// The drawing's paint asks, for each block it paints (d: the drawing, f: the block's mounted frame, put: the paint's
// writer): when no binding or clip track of the block writes that channel of the part or of a leader it follows, the
// part goes where such a binding would put it (a slider's on the part that a hold moves, its leader when it follows
// one). The controls that move by themselves are found once per drawing.
export function moveControls(d, addr, f, put) {
  const e = d.engine; const doc = e.def(addr);
  if (!doc?.controls || typeof e.controlValue !== 'function') return;
  if (!f.autoMoves || f.autoMoves.doc !== doc) {
    const list = [];
    for (const [cid, c] of Object.entries(doc.controls)) {
      const n = movesByItself(c) && f.byLocal.get(c.target);
      if (!n) continue;
      // The part and the leaders it follows (6.2.1), as a hold finds them (drawing.mjs moverOf).
      const chain = [n];
      for (let x = n, i = 0; i < 32 && x.attrs['data-hsvg-follow']; i++) {
        const fx = Object.values(d.frames).find(y => [...y.byLocal.values()].includes(x));
        const lead = fx && [...fx.byLocal.values()].find(y => y.attrs.id === x.attrs['data-hsvg-follow']);
        if (!lead || chain.includes(lead)) break;
        chain.push(lead); x = lead;
      }
      const parts = new Set(chain);
      const ch = controlChannel(c);
      if (ownWriters(doc, (t) => parts.has(f.byLocal.get(t)), ch).length) continue;
      list.push({ cid, c, node: c.kind === 'dial' ? n : chain.at(-1), ch });
    }
    f.autoMoves = Object.assign(list, { doc });
  }
  for (const { cid, c, node, ch } of f.autoMoves) {
    const at = placeFor(c, e.controlValueDecl(addr, cid), e.controlValue(addr, cid));
    if (at !== null) put(node, ch, at);
  }
}
