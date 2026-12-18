// place(name) on a placed player's host API (added after 2.0.0-next.0): the box of a place the scene on the stage,
// or its shell, lists in its places face (4.3), in page coordinates. A host lays its own things over the drawing with
// it, instead of reading the player's element ids, which are private.
// Returns {x, y, width, height} in CSS pixels from the top left of the document (scrolling included), or null when the
// place is listed but not drawn now (another layout, hidden). A name not listed is E-REF-UNKNOWN; after destroy or a
// stop, E-HOST-CLOSED. mount-web.mjs and asset-lean.mjs add it, bounds() (below) and facing() (facing-web.mjs); a
// packed page carries none of them.
import { addFacing } from './facing-web.mjs';

export function addPlace(state) {
  const host = state.host;
  host.place = (name) => {
    const scene = host.scene(); // refuses E-HOST-CLOSED once the player is destroyed or stopped
    const p = state.player;
    for (const addr of [scene, p.shellId]) {
      if (!addr || !Object.hasOwn(p.def(addr)?.places || {}, name)) continue;
      const frame = state.drawing?.frames[addr];
      let node = frame?.byLocal.get(name) ?? null;
      const walk = (n) => { if (node || !n?.name) return; if (n.attrs['data-hsvg-slot'] === name) node = n; else n.children.forEach(walk); };
      walk(frame?.root);
      const el = node?.dom;
      if (!el?.isConnected) return null;
      const b = el.getBoundingClientRect();
      if (!(b.width || b.height)) return null;
      const w = el.ownerDocument.defaultView;
      return { x: b.left + w.scrollX, y: b.top + w.scrollY, width: b.width, height: b.height };
    }
    const e = new Error(`${name} is not a place the scene ${scene}${p.shellId ? ' or its shell' : ''} lists in its places`); e.code = 'E-REF-UNKNOWN';
    throw e;
  };
  host.bounds = () => artBox(host, state);
  return addFacing(host, state); // facing(side), the host mirror (facing-web.mjs)
}

// bounds() on a placed player's host API (experimental, added after 2.0.0-next.2): the box of the drawn art, in page
// coordinates, as place(name) gives a place's. A host guards taps or places its own things by the art itself, instead
// of reading the player's elements, which are private. The box holds the shapes of the drawing that paint now (their
// geometry: no stroke width, filter or clip), through their transforms (the host mirror's too), cut to the player's
// drawing area, which shows nothing outside it. Left out: the engine's own hit areas (a slider's band, a dial's disc),
// the focus ring's copy, a part that is not displayed, hidden (visibility) or fully transparent (opacity 0), and a
// shape that paints nothing (no fill and no stroke, or both fully transparent: an author's hit area). A background
// shape the art draws counts: it paints. For one part's box, use place(name).
// Returns {x, y, width, height} in CSS pixels from the top left of the document (scrolling included), or null when
// nothing is drawn (the drawing is not in the page, or none of it paints inside the area), and after destroy or a
// stop (the art is not playing). A drawing that moves gives a new box at each call; nothing is kept.
const SHAPES = ['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'use', 'image'];
const GROUPS = ['g', 'svg', 'a', 'switch'];
const paints = (paint, opacity) => !!paint && paint !== 'none' && Number(opacity ?? 1) !== 0;
export function artBox(host, state) {
  try { host.scene(); } catch { return null; } // destroyed or stopped
  const svg = state.drawing?.root?.dom;
  if (!svg?.isConnected) return null;
  const w = svg.ownerDocument.defaultView;
  const xs = []; const ys = [];
  const walk = (el) => {
    for (const c of el.children || []) {
      const tag = c.localName;
      if (!(SHAPES.includes(tag) || GROUPS.includes(tag)) || c.hasAttribute('data-hsvg-band') || c.hasAttribute('data-hsvg-ring-copy')) continue;
      const css = w.getComputedStyle(c);
      if (css.display === 'none' || Number(css.opacity) === 0) continue;
      if (GROUPS.includes(tag)) { walk(c); continue; }
      if (css.visibility !== 'visible') continue;
      if (tag !== 'use' && tag !== 'image' && !paints(css.fill, css.fillOpacity) && !(paints(css.stroke, css.strokeOpacity) && parseFloat(css.strokeWidth) !== 0)) continue;
      let b; let m;
      try { b = c.getBBox(); m = c.getScreenCTM(); } catch { continue; } // not rendered
      if (!m || !b || !(b.width || b.height)) continue;
      for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
        xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f);
      }
    }
  };
  walk(svg);
  if (!xs.length) return null;
  const area = svg.getBoundingClientRect();
  const left = Math.max(Math.min(...xs), area.left); const right = Math.min(Math.max(...xs), area.right);
  const top = Math.max(Math.min(...ys), area.top); const bottom = Math.min(Math.max(...ys), area.bottom);
  if (!(right > left || bottom > top) || right < left || bottom < top) return null;
  return { x: left + w.scrollX, y: top + w.scrollY, width: right - left, height: bottom - top };
}
