// The host ports for the page and ai capabilities (A3.1, A5.1, 10.7): pagePort and aiPort, which a host makes and
// gives to mount() (web/mount-web.mjs). Not in the core player: a packed page has no host code that makes a port.
// (Moved from src/host.mjs, which says what each port is.)
const refuse = (code, message) => { const e = new Error(message); e.code = code; throw e; };

// ---- the page port (A3.1) ----
export const HOOK_KINDS = Object.freeze(['spot', 'surface', 'target', 'control', 'grab', 'obstacle']);
const HOOK_NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

// The tokens of one data-hsvg-hook value: {hooks: [{kind, name}], bad: [token]}. A bad token is ignored (E-HOOK-MARK).
export function parseHookMark(value) {
  const hooks = []; const bad = [];
  const tokens = String(value ?? '').split(/\s+/).filter(Boolean);
  if (!tokens.length) bad.push('');
  for (const t of tokens) {
    const parts = t.split(':');
    if (parts.length === 2 && HOOK_KINDS.includes(parts[0]) && HOOK_NAME.test(parts[1])) hooks.push({ kind: parts[0], name: parts[1] });
    else bad.push(t);
  }
  return { hooks, bad };
}

// The marks of one element: [{kind, name}], from data-hsvg-hook. The earlier marks (data-hsvg-target and the rest)
// are converted at import (the upgrade tool's page-marks step); the reader no longer knows them.
export function marksOf(el) {
  const v = el.getAttribute?.('data-hsvg-hook');
  return v != null ? parseHookMark(v).hooks : [];
}

// Finds hooks on a page. wanted: [{name, kind}], the hooks the experience declares and the host grants; no other
// element is looked at twice or returned. Returns {name: {status, elements}}: status found (exactly one element, or
// any number of obstacles, zero included), missing or ambiguous. A mark of another kind does not count.
export function findHooks(root, wanted) {
  const selector = '[data-hsvg-hook]';
  const byName = new Map(wanted.map(w => [w.name, { kind: w.kind, elements: [] }]));
  for (const el of root.querySelectorAll(selector)) {
    for (const m of marksOf(el)) {
      const w = byName.get(m.name);
      if (w && w.kind === m.kind && !w.elements.includes(el)) w.elements.push(el);
    }
  }
  const out = {};
  for (const [name, w] of byName) {
    const n = w.elements.length;
    const status = w.kind === 'obstacle' ? 'found' : n === 1 ? 'found' : n === 0 ? 'missing' : 'ambiguous';
    out[name] = { status, elements: status === 'found' ? w.elements : [] };
  }
  return out;
}

// The host's page port. doc: the host page's document; root (optional): the element whose marks count (default the
// whole document). The page part gets elements only from find(); content never sees them.
export function pagePort(doc, { root = null } = {}) {
  if (!doc || typeof doc.querySelectorAll !== 'function') refuse('E-TYPE', 'pagePort takes the host page\'s document');
  const scope = root || doc;
  return Object.freeze({
    kind: 'page-port',
    document: doc,
    root: scope,
    find: (wanted) => findHooks(scope, wanted),
  });
}

// The AI source port. sources: {name: async (request, signal) => answer}. A source gets one frozen request:
// {seat, label, persona, facts, question, visitorText, steering, answerType, language}. The persona is creator text,
// facts are the seat's view values, visitorText is the visitor's own words (null unless steering allows them); they
// are separate fields, and a source must never join them into one instruction (A5.1, Separation). The signal aborts
// when the time limit passes or the ask is cancelled. The answer is plain text, or one of answerType.options.
const SOURCE = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
export function aiPort(sources = {}) {
  if (sources === null || typeof sources !== 'object' || Array.isArray(sources)) refuse('E-TYPE', 'aiPort takes {name: async function}');
  const own = new Map();
  for (const [name, fn] of Object.entries(sources)) {
    if (!SOURCE.test(name) || name.length > 48) refuse('E-NAME-SHAPE', `${name} is not an AI source name`);
    if (typeof fn !== 'function') refuse('E-TYPE', `the AI source ${name} is not a function`);
    own.set(name, fn);
  }
  return Object.freeze({
    kind: 'ai-port',
    names: () => [...own.keys()],
    has: (name) => own.has(name),
    // Calls a source with a frozen copy of the request; a throw becomes a rejected promise.
    call(name, request, signal) {
      const fn = own.get(name);
      if (!fn) return Promise.reject(Object.assign(new Error(`no AI source ${name}`), { code: 'E-REF-UNKNOWN' }));
      const deep = (x) => { if (x && typeof x === 'object') { for (const v of Object.values(x)) deep(v); Object.freeze(x); } return x; };
      try { return Promise.resolve(fn(deep(structuredClone(request)), signal)); } catch (e) { return Promise.reject(e); }
    },
  });
}
