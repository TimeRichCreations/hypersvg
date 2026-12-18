// The still picture and describe() (10.14; experimental, added after 2.0.0-next.2).
// - drawStill(experience, options): the experience's first paint as one plain SVG, drawn at the starting input values
//   (the host's knob values included), with the theme and the host colours the player would use. A fresh engine is
//   made and started, the start scene (and the shell) is drawn and painted once at engine time 0, as the page's first
//   paint is, and the drawing is written out as text. No player runs it: the SVG carries no tool record and no
//   data-hsvg-* or data-player-* attribute. It shows anywhere an SVG shows (an <img>, a design tool, a server page).
// - describeDoc(name, doc, drawingText, minPlayer): what a host needs to know about an asset without playing it.
// Pure functions: no DOM, no files, no network; Node and the page share them. The page's mounts give host.still() and
// host.describe() (web/player-web.mjs); src/still-asset.mjs reads a HyperSVG's bytes for both.
//
// What the still does not do (it is one picture, not a page): text fits (7.6) are not measured, so a fitted text
// shows at its drawn size; nothing takes focus (each control shows its disabled, selected or idle look, as at the
// page's first paint); widgets, captions and other page parts are not drawn.
import { Player } from './story.mjs';
import { Drawing, narrowLayouts } from './drawing.mjs';
import { checkValue, checkContent } from './runtime.mjs';
import { chooseLayout, activeShape, shapeMapsOf, aspectsOf, directionOf, inputPicks, picksFor, pickedLayout } from './layout.mjs';
import { parseXml } from '../schema/xml.mjs';
import { moveControls } from './control-move.mjs';

const fault = (code, message, extra = {}) => Object.assign(new Error(message), { code, ...extra });
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const num = (s) => (NUMBER.test(s) ? Number(s) : null);

// The experience with the given values as its inputs' starting values (a copy; the given experience is not changed).
// inputs: {name: value} for knobs and content fields, each checked by type and bounds. Throws E-REF-UNKNOWN for a name
// that is no knob or content field, or the value's own code.
export function withStartValues(exp, inputs) {
  const names = Object.keys(inputs || {});
  if (!names.length) return exp;
  const decls = isObj(exp.doc.inputs) ? exp.doc.inputs : {};
  const doc = { ...exp.doc, inputs: { ...decls } };
  for (const name of names) {
    const d = Object.hasOwn(decls, name) ? decls[name] : null;
    if (!isObj(d) || d.kind === 'trigger') throw fault('E-REF-UNKNOWN', `${name} is not a knob or content field (${Object.keys(decls).join(', ') || 'none is declared'})`);
    const v = inputs[name];
    const wrong = d.kind === 'content' ? checkContent(d, v) : checkValue(d, v);
    if (wrong) throw fault(wrong[0], `${name}: ${wrong[1]}`);
    doc.inputs[name] = { ...d, initial: structuredClone(v) };
  }
  return { ...exp, doc };
}

// The first paint of an experience as SVG text. exp: the experience as the reader gives it ({doc, scenes, blocks,
// shell}). options:
// - inputs: starting values, as above; theme: the host's theme (one of the experience's themes);
// - colors: the host's colours, already checked (src/host-colors.mjs hostColors(...).roles), or null;
// - size: {width, height}, the box the picture is for: it chooses the layout as the player's box does (7.4) and is
//   written as the picture's width and height. Without it the first layout in list order shows, at the drawing's size;
// - options: the host's picks on host-selected axes (10.6); language: the host's language;
// - modules, capabilities: as the engine takes them (a pinned capability's record, D55).
// Returns {svg, scene, layout}. Throws {code, message} when the engine cannot start or the drawing faults.
export function drawStill(exp, { inputs = null, theme = null, colors = null, size = null, options = {}, language = null, modules = null, capabilities = {} } = {}) {
  const e = withStartValues(exp, inputs);
  if (theme != null && !Object.hasOwn(e.doc.themes || {}, theme)) throw fault('E-AXIS-INPUT', `theme ${JSON.stringify(theme)} is not one of the experience's themes (${Object.keys(e.doc.themes || {}).join(', ') || 'it declares none'})`);
  const space = size && Number(size.width) > 0 && Number(size.height) > 0 ? { width: Number(size.width), height: Number(size.height) } : null;
  let player;
  try { player = new Player(e, { capabilities, modules, options, wallClock: () => Date.now() }); } catch (err) { throw fault(err?.code || 'E-HOST-ERROR', err?.message || String(err)); }
  if (language) player.state.ambient.language = language;
  // The host's picks on host-selected axes, as the page takes them (web/player-web.mjs): a pick the host made wins
  // over an input pick; an axis default only fills in.
  const hostSet = theme != null ? { theme } : {}; const hostDefault = {};
  for (const a of player.exp.doc.axes || []) {
    const id = a?.id ?? a?.axis;
    if ((a?.axis !== 'language' && a?.axis !== 'theme') || player.options?.[id] === undefined) continue;
    (Object.hasOwn(options || {}, id) ? hostSet : hostDefault)[a.axis] ??= player.options[id];
  }
  if (language) { delete hostSet.language; delete hostDefault.language; }
  const hostLanguage = hostSet.language ?? hostDefault.language;
  if (hostLanguage !== undefined) player.state.ambient.language = hostLanguage;
  if (space) player.setSize({ ...space, shape: activeShape({ ...space, direction: directionOf(player.exp.doc, player.state.ambient?.language) }, shapeMapsOf(null, player.exp.doc)) });
  const started = player.start();
  if (!started.ok || !player.scene) throw fault(started.fault?.code || 'E-HOST-ERROR', started.fault?.message || 'the experience did not start', { address: started.fault?.address ?? null });
  const readPicks = () => {
    const blocks = Object.keys(player.state.blocks).map(a => [a, player.def(a)]).filter(([, d]) => d?.axes);
    const p = inputPicks(blocks, (a, n) => player.read(a, n));
    p.experience = { ...hostDefault, ...p.experience, ...hostSet };
    for (const axis of Object.keys(hostSet)) for (const b of Object.values(p.blocks)) delete b[axis];
    return p;
  };
  let picks = readPicks();
  if (picks.bad.length) { const b = picks.bad[0]; throw fault('E-AXIS-INPUT', `axis ${b.id}: ${JSON.stringify(b.value)} is not one of its options (${b.options.join(', ')})`, { address: b.address }); }
  // A language picked by input applies before the first drawing, as on the page.
  const lang = picks.experience.language;
  if (lang && lang !== player.state.ambient.language) {
    const r = player.setLanguage(lang);
    if (!r.ok) throw fault(r.fault?.code || 'E-HOST-ERROR', r.fault?.message || 'the language did not apply');
    picks = readPicks();
  }
  const memory = {};
  const choose = (address, block, sp) => {
    const maps = shapeMapsOf(block?.doc, player.exp.doc);
    const layouts = narrowLayouts(block?.doc?.layouts, player.exp.doc, block?.doc);
    const input = pickedLayout(layouts, picksFor(picks, address), maps);
    const c = chooseLayout(layouts, sp && { ...sp, direction: directionOf(player.exp.doc, player.state.ambient?.language) }, { input, aspectOf: aspectsOf(block), maps });
    if (c.id != null) memory[address] = c.id;
    return c.id;
  };
  // A slider's handle and a dial's part stand where the value puts them (5.11), in Node and on any page alike.
  const d = new Drawing(player, { layouts: memory, picks, theme: picks.experience.theme, colors: colors || null, mover: moveControls });
  const shellId = player.shellId;
  if (shellId) {
    d.mountShell(shellId, choose(shellId, player.exp.shell, space), space);
    const st = d.stageSpace();
    d.mountStage(player.scene, choose(player.scene, player.exp.scenes[player.scene], st || space), null, st);
  } else d.mountScene(player.scene, choose(player.scene, player.exp.scenes[player.scene], space), space);
  if (!d.root) throw fault('E-HOST-ERROR', `the scene ${player.scene} has no drawing`);
  player.takeDirty?.();
  player.bindingPhase(() => d.paint());
  // The ambient layout value (B7): written after a paint; a binding that reads it paints once more, as on the page.
  const v = d.layoutValue();
  if (JSON.stringify(v) !== JSON.stringify(player.state.ambient.layout ?? null)) {
    player.state.ambient.layout = Object.freeze(v);
    player.bindingPhase(() => d.paint());
  }
  const bad = d.faults.find(f => f.code === 'E-EVENT-LOOP'); // as the page: a binding loop stops it
  if (bad) throw fault(bad.code, bad.message, { address: bad.address ?? null });
  startLooks(player, d);
  return { svg: plainSvg(d, space), scene: player.scene, layout: memory[player.scene] ?? null };
}

// Control looks (5.11) at the first paint, as web/input-web.mjs looks() picks them with no pointer and no focus:
// disabled while the control is off, else selected (a toggle that is on, the chosen option of a choice), else idle.
// The control's other looks are hidden.
const LOOKS = ['disabled', 'pressed', 'selected', 'focus', 'hover', 'idle'];
function startLooks(player, d) {
  for (const [addr, f] of Object.entries(d.frames)) {
    for (const [cid, c] of Object.entries(player.def(addr)?.controls || {})) {
      const targets = c?.kind === 'choice' ? Object.entries(c.options || {}).map(([o, x]) => [x?.target, o]) : [[c?.target]];
      for (const [t, option] of targets) {
        const lk = (f.byLocal.get(t)?.children || []).filter(n => n.name && LOOKS.includes(n.attrs['data-hsvg-variant']));
        if (!lk.length) continue;
        let selected = false;
        try { selected = c.kind === 'toggle' ? player.read(addr, c.value) === true : c.kind === 'choice' && JSON.stringify(player.optionValue(addr, c, c.options[option])) === JSON.stringify(player.controlValue(addr, cid)); } catch { selected = false; }
        const want = { disabled: !player.controlEnabled(addr, cid, option), selected, idle: true };
        const has = new Set(lk.map(n => n.attrs['data-hsvg-variant']));
        const pick = LOOKS.find(l => want[l] && has.has(l)) || 'idle';
        for (const n of lk) d.set(n, 'display', n.attrs['data-hsvg-variant'] === pick ? undefined : 'none');
      }
    }
  }
}

// The drawing as plain SVG text: the xmlns, the size when one was given, and no data-hsvg-* or data-player-* attribute.
function plainSvg(d, space) {
  const strip = (n) => {
    if (!n.name) return { text: n.text };
    const attrs = {}; const order = [];
    for (const k of n.attrOrder) if (k in n.attrs && !/^data-(hsvg|player)-/.test(k)) { attrs[k] = n.attrs[k]; order.push(k); }
    return { name: n.name, attrs, attrOrder: order, children: n.children.map(strip) };
  };
  const root = strip(d.root);
  const put = (k, v) => { if (!(k in root.attrs)) root.attrOrder.push(k); root.attrs[k] = v; };
  if (!('xmlns' in root.attrs)) { root.attrOrder.unshift('xmlns'); root.attrs.xmlns = 'http://www.w3.org/2000/svg'; }
  if (space) { put('width', String(space.width)); put('height', String(space.height)); }
  return d.serialize(root);
}

// ---------- describe() ----------
// A viewBox of exactly four numbers, or null.
const viewBoxOf = (v) => {
  if (typeof v !== 'string') return null;
  const parts = v.trim().split(/[\s,]+/);
  if (parts.length !== 4) return null;
  const out = parts.map(num);
  return out.every(x => x !== null) ? out : null;
};
// A width or height that is a plain number or a number in px, or null.
const lengthOf = (v) => (typeof v === 'string' ? num(v.trim().replace(/px$/, '')) : null);

// The colour roles a host may set (7.7.1): each theme's colour roles, on top of those of the theme it extends, in theme
// order, each name once.
export function colorRoleNames(doc) {
  const out = []; const seen = new Set();
  const themes = isObj(doc?.themes) ? doc.themes : {};
  for (const t of Object.values(themes)) {
    if (!isObj(t)) continue;
    const base = typeof t.extends === 'string' && isObj(themes[t.extends]) && isObj(themes[t.extends].colorRoles) ? themes[t.extends].colorRoles : null;
    const own = isObj(t.colorRoles) ? t.colorRoles : null;
    if (!base && !own) continue;
    for (const k of Object.keys({ ...(base || {}), ...(own || {}) })) if (!seen.has(k)) { seen.add(k); out.push(k); }
  }
  return out;
}

// {name, version, minPlayer?, viewBox, size, inputs, outputs, roles}, keys in this order.
// - name: the asset's id; version: about.version when it is text, else null; minPlayer: only when the record has one;
// - viewBox: [x, y, width, height] of the drawing's root, or null; size: {width, height} from the root's width and
//   height when both are plain numbers or px, else the viewBox's, else null;
// - inputs: every input but triggers, in their order: {name, type, start, min, max}, null where not declared;
// - outputs: the names of the outputs a host hears (kind event or record), as host.outputs() lists them;
// - roles: the colour roles a host may set (colorRoleNames).
export function describeDoc(name, doc, drawingText, minPlayer = null) {
  const out = { name, version: typeof doc?.about?.version === 'string' ? doc.about.version : null };
  if (typeof minPlayer === 'string') out.minPlayer = minPlayer;
  let attrs = {};
  try { attrs = typeof drawingText === 'string' ? parseXml(drawingText).attrs : {}; } catch { attrs = {}; }
  const box = viewBoxOf(attrs.viewBox);
  const w = lengthOf(attrs.width); const h = lengthOf(attrs.height);
  out.viewBox = box;
  out.size = w !== null && h !== null ? { width: w, height: h } : box ? { width: box[2], height: box[3] } : null;
  const decls = isObj(doc?.inputs) ? doc.inputs : {};
  out.inputs = Object.entries(decls).filter(([, d]) => isObj(d) && d.kind !== 'trigger').map(([n, d]) => ({
    name: n,
    type: typeof d.type === 'string' ? d.type : null,
    start: d.initial === undefined ? null : structuredClone(d.initial),
    min: typeof d.minimum === 'number' ? d.minimum : null,
    max: typeof d.maximum === 'number' ? d.maximum : null,
  }));
  out.outputs = Object.entries(isObj(doc?.outputs) ? doc.outputs : {}).filter(([, o]) => o?.kind === 'event' || o?.kind === 'record').map(([n]) => n);
  out.roles = colorRoleNames(doc);
  return out;
}

// The drawing a describe reads on a mount: the start scene's own drawing (the one its document names), else its first.
export function startDrawing(exp) {
  const sc = exp?.scenes?.[exp?.doc?.story?.start];
  const ds = sc?.drawings || {};
  return (ds.main || Object.values(ds)[0])?.text ?? null;
}
