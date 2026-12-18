// The box of a placed HyperSVG (added after 2.0.0-next.2): when the page gives the element no height, it takes the
// proportions of the shown drawing's viewBox, so the art is not drawn into a box of no height. <hypersvg-asset>,
// mountAsync and mount (asset-lean.mjs, asset-web.mjs) use it. Internal. Plain ES module; no network.

// The width and height of the first viewBox in an SVG text, or null when it has none or they are not positive.
export function viewBoxSize(svgText) {
  const m = /\bviewBox\s*=\s*["']\s*[-\d.eE+]+[\s,]+[-\d.eE+]+[\s,]+([\d.eE+]+)[\s,]+([\d.eE+]+)\s*["']/.exec(String(svgText ?? ''));
  if (!m) return null;
  const w = Number(m[1]); const h = Number(m[2]);
  return w > 0 && h > 0 && Number.isFinite(w) && Number.isFinite(h) ? [w, h] : null;
}

// The box an element gives a placed HyperSVG, the same at every mount (mount, mountAsync and <hypersvg-asset>):
// - an inline element (a custom element is one by default) becomes a block: an inline box takes no height, so the art
//   would have none;
// - with no height of its own and no aspect-ratio set inline by the page, it takes the drawing's proportions (CSS
//   aspect-ratio, from the viewBox). A page's own aspect-ratio or height stays;
// - a box sized by an aspect-ratio (the drawing's or the page's) gets min-height 0 when the page set none, so the
//   space under the drawn art's line does not make it taller than its proportions (as in <hypersvg-asset>'s stage).
// Returns a function that takes the changes back (for a mount that is refused), or null when nothing changed.
export function fitToViewBox(element, asset) {
  if (!element?.style) return null;
  const { style } = element;
  const was = { display: style.display, aspectRatio: style.aspectRatio, minHeight: style.minHeight };
  const css = globalThis.getComputedStyle?.(element);
  if (css?.display === 'inline') style.display = 'block';
  const size = viewBoxSize(asset?.files?.[asset.drawing]);
  if (size && !element.clientHeight && !style.aspectRatio) style.aspectRatio = `${size[0]} / ${size[1]}`;
  if (css && !style.minHeight && !parseFloat(css.minHeight) && (style.aspectRatio || css.aspectRatio !== 'auto')) style.minHeight = '0';
  if (Object.keys(was).every(k => style[k] === was[k])) return null;
  return () => Object.assign(style, was);
}

// Runs mountIt() with element fitted first, before the player measures it; a refused mount takes the change back.
export function fitted(element, asset, mountIt) {
  const undo = fitToViewBox(element, asset);
  try { return mountIt(); } catch (e) { undo?.(); throw e; }
}
