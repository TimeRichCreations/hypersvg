// The host mirror (added after 2.0.0-next.2): the facing option of the mounts, the facing attribute of
// <hypersvg-asset> and the host call facing(side). facing 'left' draws the whole art mirrored left to right, inside the
// drawing, about the middle of its viewBox (a drawing with no viewBox: of the width it is drawn at, else of the drawn
// art's box), so:
// - text and rich text read the right way round: each <text> is turned back about its own x, with its anchor swapped,
//   as inside a part that faces left (6.8). A part the author already mirrored is mirrored twice, and its text stays
//   as drawn;
// - the pointer works as the screen shows: a drag right moves the handle right on screen; a dial turns with the
//   pointer;
// - keys: a slider's ArrowLeft and ArrowRight follow its handle on screen (input-web.mjs reads the slider's travel on
//   screen, through the mirror); a dial keeps its keys (ArrowRight and ArrowUp turn it up); among a choice's options
//   ArrowLeft and ArrowRight swap, as the options now run right to left. Keys the experience itself hears (5.11) are
//   not changed;
// - place(name) and bounds() give the boxes where they are drawn.
// 'right' (the default, also null and undefined) draws the art as made. A packed page carries none of this file: the
// player's drawing calls face() only when a mount hands it over (play's face option, state.face). Plain ES module.

// The facing option: 'left' or 'right'. Anything else is a TypeError with the code E-TYPE.
export function facingSide(facing) {
  if (facing === null || facing === undefined || facing === 'right') return 'right';
  if (facing === 'left') return 'left';
  throw Object.assign(new TypeError(`facing is 'left' or 'right', not ${JSON.stringify(facing)}`), { code: 'E-TYPE' });
}
// What a mount hands the player for a facing: face for 'left', else null. Checks the value (facingSide).
export const faceFor = (facing) => (facingSide(facing) === 'left' ? face : null);

const fmt = (x) => String(Math.round(x * 1e6) / 1e6);
const KEEP = ['title', 'desc', 'metadata'];
// The drawing's hook (src/drawing.mjs, opts.face):
// - face(d, root), when a top drawing is mounted: its children (all but its title, desc and metadata) go into one
//   group, d.faceNode (data-player-facing="left"), that mirrors them;
// - face(d), at each paint: the group placed again (a viewBox that grew, 7.4, or a drawing drawn wider, moves the
//   middle); returns the <text> nodes under it, kept until the stage shows another scene.
export function face(d, root) {
  if (root) {
    d.faceNode = null;
    const keep = (c) => !c.name || KEEP.includes(c.name);
    const moved = root.children.filter(c => !keep(c));
    if (!moved.length) return;
    const g = { name: 'g', attrs: { 'data-player-facing': 'left' }, attrOrder: ['data-player-facing'], children: moved, parent: root };
    const t = mirrorOf(root, g);
    if (t) { g.attrs.transform = t; g.attrOrder.push('transform'); }
    g.base = { ...g.attrs };
    for (const c of moved) c.parent = g;
    const at = root.children.indexOf(moved[0]);
    root.children = [...root.children.slice(0, at).filter(keep), g, ...root.children.slice(at).filter(keep)];
    d.faceNode = g;
    return;
  }
  const g = d.faceNode;
  d.set(g, 'transform', mirrorOf(d.root, g));
  const key = d.stage?.holder?.children?.[0] ?? null; // a new scene on the shell's stage brings new texts
  if (!d.hostTexts || d.hostKey !== key) {
    const out = [];
    const walk = (n) => { if (n.name === 'text') out.push(n); else if (n.name) n.children.forEach(walk); };
    walk(g);
    d.hostTexts = out; d.hostKey = key;
  }
  return d.hostTexts;
}

// The mirror's transform for a root <svg> and its group g: left to right about the middle of the viewBox. With no
// viewBox, the user units are the CSS pixels of the box the drawing is drawn in: about the middle of its width in the
// page (the player draws it at width 100%), else of its width attribute (before it is in a page), else of the art's own
// box. Undefined when none is known (not in a page and no width): then nothing moves.
export function mirrorOf(root, g) {
  const v = String(root?.attrs?.viewBox ?? '').trim().split(/[\s,]+/).map(Number);
  let w = v.length === 4 && v.every(Number.isFinite) && v[2] > 0 ? 2 * v[0] + v[2] : null;
  const el = root?.dom;
  if (w === null && el?.isConnected) w = el.clientWidth || el.getBoundingClientRect?.().width || null;
  if (w === null && !el && /^\s*[\d.]+(px)?\s*$/.test(root?.attrs?.width ?? '')) w = parseFloat(root.attrs.width) || null;
  if (w === null) { try { const b = g?.dom?.getBBox(); if (b?.width) w = 2 * b.x + b.width; } catch { /* not drawn */ } }
  return w === null ? undefined : `translate(${fmt(w)} 0) scale(-1 1)`;
}

// facing(side) on a placed player's host API (experimental): with a side, the art faces it from now on (drawn again at
// once, the state unchanged: no move, nothing in a diary); without one, nothing changes. Returns the side the art
// faces. A side that is not 'left' or 'right' is E-TYPE; after destroy or a stop, E-HOST-CLOSED.
export function addFacing(host, state) {
  host.facing = (side) => {
    host.scene(); // refuses E-HOST-CLOSED once the player is destroyed or stopped
    if (side === undefined) return state.face ? 'left' : 'right';
    const now = faceFor(side);
    if (now !== (state.face ?? null)) { state.face = now; state.redraw?.(); }
    return now ? 'left' : 'right';
  };
  return host;
}
