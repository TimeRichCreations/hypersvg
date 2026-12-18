// Loading on view (added after 2.0.0-next.2): loading="lazy" on <hypersvg-asset> and the loading: 'lazy' option of
// mountAsync wait until the element comes near the screen before the file is read, checked and played, as an image
// with loading="lazy" does. asset-lean.mjs uses it. Internal. Plain ES module; no network.

// How far outside the screen an element counts as near it.
export const NEAR = '200px';

// Calls go() once, when element first comes within NEAR of the screen. Without IntersectionObserver (an old browser,
// a test without a page) it calls go() at once. Returns a function that stops waiting; go() is then never called.
export function whenSeen(element, go) {
  const IO = globalThis.IntersectionObserver;
  if (typeof IO !== 'function') { go(); return () => {}; }
  let watch = new IO((entries) => {
    if (!watch || !entries.some(e => e.isIntersecting)) return;
    stop(); go();
  }, { rootMargin: NEAR });
  const stop = () => { watch?.disconnect(); watch = null; };
  watch.observe(element);
  return stop;
}

// The loading option: 'lazy' or 'eager' (the default, also for null and undefined). Anything else is a TypeError.
export function isLazy(loading) {
  if (loading === null || loading === undefined || loading === 'eager') return false;
  if (loading === 'lazy') return true;
  throw Object.assign(new TypeError(`loading is 'lazy' or 'eager', not ${JSON.stringify(loading)}`), { code: 'E-TYPE' });
}
