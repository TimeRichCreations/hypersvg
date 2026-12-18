// Pointer-only controls (added after 2.0.0-next.2): the controls option of the mounts and the controls attribute of
// <hypersvg-asset>. With 'pointer-only', the drawn controls take no tab stop of their own (no tabindex), so a host
// that wraps the art in its own button or link has one tab stop for it. The pointer works as before. Keyboard access
// is then the host's: its own control calls set, emit or restart. Internal. Plain ES module; no network.

// The controls option: 'pointer-only', or 'all' (the default, also for null and undefined). Anything else is a
// TypeError with the code E-TYPE.
export function pointerOnly(controls) {
  if (controls === null || controls === undefined || controls === 'all') return false;
  if (controls === 'pointer-only') return true;
  throw Object.assign(new TypeError(`controls is 'pointer-only' or 'all', not ${JSON.stringify(controls)}`), { code: 'E-TYPE' });
}
