// Runtime and host follow-ups from the first reviews. Role-prefixed names (5.3.1), initial values at
// mount (5.1, 5.3), changed: only for a setting that differs (9.2 step 4), changed:chapter when a skipWhen changes
// the count (5.5).
import { Engine } from '../src/runtime.mjs';
import { Player } from '../src/story.mjs';
import { eq, ok, repo, schemas, addonCode, granting } from './helpers.mjs';
import path from 'node:path';
import fs from 'node:fs';
import { loadExperience, folderSource, checkCells } from '../src/load.mjs';
import { mapSource } from './helpers.mjs';
import { makePageDoor } from '../src/capabilities.mjs';
const aiCap = await addonCode('../src/capabilities/ai.mjs', import.meta.url) ?? {};
import { setup as drawingSetup } from './w4d-helpers.mjs';
const { Ai } = await addonCode('../src/ai.mjs', import.meta.url) ?? {};

let aiLoaded;
async function aiPlayer() {
  aiLoaded ??= loadExperience(await folderSource(path.join(repo, 'engine', 'v2', 'tests', 'ai-fixture')), schemas());
  const p = new Player(structuredClone(aiLoaded.experience));
  ok(p.start().ok, 'starts');
  return p;
}

const experience = (scene, exp = {}) => ({
  doc: { format: 'hsvg/2.0', kind: 'experience', id: 't', language: 'en', story: { start: 'one', scenes: { one: 'one.json' } }, ...exp },
  words: { en: {} }, data: {}, blocks: {},
  scenes: { one: { doc: { format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'x.svg', ...scene }, words: {} } },
});
const start = (scene, exp) => { const e = new Engine(experience(scene, exp)); const r = e.transaction('host', () => e.mount('one', 'scene', 'one')); return [e, r]; };
const faultOf = (fn) => { try { fn(); } catch (e) { return e.code; } return null; };

export const tests = {
  // ---------- 1. role-prefixed names (W4-K Request 2) ----------
  'a role-prefixed field reads as one name: action.text (5.3.1)'() {
    const [e, r] = start({ values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 99 } } }, {
      inputs: { 'action.text': { kind: 'content', type: 'string', maxLength: 20, initial: 'Order now' } },
    });
    ok(r.ok, r.fault?.message);
    eq(e.eval('one', 'action.text'), 'Order now');
    eq(e.eval('one', "action.text + '!'"), 'Order now!');
    eq(e.eval('one', 'length(action.text)'), 9);
    eq(e.template('one', 'Tap: {{ action.text }}'), 'Tap: Order now');
  },
  'an undeclared role-prefixed name still faults; member access on other names is unchanged'() {
    const [e, r] = start({ values: { pos: { type: 'object', properties: { x: { type: 'number', minimum: 0, maximum: 9 } }, initial: { x: 3 } } } });
    ok(r.ok, r.fault?.message);
    eq(e.eval('one', 'pos.x'), 3);
    eq(faultOf(() => e.eval('one', 'action.text')), 'E-FORMULA');
  },

  // ---------- 2. initial values at mount (W4-K Request 3) ----------
  'a value initial outside its bounds faults at mount (5.1)'() {
    const [, r] = start({ values: { score: { type: 'number', initial: 7, minimum: 0, maximum: 3 } } });
    ok(!r.ok); eq(r.fault.code, 'E-RANGE'); ok(/initial of value score/.test(r.fault.message), r.fault.message);
  },
  'a value initial of the wrong type faults at mount (5.1)'() {
    const [, r] = start({ values: { on: { type: 'boolean', initial: 'yes' } } });
    ok(!r.ok); eq(r.fault.code, 'E-TYPE');
  },
  "an experience input's initial off its step or enum faults at mount (5.3)"() {
    eq(faultOf(() => new Engine(experience({}, { inputs: { speed: { kind: 'knob', type: 'number', minimum: 0.5, maximum: 1.5, step: 0.25, initial: 0.6 } } }))), 'E-RANGE');
    eq(faultOf(() => new Engine(experience({}, { inputs: { colour: { kind: 'content', type: 'string', maxLength: 5, enum: ['red', 'blue'], initial: 'green' } } }))), 'E-RANGE');
    eq(faultOf(() => new Engine(experience({}, { values: { best: { type: 'number', initial: -1, minimum: 0, maximum: 3, lifetime: 'saved' } } }))), 'E-RANGE');
  },
  "a component input's own initial is checked even when the use gives a value (5.3)"() {
    const ex = experience({ uses: [{ id: 'b', use: 'badge', with: { size: '2' } }] });
    ex.blocks = { badge: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'badge', drawing: 'b.svg', inputs: { size: { kind: 'content', type: 'number', minimum: 0, maximum: 3, initial: 9 } } } } };
    const e = new Engine(ex);
    const r = e.transaction('host', () => e.mount('one', 'scene', 'one'));
    ok(!r.ok); eq(r.fault.code, 'E-RANGE'); eq(r.fault.address, 'one/b');
  },
  'good initials, a language object and a tier object for text mount clean'() {
    const [e, r] = start({ values: { n: { type: 'number', initial: 1, minimum: 0, maximum: 3 } } }, {
      inputs: { 'message.headline': { kind: 'content', type: 'string', maxLength: 20, initial: { en: 'Fresh bread', de: 'Frisches Brot' } },
        note: { kind: 'content', type: 'string', maxLength: 10, initial: { short: 'Hi', medium: 'Hello' } } },
    });
    ok(r.ok, r.fault?.message);
    eq(e.read('one', 'n'), 1);
  },

  // ---------- 3. changed: only when a setting differs (W4-S Request 9) ----------
  'a setting of muted, volume or voice to the same value queues no changed: (9.2 step 4)'() {
    const [e, r] = start({
      values: { heard: { type: 'number', initial: 0, minimum: 0, maximum: 99 } },
      on: {
        'press:same': [{ id: 's', actions: [{ id: 'm', call: 'player.setting', with: {muted: 'false'} }, { id: 'v', call: 'player.setting', with: {volume: '1'} }] }],
        'press:other': [{ id: 'o', actions: [{ id: 'm', call: 'player.setting', with: {muted: 'true'} }] }],
        'changed:muted': [{ id: 'cm', actions: [{ id: 'a', set: 'heard', to: 'heard + 1' }] }],
        'changed:volume': [{ id: 'cv', actions: [{ id: 'a', set: 'heard', to: 'heard + 10' }] }],
      },
    });
    ok(r.ok, r.fault?.message);
    ok(e.send('one', 'press:same').ok);
    eq(e.read('one', 'heard'), 0, 'nothing differs');
    ok(e.send('one', 'press:other').ok);
    eq(e.read('one', 'heard'), 1, 'muted differs once');
    ok(e.send('one', 'press:other').ok);
    eq(e.read('one', 'heard'), 1, 'the same value again');
  },

  // ---------- 9. changed:chapter when a skipWhen changes the count (W4-R) ----------
  'changed:chapter is heard when a skipWhen changes the count while a step is on the stage (5.5)'() {
    const scene = (id) => ({ doc: { format: 'hsvg/2.0', kind: 'scene', id, drawing: 'x.svg', outputs: { next: { kind: 'event' } },
      on: { 'press:skip': [{ id: 's', actions: [{ id: 't', set: 'skipTwo', to: '!skipTwo' }] }], 'changed:chapter': [{ id: 'h', actions: [{ id: 'a', set: 'heard', to: 'heard + 1' }] }] } }, words: {} });
    const p = new Player({
      doc: { format: 'hsvg/2.0', kind: 'experience', id: 'deck', language: 'en',
        values: { skipTwo: { type: 'boolean', initial: false }, heard: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
        story: { start: 'deck', scenes: { one: 'one.json', two: 'two.json', three: 'three.json' },
          chapters: [{ id: 'deck', scenes: ['one', { scene: 'two', skipWhen: 'skipTwo' }, 'three'], next: 'next' }] } },
      words: { en: {} }, data: {}, blocks: {}, scenes: { one: scene('one'), two: scene('two'), three: scene('three') },
    });
    ok(p.start().ok);
    eq(p.read('one', 'chapter').count, 3);
    ok(p.send('one', 'press:skip').ok);
    eq(p.read('one', 'chapter').count, 2);
    eq(p.read('experience', 'heard'), 1, 'heard once, in the same transaction');
    ok(p.send('one', 'press:skip').ok);
    eq(p.read('experience', 'heard'), 2);
  },

  // ---------- 4. ai.mjs on the door; page parts get a door (W4-S Requests 4, 5) ----------
  async 'ai.mjs works on its door: no aiView, no engine reference, its state rolls back (10.11)'() {
    eq('aiView' in aiCap, false, 'aiView is gone');
    const src = fs.readFileSync(path.join(repo, 'engine', 'v2', 'src', 'ai.mjs'), 'utf8');
    ok(!/\bengine\b\s*[.[]/.test(src.replace(/\/\/.*$/gm, '')), 'ai.mjs reaches nothing through an engine object');
    const p = await aiPlayer();
    ok(p.ai instanceof Ai);
    eq(Object.isFrozen(p.ai.door), true, 'it holds a frozen door');
    eq('engine' in p.ai, false);
    ok(p.setInput('askText', 'oil', 'widget').ok);
    ok(p.send('desk', 'askGuide', {}, 'widget').ok);
    eq(p.ai.waiting('desk'), true, 'the ask waits in its own state');
    p.advance(0);
    eq(p.read('desk', 'answer'), 'Oil keeps the chain smooth and quiet.');
    eq(p.ai.waiting('desk'), false);
  },
  async "a page part gets a page door: copies to read, whole steps to write, faults on the page's stop path"() {
    const p = await aiPlayer();
    const stops = []; let paints = 0;
    const page = { drawing: null, errors: [], fault: (r, source) => { stops.push([r.fault.code, source]); return r; }, after: () => { paints++; } };
    const door = makePageDoor(p, 'shell', page);
    ok(Object.isFrozen(door) && Object.isFrozen(door.experience), 'the door and what it reads are frozen');
    eq(door.shellId, p.shellId);
    const words = door.words(door.shellId); words.injected = 'x';
    eq('injected' in p.words(door.shellId), false, 'words are a copy');
    let r = door.setInput('askText', 'oil');
    ok(r.ok); eq(door.input('askText'), 'oil'); eq(paints, 1, 'a step repaints');
    const before = p.state.revision;
    r = door.setInput('askText', 42);
    ok(!r.ok); eq(stops, [['E-TYPE', 'control']], 'a fault takes the stop path'); eq(p.state.revision, before);
    eq(door.revision(), p.state.revision);
    eq(door.exposed('ai'), p.ai);
    eq(door.exposed('state'), null, "the engine's own fields are not exposed names");
  },

  // ---------- 5. snap inside activate (W4-D Request 2) ----------
  'an accepted drop of a snap drag rests in the same step; a pick-up clears it (5.11)'() {
    const { p, d } = drawingSetup({ edit: (f) => { const c = f['scenes/one/scene.json'].controls.token; c.drops = ['goal', 'home']; c.accept = "event.drop === 'goal'"; c.missEvent = 'missed'; } });
    const before = p.state.revision;
    const r = p.activate('one', 'token', 'goal', 'seat');
    ok(r.ok, r.fault?.message);
    eq(p.state.revision, before + 1, 'one step');
    eq(p.state.blocks.one.snaps, { token: 'goal' });
    eq([...d.snapNodes().keys()].length, 1, 'the drawing paints the rest');
    ok(p.hold('one', 'token', true).ok);
    eq(p.state.blocks.one.snaps, {}, 'picked up: home again');
    ok(p.activate('one', 'token', 'goal').ok);
    ok(p.activate('one', 'token', 'home').ok, 'refused by accept');
    eq(p.state.blocks.one.snaps, {}, 'a refused drop returns the item home');
  },
  'a snap rest rolls back with a fault in the drop step (5.11, 9.2)'() {
    const { p } = drawingSetup({ edit: (f) => { const s = f['scenes/one/scene.json']; s.on ??= {}; s.on.dropped = [{ id: 'bad', actions: [{ id: 'w', set: 'nothing', to: '1' }] }]; } });
    const r = p.activate('one', 'token', 'goal');
    eq(r.ok, false);
    eq(p.state.blocks.one.snaps, undefined);
  },
  'a drag without snap never rests through activate'() {
    const { p } = drawingSetup({ edit: (f) => { delete f['scenes/one/scene.json'].controls.token.snap; } });
    ok(p.activate('one', 'token', 'goal').ok);
    eq(p.state.blocks.one.snaps, undefined);
  },

  // ---------- 6. repeated uses follow a changed list (W4-D Request 3, 4.5) ----------
  'a changed list keeps, moves, adds and removes repeated uses by key (4.5)'() {
    const card = { doc: { format: 'hsvg/2.0', kind: 'component', id: 'card', drawing: 'card.svg',
      inputs: { name: { kind: 'content', type: 'string', maxLength: 8, initial: '' }, place: { kind: 'content', type: 'number', minimum: 0, maximum: 9, initial: 0 } },
      values: { taps: { type: 'number', initial: 0, minimum: 0, maximum: 9 }, moved: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
      on: { tap: [{ id: 't', actions: [{ id: 'a', set: 'taps', to: 'taps + 1' }] }], 'changed:place': [{ id: 'm', actions: [{ id: 'a', set: 'moved', to: 'moved + 1' }] }] },
      exit: [{ id: 'bye', emit: 'gone', as: 'record', with: { name: 'name' } }] }, words: {}, drawings: {} };
    const ex = experience({
      values: { names: { type: 'array', items: { type: 'string', maxLength: 8 }, maxItems: 5, initial: ['ann', 'bo', 'cy'] } },
      uses: [{ id: 'rows', use: 'card', into: 'row', items: 'names', key: 'item', with: { name: 'item', place: 'index' } }],
      on: {
        'press:swap': [{ id: 's', actions: [{ id: 'w', set: 'names', to: "['cy', 'ann', 'dee']" }] }],
        'press:back': [{ id: 'b', actions: [{ id: 'w', set: 'names', to: "['bo', 'cy']" }] }],
      },
    });
    ex.blocks = { card };
    const p = new Player(ex);
    ok(p.start().ok);
    const keys = () => p.state.blocks.one.uses.find(u => u.id === 'rows').keys;
    eq(keys(), ['ann', 'bo', 'cy']);
    ok(p.send('one/rows[ann]', 'tap').ok); ok(p.send('one/rows[cy]', 'tap').ok); ok(p.send('one/rows[bo]', 'tap').ok);
    const lists = p.state.lists || 0;
    ok(p.send('one', 'press:swap').ok);
    eq(keys(), ['cy', 'ann', 'dee'], 'the new order');
    eq([p.read('one/rows[cy]', 'taps'), p.read('one/rows[ann]', 'taps')], [1, 1], 'kept uses keep their values');
    eq([p.read('one/rows[cy]', 'place'), p.read('one/rows[ann]', 'place'), p.read('one/rows[dee]', 'place')], [0, 1, 2], 'with is read with the new index');
    eq([p.read('one/rows[cy]', 'moved'), p.read('one/rows[ann]', 'moved')], [1, 1], 'a kept use hears its changed input');
    eq(p.read('one/rows[dee]', 'taps'), 0, 'a new key gets a new use');
    eq(p.state.blocks['one/rows[bo]'], undefined, 'a gone key is removed');
    eq(p.state.records['one/rows[bo]#gone'], [{ name: 'bo' }], 'after its exit list');
    eq(p.state.lists, lists + 1);
    ok(p.send('one', 'press:back').ok);
    eq(keys(), ['bo', 'cy']);
    eq(p.read('one/rows[bo]', 'taps'), 0, 'a removed and re-added key starts with fresh moment values');
    eq(p.read('one/rows[cy]', 'taps'), 1);
  },
  'duplicate keys fault, at mount and on a change (4.5, E-ID-DUPLICATE)'() {
    const card = { doc: { format: 'hsvg/2.0', kind: 'component', id: 'card', drawing: 'card.svg', inputs: { name: { kind: 'content', type: 'string', maxLength: 8, initial: '' } } }, words: {}, drawings: {} };
    const ex = experience({
      values: { names: { type: 'array', items: { type: 'string', maxLength: 8 }, maxItems: 5, initial: ['a', 'b'] } },
      uses: [{ id: 'rows', use: 'card', into: 'row', items: 'names', key: 'item', with: { name: 'item' } }],
      on: { 'press:dup': [{ id: 'd', actions: [{ id: 'w', set: 'names', to: "['a', 'a']" }] }] },
    });
    ex.blocks = { card };
    const p = new Player(ex);
    ok(p.start().ok);
    const r = p.send('one', 'press:dup');
    eq(r.ok, false); eq(r.fault.code, 'E-ID-DUPLICATE');
    eq(p.read('one', 'names'), ['a', 'b'], 'rolled back');
    ex.doc.values = {};
    ex.scenes.one.doc.values.names.initial = ['x', 'x'];
    const q = new Player(ex);
    const r2 = q.start();
    eq(r2.ok, false); eq(r2.fault.code, 'E-ID-DUPLICATE');
  },

  // A row's own write can take it off its list mid-event, and another row's entry can bring its key back as a new row
  // (fix 32 retest 5). The row that left runs nothing more of the event; a row mounted afresh starts at its start.
  'a row that leaves its list in its own transition, or in its own entry, takes no more of the event (4.5)'() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 9 };
    const row = (extra = {}) => ({ doc: { format: 'hsvg/2.0', kind: 'component', id: 'row', drawing: 'row.svg',
      values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 }, m: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
      outputs: { n: { kind: 'result', type: 'number', value: 'n' }, m: { kind: 'result', type: 'number', value: 'm' } }, ...extra }, words: {}, drawings: {} });
    const drop = { id: 'x', call: 'player.setting', with: { drop: '1' } };
    // In its transition: the exit list's write drops the row, so the transition's own actions and target are not run.
    const ex = experience({ uses: [{ id: 'rows', use: 'row', into: 'r', items: "drop === 1 ? [] : ['K']", key: 'item' }] }, { inputs: { drop: knob } });
    ex.blocks = { row: row({ machines: { m1: { initial: 'idle', states: {
      idle: { exit: [drop], on: { tap: [{ id: 't', target: 'on', actions: [{ id: 'a', set: 'm', to: 'm + 1' }] }] } },
      on: { entry: [{ id: 'e', set: 'm', to: 'm + 5' }] } } } } }) };
    const p = new Player(ex);
    ok(p.start().ok);
    ok(p.state.blocks['one/rows[K]'], 'the row is there');
    const r = p.send('one/rows[K]', 'tap');
    ok(r.ok, 'no crash');
    eq(p.state.blocks['one/rows[K]'], undefined, 'the row left');
    eq(p.state.blocks.one.uses.find(u => u.id === 'rows').keys, [], 'and its list is empty');
    // In its entry: a row whose entry drops it starts no machine.
    const ex2 = experience({ values: { show: { type: 'boolean', initial: false } },
      uses: [{ id: 'rows', use: 'row', into: 'r', items: "show && drop === 0 ? ['K'] : []", key: 'item' }],
      on: { 'press:add': [{ id: 'a', actions: [{ id: 'w', set: 'show', to: 'true' }] }] } }, { inputs: { drop: knob } });
    ex2.blocks = { row: row({ entry: [drop], machines: { m1: { initial: 'idle', states: { idle: { entry: [{ id: 'e', set: 'm', to: '1' }] } } } } }) };
    const q = new Player(ex2);
    ok(q.start().ok);
    ok(q.send('one', 'press:add').ok, 'no crash');
    eq(q.state.blocks['one/rows[K]'], undefined, 'the row left in its own entry');
    eq(q.state.blocks.one.uses.find(u => u.id === 'rows').keys, []);
  },
  // Fix 32 retest 7: a scene that leaves takes its rows with it. A row's exit list that drops it, or brings it back,
  // while its scene leaves, starts no second leave and no new row.
  "a row's exit list that drops it or brings it back while its scene leaves: it leaves once, and no row comes back (4.5)"() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 99 };
    const scene = (id, extra = {}) => ({ file: `${id}.json`, doc: { format: 'hsvg/2.0', kind: 'scene', id, drawing: `${id}.svg`, ...extra }, drawings: {}, words: {} });
    const play = (exit) => {
      const p = new Player({
        doc: { format: 'hsvg/2.0', kind: 'experience', id: 'x', language: 'en', inputs: { k: knob, n: knob },
          story: { start: 'one', scenes: { one: 'one.json', two: 'two.json' }, links: [{ id: 'one-two', from: 'one', on: 'next', to: 'two' }] } },
        words: { en: {} }, data: {},
        blocks: { c: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'c', drawing: 'c.svg',
          values: { e: { type: 'number', initial: 0, minimum: 0, maximum: 9 } }, entry: [{ id: 'born', set: 'e', to: 'e + 1' }],
          inputs: { cnt: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 99 } },
          exit: [{ id: 'cnt', call: 'player.setting', with: { n: 'cnt + 1' } }, ...exit],
          machines: { m: { initial: 'a', states: { a: {} } } } }, words: {}, drawings: {} } },
        scenes: { one: scene('one', { uses: [{ id: 'row', use: 'c', into: 'r', key: 'item', items: "k === 0 ? ['K'] : []", with: { cnt: 'n' } }],
          outputs: { next: { kind: 'event' } }, on: { go: [{ id: 'g', actions: [{ id: 'e', emit: 'next' }] }] } }), two: scene('two') },
      });
      ok(p.start().ok);
      ok(p.send('one', 'go').ok, 'no crash');
      eq(p.scene, 'two');
      eq(Object.keys(p.state.blocks).filter(a => a.startsWith('one')), [], 'nothing of the old scene stays');
      return p;
    };
    // Its exit drops it: the exit list runs once (n is 1, not 2).
    eq(play([{ id: 'drop', call: 'player.setting', with: { k: '1' } }]).state.blocks.experience.inputs.n, 1, 'one exit');
    // Its exit drops it and brings it back: no new row starts in the leaving scene, and the exit list runs once.
    eq(play([{ id: 'drop', call: 'player.setting', with: { k: '1' } }, { id: 'back', call: 'player.setting', with: { k: '0' } }]).state.blocks.experience.inputs.n, 1, 'one exit, no new row');
  },
  // Fix 32 retest 7: a row's address carries its key, so a key that is empty or holds / [ or ] stops play.
  "a list key that is empty, holds / [ or ], or names no formula reads stops play with E-ID-SHAPE; other keys play (4.5)"() {
    const ex = (items) => {
      const e = experience({ uses: [{ id: 'rows', use: 'row', into: 'r', items, key: 'item' }] });
      e.blocks = { row: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'row', drawing: 'row.svg' }, words: {}, drawings: {} } };
      return e;
    };
    for (const k of ['k]', 'a[b', 'a/b', '', '__proto__', 'prototype', 'constructor']) {
      const r = new Player(ex(`[${JSON.stringify(k).replace(/"/g, "'")}]`)).start();
      eq([k, r.ok, r.fault?.code], [k, false, 'E-ID-SHAPE']);
    }
    const p = new Player(ex("['Ann', 'Q12', 'b c']"));
    ok(p.start().ok, 'data keys need not be kebab-case');
    eq(p.state.blocks.one.uses.find(u => u.id === 'rows').keys, ['Ann', 'Q12', 'b c']);
  },
  "a row whose entry drops it and whose exit brings it back loops: the press faults E-EVENT-LOOP, naming the list, and is rolled back (4.5)"() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 9 };
    const ex = experience({ values: { show: { type: 'boolean', initial: false } },
      uses: [{ id: 'rows', use: 'row', into: 'r', items: "show && drop === 0 ? ['K'] : []", key: 'item' }],
      on: { 'press:add': [{ id: 'a', actions: [{ id: 's', set: 'show', to: 'true' }] }] } }, { inputs: { drop: knob } });
    ex.blocks = { row: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'row', drawing: 'row.svg',
      entry: [{ id: 'drop', call: 'player.setting', with: { drop: '1' } }], exit: [{ id: 'back', call: 'player.setting', with: { drop: '0' } }],
      machines: { m: { initial: 'a', states: { a: {} } } } }, words: {}, drawings: {} } };
    const p = new Player(ex);
    ok(p.start().ok);
    const r = p.send('one', 'press:add');
    eq([r.ok, r.fault?.code], [false, 'E-EVENT-LOOP']);
    ok(/one rows/.test(r.fault.message) && /K/.test(r.fault.message), r.fault.message);
    eq([p.state.blocks.one.uses.find(u => u.id === 'rows').keys, p.read('one', 'show'), p.state.blocks.experience.inputs.drop], [[], false, 0], 'rolled back');
    eq(p.state.blocks['one/rows[K]'], undefined);
  },
  "a state's exit list that ends its own row runs once (4.5)"() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 99 };
    const ex = experience({ uses: [{ id: 'rows', use: 'row', into: 'r', items: "k === 0 ? ['K'] : []", key: 'item', with: { cnt: 'n' } }] },
      { inputs: { k: knob, n: knob } });
    ex.blocks = { row: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'row', drawing: 'row.svg',
      inputs: { poke: { kind: 'trigger' }, cnt: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 99 } },
      machines: { m: { initial: 'a', states: {
        a: { exit: [{ id: 'cnt', call: 'player.setting', with: { n: 'cnt + 1' } }, { id: 'drop', call: 'player.setting', with: { k: '1' } }],
          on: { poke: [{ id: 't', target: 'b' }] } }, b: {} } } } }, words: {}, drawings: {} } };
    const p = new Player(ex);
    ok(p.start().ok);
    const r = p.send('one/rows[K]', 'poke');
    ok(r.ok, r.fault?.message);
    eq(p.state.blocks.experience.inputs.n, 1, 'one exit');
    eq(p.state.blocks['one/rows[K]'], undefined, 'gone');
  },
  "a link that ends a visit leaves the waiting scene: no row starts in it while it leaves (4.5)"() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 99 };
    const scene = (id, extra = {}) => ({ file: `${id}.json`, doc: { format: 'hsvg/2.0', kind: 'scene', id, drawing: `${id}.svg`,
      outputs: { next: { kind: 'event' } }, on: { go: [{ id: 'g', actions: [{ id: 'e', emit: 'next' }] }] }, ...extra }, drawings: {}, words: {} });
    const p = new Player({
      doc: { format: 'hsvg/2.0', kind: 'experience', id: 'x', language: 'en', inputs: { k: knob, n: knob },
        story: { start: 'one', scenes: { one: 'one.json', two: 'two.json', three: 'three.json' },
          links: [{ id: 'one-two', from: 'one', on: 'next', to: 'two', visit: true }, { id: 'two-three', from: 'two', on: 'next', to: 'three' }] } },
      words: { en: {} }, data: {},
      blocks: { c: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'c', drawing: 'c.svg',
        inputs: { cnt: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 99 } },
        exit: [{ id: 'cnt', call: 'player.setting', with: { n: 'cnt + 1' } }],
        machines: { m: { initial: 'a', states: { a: {} } } } }, words: {}, drawings: {} },
        // A part of the visited scene whose exit changes the waiting scene's list.
        d: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'd', drawing: 'd.svg', exit: [{ id: 'swap', call: 'player.setting', with: { k: '1' } }],
          machines: { m: { initial: 'a', states: { a: {} } } } }, words: {}, drawings: {} } },
      scenes: { one: scene('one', { uses: [{ id: 'row', use: 'c', into: 'r', key: 'item', items: "k === 0 ? ['K'] : ['J']", with: { cnt: 'n' } }] }),
        two: scene('two', { uses: [{ id: 'part', use: 'd' }] }), three: scene('three') },
    });
    const st = p.start();
    ok(st.ok, st.fault?.message);
    ok(p.send('one', 'go').ok); eq(p.scene, 'two');
    const r = p.send('two', 'go');
    ok(r.ok, r.fault?.message); eq(p.scene, 'three');
    eq(Object.keys(p.state.blocks).filter(a => a.startsWith('one')), [], 'nothing of the waiting scene stays');
    eq(p.state.blocks.experience.inputs.n, 1, 'one row left it: none started in it while it left');
  },
  // Fix 32 retest 9: only rows cut short while they start count towards holding a key. A list that drops and
  // brings back a started row twice in one transaction keeps its row.
  "a started row taken off its list and back twice in one transaction keeps its row: nothing is held (4.5)"() {
    const ex = experience({ values: { show: { type: 'boolean', initial: true } },
      uses: [{ id: 'rows', use: 'row', into: 'r', items: "show ? ['K'] : []", key: 'item' }],
      on: { 'press:flip': [{ id: 'a', actions: [{ id: 's', set: 'show', to: 'false' }, { id: 'e', emit: 'b' }] }],
        b: [{ id: 'b', actions: [{ id: 's', set: 'show', to: 'true' }, { id: 'e', emit: 'c' }] }],
        c: [{ id: 'c', actions: [{ id: 's', set: 'show', to: 'false' }, { id: 'e', emit: 'd' }] }],
        d: [{ id: 'd', actions: [{ id: 's', set: 'show', to: 'true' }] }] } });
    ex.blocks = { row: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'row', drawing: 'row.svg',
      values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 } }, machines: { m: { initial: 'a', states: { a: {} } } } }, words: {}, drawings: {} } };
    const p = new Player(ex);
    ok(p.start().ok);
    const r = p.send('one', 'press:flip');
    ok(r.ok, r.fault?.message);
    eq(p.state.blocks.one.values.show, true);
    eq(p.state.blocks.one.uses.find(u => u.id === 'rows'), { id: 'rows', keys: ['K'] }, 'the key has its row; nothing held');
    ok(p.state.blocks['one/rows[K]'], 'K has a row');
  },
  // A row whose entry takes it off its list and whose exit gives it back: the press that shows it loops, faults and
  // is rolled back whole, so the exits it ran are undone too. A fault from a person's press stops play (9.2).
  "a loop a row's entry and exit make faults, and the press is rolled back with the exits it ran (4.5, 9.2)"() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 99 };
    const ex = experience({ values: { show: { type: 'boolean', initial: false }, seen: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
      uses: [{ id: 'rows', use: 'row', into: 'r', items: "show && drop === 0 ? ['K'] : []", key: 'item', with: { cnt: 'n' } }],
      on: { 'press:add': [{ id: 'a', actions: [{ id: 's', set: 'show', to: 'true' }] }], 'press:hide': [{ id: 'h', actions: [{ id: 's', set: 'show', to: 'false' }] }],
        'press:other': [{ id: 'o', actions: [{ id: 'w', set: 'seen', to: 'seen + 1' }] }] } }, { inputs: { drop: knob, n: knob } });
    ex.blocks = { row: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'row', drawing: 'row.svg',
      inputs: { cnt: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 99 } },
      entry: [{ id: 'drop', call: 'player.setting', with: { drop: '1' } }],
      exit: [{ id: 'cnt', call: 'player.setting', with: { n: 'cnt + 1' } }, { id: 'back', call: 'player.setting', with: { drop: '0' } }],
      machines: { m: { initial: 'a', states: { a: {} } } } }, words: {}, drawings: {} } };
    const p = new Player(ex);
    const rows = () => p.state.blocks.one.uses.find(u => u.id === 'rows');
    ok(p.start().ok);
    eq(p.send('one', 'press:add').fault?.code, 'E-EVENT-LOOP');
    eq([rows(), p.state.blocks.experience.inputs.n], [{ id: 'rows', keys: [] }, 0], 'the press is undone, its exits with it');
    eq(p.send('one', 'press:other').stopped, true, 'play stopped at the fault');
  },

  // Fix 32 retest 11: an ordinary list that takes a key off and brings it back again and again in one press, each
  // time from a change outside its rows, keeps the row: only returns in the following that took the row away count.
  'a list flipped off and on six times in one press keeps its row (4.5)'() {
    for (const slide of [false, true]) {
      const flip = slide ? [{ id: 't', set: 'at', to: '1 - at' }] : [{ id: 't', set: 'show', to: '!show' }];
      const ex = experience({ values: { show: { type: 'boolean', initial: true }, at: { type: 'number', initial: 0, minimum: 0, maximum: 1 }, seen: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
        uses: [{ id: 'row', use: 'c', into: 'r', key: 'item', items: slide ? "at === 0 ? ['k'] : ['j']" : "show ? ['k'] : []" }],
        on: { 'press:cycle': [{ id: 'c', actions: Array.from({ length: 6 }, (_, i) => ({ id: `e${i}`, emit: 'flip' })) }], flip: [{ id: 'f', actions: flip }],
          'press:read': [{ id: 'r', actions: [{ id: 's', set: 'seen', to: 'uses.row.k.n' }] }] } });
      ex.blocks = { c: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'c', drawing: 'c.svg',
        values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 } }, outputs: { n: { kind: 'result', type: 'number', value: 'n' } },
        entry: [{ id: 's', set: 'n', to: '3' }], machines: { m: { initial: 'a', states: { a: {} } } } }, words: {}, drawings: {} } };
      const p = new Player(ex);
      ok(p.start().ok);
      ok(p.send('one', 'press:cycle').ok);
      eq([p.state.blocks.one.uses[0], !!p.state.blocks['one/row[k]']], [{ id: 'row', keys: ['k'] }, true], slide ? 'slide' : 'flip');
      const r = p.send('one', 'press:read');
      ok(r.ok, r.fault?.message);
      eq(p.state.blocks.one.values.seen, 3);
    }
  },
  "a list that a row's own events keep flipping faults E-EVENT-LOOP, naming the list (4.5)"() {
    const ex = experience({ values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
      uses: [{ id: 'row', use: 'c', into: 'r', key: 'item', items: "n === 0 ? ['b'] : ['c']" }],
      on: { 'row.lo': [{ id: 'l', actions: [{ id: 'l1', set: 'n', to: '0' }] }], 'row.hi': [{ id: 'h', actions: [{ id: 'h1', set: 'n', to: '1' }] }] } });
    ex.blocks = { c: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'c', drawing: 'c.svg', outputs: { lo: { kind: 'event' }, hi: { kind: 'event' } },
      entry: [{ id: 'a', emit: 'lo' }, { id: 'b', emit: 'hi' }], machines: { m: { initial: 'a', states: { a: {} } } } }, words: {}, drawings: {} } };
    const p = new Player(ex);
    const r = p.start();
    eq([r.ok, r.fault?.code], [false, 'E-EVENT-LOOP']);
  },
  // Fix 32 retest 12: the same kind of loop, carried through a row of another list, through a list inside a row, and
  // through a setting that a row writes and the scene hears. Each goes on in the following that the first row's start
  // set off, so its returns count and the list settles with K held.
  'a loop that a row sets off faults E-EVENT-LOOP, whichever blocks carry it, and is rolled back (4.5)'() {
    const m = { machines: { m: { initial: 'a', states: { a: {} } } } };
    const block = (id, doc) => ({ doc: { format: 'hsvg/2.0', kind: 'component', id, drawing: `${id}.svg`, ...m, ...doc }, words: {}, drawings: {} });
    const c = block('c', { outputs: { ping: { kind: 'event' } }, entry: [{ id: 'p', emit: 'ping' }] });
    const bool = (initial) => ({ type: 'boolean', initial });
    const loops = (r) => eq([r.ok, r.fault?.code], [false, 'E-EVENT-LOOP']);
    // Through a row of another list: the scene answers K's ping by hiding K and changing n; q's row hears n and sends
    // poke; the scene answers poke by showing K again.
    let ex = experience({ values: { show: bool(false), n: { type: 'number', initial: 0, minimum: 0, maximum: 1 } },
      uses: [{ id: 'row', use: 'c', into: 'r', key: 'item', items: "show ? ['K'] : []" }, { id: 'q', use: 'd', into: 'r', key: 'item', items: "['x']", with: { n: 'n' } }],
      on: { 'press:add': [{ id: 'a', actions: [{ id: 'a1', set: 'show', to: 'true' }] }],
        'row.ping': [{ id: 'h', actions: [{ id: 'h1', set: 'show', to: 'false' }, { id: 'h2', set: 'n', to: '1 - n' }] }],
        'q.poke': [{ id: 'g', actions: [{ id: 'g1', set: 'show', to: 'true' }] }] } });
    ex.blocks = { c, d: block('d', { inputs: { n: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 1 } }, outputs: { poke: { kind: 'event' } },
      on: { 'changed:n': [{ id: 'cn', actions: [{ id: 'cn1', emit: 'poke' }] }] } }) };
    let p = new Player(ex);
    ok(p.start().ok);
    loops(p.send('one', 'press:add'));
    eq(p.state.blocks.one.uses[0].keys, [], 'rolled back');
    // A list inside a row, looping as the player starts: the row's block hides K on its ping and shows it again on its
    // own next event.
    ex = experience({ uses: [{ id: 'l', use: 'w', into: 'r', key: 'item', items: "['x']" }] });
    ex.blocks = { c, w: block('w', { uses: [{ id: 'a', use: 'a', into: 'r' }] }),
      a: block('a', { values: { show: bool(true) }, outputs: { again: { kind: 'event' } }, uses: [{ id: 'in', use: 'c', into: 'r', key: 'item', items: "show ? ['K'] : []" }],
        on: { 'in.ping': [{ id: 'h', actions: [{ id: 'h1', set: 'show', to: 'false' }, { id: 'h2', emit: 'again' }] }], again: [{ id: 'g', actions: [{ id: 'g1', set: 'show', to: 'true' }] }] } }) };
    p = new Player(ex);
    loops(p.start());
    // Through a setting: K's entry writes the knob, and the scene's reaction to that change hides K and shows it again.
    ex = experience({ values: { show: bool(false) },
      uses: [{ id: 'row', use: 'k', into: 'r', key: 'item', items: "show ? ['K'] : []", with: { x: 'kn' } }],
      on: { 'press:add': [{ id: 'a', actions: [{ id: 'a1', set: 'show', to: 'true' }] }],
        'changed:kn': [{ id: 'h', actions: [{ id: 'h1', set: 'show', to: 'false' }, { id: 'h2', emit: 'again' }] }],
        again: [{ id: 'g', actions: [{ id: 'g1', set: 'show', to: 'true' }] }] } },
      { inputs: { kn: { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 1 } } });
    ex.blocks = { k: block('k', { inputs: { x: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 1 } }, entry: [{ id: 's', call: 'player.setting', with: { kn: '1 - x' } }] }) };
    p = new Player(ex);
    ok(p.start().ok);
    loops(p.send('one', 'press:add'));
    eq(p.state.blocks.one.uses[0].keys, [], 'rolled back');
  },
  // Fix 32 retest 12: flips that another row of the list sends are in the list's following, counted from that
  // row's first event; a key that the scene itself took away before them is not counted there.
  "flips that a row sends, each its own change, end as the list gives: no loop (4.5)"() {
    const run = (n, off) => {
      const ex = experience({ values: { show: { type: 'boolean', initial: true } },
        uses: [{ id: 'l', use: 'c', into: 'r', key: 'item', items: "show ? ['a', 'K'] : ['a']", with: { me: 'item' } }],
        on: { 'press:go': [{ id: 'g', actions: [...(off ? [{ id: 'off', set: 'show', to: 'false' }] : []), { id: 'go', emit: 'l.go', as: 'trigger' }] }],
          'l.hi': [{ id: 'h', actions: [{ id: 'h1', set: 'show', to: '!show' }] }] } });
      ex.blocks = { c: { doc: { format: 'hsvg/2.0', kind: 'component', id: 'c', drawing: 'c.svg', machines: { m: { initial: 'a', states: { a: {} } } },
        inputs: { go: { kind: 'trigger' }, me: { kind: 'content', type: 'string', initial: '' } }, outputs: { hi: { kind: 'event' } },
        on: { go: [{ id: 'g', guard: "me === 'a'", actions: Array.from({ length: n }, (_, i) => ({ id: `h${i}`, emit: 'hi' })) }] } }, words: {}, drawings: {} } };
      const p = new Player(ex);
      ok(p.start().ok);
      const r = p.send('one', 'press:go');
      ok(r.ok, r.fault?.message);
      const e = p.state.blocks.one.uses[0];
      return e.keys;
    };
    // Each flip from row a is an event of its own: K leaves and comes back with each, and the last one stands.
    eq(run(6, false), ['a', 'K']);
    eq(run(5, false), ['a']);
    eq(run(5, true), ['a', 'K']);
  },
  // Fix 32 retest 11: a component's list that follows its new inputs starts a row whose entry writes a setting, which
  // refreshes every row's inputs at once; the input walk under way must not then write the old item or index back.
  "a row started by a component's new inputs does not leave other rows with old inputs (4.5)"() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 9 };
    const num = { type: 'number', initial: 0, minimum: 0, maximum: 9 };
    const block = (id, doc) => ({ doc: { format: 'hsvg/2.0', kind: 'component', id, drawing: `${id}.svg`, machines: { m: { initial: 'a', states: { a: {} } } }, ...doc }, words: {}, drawings: {} });
    const ex = experience({ values: { v: num, more: { type: 'boolean', initial: false } },
      uses: [{ id: 'l', use: 's', into: 'r', key: 'item', with: { val: 'index' }, items: "more ? (k === 5 ? ['s2', 's1'] : ['s1', 's2']) : ['s1']" },
        { id: 'a', use: 'a', into: 'r', with: { x: 'v' } }],
      on: { 'press:more': [{ id: 'm', actions: [{ id: 'w', set: 'more', to: 'true' }] }], 'press:go': [{ id: 'g', actions: [{ id: 'w', set: 'v', to: '1' }] }] } },
      { inputs: { k: knob } });
    ex.blocks = {
      s: block('s', { inputs: { val: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } } }),
      a: block('a', { inputs: { x: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } }, uses: [{ id: 'rr', use: 'r', into: 'r', key: 'item', items: "x > 0 ? ['r'] : []" }] }),
      r: block('r', { entry: [{ id: 'kk', call: 'player.setting', with: { k: '5' } }] }),
    };
    const p = new Player(ex);
    ok(p.start().ok);
    ok(p.send('one', 'press:more').ok);
    const r = p.send('one', 'press:go');
    ok(r.ok, r.fault?.message);
    const b = p.state.blocks;
    eq([b.one.uses[0].keys, b['one/l[s2]'].inputs.val, b['one/l[s1]'].inputs.val, !!b['one/a/rr[r]']], [['s2', 's1'], 0, 1, true]);
  },
  // Fix 32 retest 10: a component's own list follows its inputs in the same transaction, not one change later.
  "a component's list follows its new inputs at once (4.5)"() {
    const num = { type: 'number', initial: 0, minimum: 0, maximum: 9 };
    const block = (id, doc) => ({ doc: { format: 'hsvg/2.0', kind: 'component', id, drawing: `${id}.svg`, ...doc }, words: {}, drawings: {} });
    const ex = experience({ values: { v: num }, uses: [{ id: 'box', use: 'b', into: 'r', with: { n: 'v' } }],
      on: { 'press:up': [{ id: 'u', actions: [{ id: 's', set: 'v', to: 'v + 1' }] }] } });
    ex.blocks = {
      leaf: block('leaf', { machines: { q: { initial: 'x', states: { x: {} } } } }),
      b: block('b', { inputs: { n: { kind: 'content', type: 'number', initial: 0, minimum: 0, maximum: 9 } },
        uses: [{ id: 'rows', use: 'leaf', into: 'r', key: 'item', items: "n === 1 ? ['A'] : n === 2 ? ['A', 'B'] : []" }],
        machines: { q: { initial: 'x', states: { x: {} } } } }),
    };
    const p = new Player(ex);
    const keys = () => p.state.blocks['one/box'].uses.find(u => u.id === 'rows').keys;
    ok(p.start().ok);
    eq(keys(), []);
    ok(p.send('one', 'press:up').ok);
    eq([keys(), !!p.state.blocks['one/box/rows[A]']], [['A'], true]);
    ok(p.send('one', 'press:up').ok);
    eq([keys(), !!p.state.blocks['one/box/rows[B]']], [['A', 'B'], true]);
  },

  // Fix 32 retest 6: a list that changes while a row starts or leaves. Knobs set by player.setting change the list.
  'a row taken off its list while its own use starts, or restarted then, starts once and leaves cleanly (4.5)'() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 9 };
    const block = (id, doc) => ({ doc: { format: 'hsvg/2.0', kind: 'component', id, drawing: `${id}.svg`, ...doc }, words: {}, drawings: {} });
    const inner = block('d', { entry: [{ id: 'k', call: 'player.setting', with: { drop: '1' } }], machines: { q: { initial: 'x', states: { x: {} } } } });
    // The inner use's entry drops the row it belongs to.
    const ex = experience({ values: { show: { type: 'boolean', initial: false } },
      uses: [{ id: 'rows', use: 'c', into: 'r', items: "show && drop === 0 ? ['K'] : []", key: 'item' }],
      on: { 'press:add': [{ id: 'a', actions: [{ id: 'w', set: 'show', to: 'true' }] }] } }, { inputs: { drop: knob } });
    ex.blocks = { d: inner, c: block('c', { uses: [{ id: 'inner', use: 'd' }],
      values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 } }, entry: [{ id: 'born', set: 'n', to: '1' }],
      machines: { m: { initial: 'a', states: { a: {} } } } }) };
    const p = new Player(ex);
    ok(p.start().ok);
    ok(p.send('one', 'press:add').ok, 'no crash');
    eq(p.state.blocks.one.uses.find(u => u.id === 'rows').keys, []);
    eq(Object.keys(p.state.blocks).filter(a => a.startsWith('one/rows')), [], 'the row and its use are gone');
    // Restarted: the inner use drops K and adds N; N's entry brings K back as a new row. Each row's entry runs once.
    const ex2 = experience({ values: { show: { type: 'boolean', initial: false } },
      uses: [{ id: 'rows', use: 'c', into: 'r', items: "again === 1 ? ['N', 'K'] : drop === 1 ? ['N'] : show ? ['K'] : []", key: 'item', with: { who: 'item' } }],
      on: { 'press:add': [{ id: 'a', actions: [{ id: 'w', set: 'show', to: 'true' }] }] } }, { inputs: { drop: knob, again: knob } });
    ex2.blocks = { d: inner, c: block('c', { uses: [{ id: 'inner', use: 'd' }],
      inputs: { who: { kind: 'content', type: 'string', maxLength: 4, initial: '' } },
      values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
      entry: [{ id: 'count', set: 'n', to: 'n + 1' }, { id: 'nk', if: "who === 'N'", then: [{ id: 'k', call: 'player.setting', with: { again: '1' } }] }],
      machines: { m: { initial: 'a', states: { a: {} } } } }) };
    const q = new Player(ex2);
    ok(q.start().ok);
    ok(q.send('one', 'press:add').ok);
    eq(q.state.blocks.one.uses.find(u => u.id === 'rows').keys, ['N', 'K']);
    eq([q.read('one/rows[N]', 'n'), q.read('one/rows[K]', 'n')], [1, 1], 'each entry ran once');
    ok(q.state.blocks['one/rows[K]/inner'] && q.state.blocks['one/rows[N]/inner'], 'each row has its use');
  },
  "a row whose inner use's entry drops it starts whole, then leaves: both exit lists run, reading what its entry wrote (4.5)"() {
    // The inner use's entry drops the row as it starts: the row's start runs whole first (entries in the same change,
    // before anything is drawn), then it leaves.
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 9 };
    const block = (id, doc) => ({ doc: { format: 'hsvg/2.0', kind: 'component', id, drawing: `${id}.svg`, ...doc }, words: {}, drawings: {} });
    const ex = experience({ values: { show: { type: 'boolean', initial: false } },
      uses: [{ id: 'rows', use: 'c', into: 'r', items: "show && drop === 0 ? ['K'] : []", key: 'item' }],
      on: { 'press:add': [{ id: 'a', actions: [{ id: 'w', set: 'show', to: 'true' }] }] } }, { inputs: { drop: knob, seen: knob, inner: knob } });
    ex.blocks = {
      d: block('d', { entry: [{ id: 'k', call: 'player.setting', with: { drop: '1' } }], exit: [{ id: 'i', call: 'player.setting', with: { inner: '1' } }] }),
      c: block('c', { uses: [{ id: 'inner', use: 'd' }], values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
        entry: [{ id: 'born', set: 'n', to: '1' }], exit: [{ id: 'bye', call: 'player.setting', with: { seen: 'n + 5' } }] }) };
    const p = new Player(ex);
    ok(p.start().ok);
    ok(p.send('one', 'press:add').ok, 'no crash');
    eq(p.state.blocks.one.uses.find(u => u.id === 'rows').keys, []);
    eq([p.read('experience', 'inner'), p.read('experience', 'seen')], [1, 6], 'both exit lists ran; the row read n as its entry left it');
  },
  'a leaving row whose exit brings its key back is a new row; dropped again, it leaves once (4.5)'() {
    const knob = { kind: 'knob', type: 'number', initial: 0, minimum: 0, maximum: 9 };
    const row = (doc) => ({ doc: { format: 'hsvg/2.0', kind: 'component', id: 'c', drawing: 'c.svg',
      inputs: { poke: { kind: 'trigger' } }, values: { n: { type: 'number', initial: 0, minimum: 0, maximum: 9 } },
      ...doc }, words: {}, drawings: {} });
    const machines = (exit) => ({ m: { initial: 'a', states: { a: { exit, on: { poke: [{ id: 't', target: 'b' }] } }, b: {} } } });
    // Back: the exit list asks for K again.
    const ex = experience({ uses: [{ id: 'rows', use: 'c', into: 'r', items: "back === 1 ? ['K'] : drop === 1 ? [] : ['K']", key: 'item' }],
      on: { 'press:drop': [{ id: 'd', actions: [{ id: 'k', call: 'player.setting', with: { drop: '1' } }] }] } }, { inputs: { drop: knob, back: knob } });
    ex.blocks = { c: row({ exit: [{ id: 'back', call: 'player.setting', with: { back: '1' } }], machines: machines([]) }) };
    const p = new Player(ex);
    ok(p.start().ok);
    ok(p.send('one/rows[K]', 'poke').ok);
    eq(p.state.blocks['one/rows[K]'].machines.m, ['b']);
    ok(p.send('one', 'press:drop').ok, 'no crash');
    eq(p.state.blocks.one.uses.find(u => u.id === 'rows').keys, ['K']);
    ok(p.state.blocks['one/rows[K]'], 'the key has its row');
    eq(p.state.blocks['one/rows[K]'].machines.m, ['a'], 'a new row, at its start');
    // Again: machines leave last first. m3's exit brings K back, m2's drops it again; m1 still has to leave. It leaves
    // once, and is gone.
    const ex2 = experience({ uses: [{ id: 'rows', use: 'c', into: 'r', items: "drop === 1 && back === 1 && again === 0 ? ['K'] : drop === 1 ? [] : ['K']", key: 'item' }],
      on: { 'press:drop': [{ id: 'd', actions: [{ id: 'k', call: 'player.setting', with: { drop: '1' } }] }] } }, { inputs: { drop: knob, back: knob, again: knob } });
    const one = (exit) => ({ initial: 'a', states: { a: { exit } } });
    ex2.blocks = { c: row({ exit: [{ id: 'n', set: 'n', to: 'n + 1' }],
      machines: { m1: one([]), m2: one([{ id: 'again', call: 'player.setting', with: { again: '1' } }]), m3: one([{ id: 'back', call: 'player.setting', with: { back: '1' } }]) } }) };
    const q = new Player(ex2);
    ok(q.start().ok);
    ok(q.send('one', 'press:drop').ok, 'no crash');
    eq(q.state.blocks.one.uses.find(u => u.id === 'rows').keys, []);
    eq(q.state.blocks['one/rows[K]'], undefined, 'gone');
  },

  // ---------- 7. shell music (6.10) ----------
  "a scene's music wins over the shell's while it plays; a scene without music lets the shell's play (6.10)"() {
    const scene = (id, extra = {}) => ({ file: `${id}.json`, doc: { format: 'hsvg/2.0', kind: 'scene', id, drawing: `${id}.svg`, outputs: { next: { kind: 'event' } }, on: { go: [{ id: 'g', actions: [{ id: 'e', emit: 'next' }] }] }, ...extra }, drawings: {}, words: {} });
    const p = new Player({
      doc: { format: 'hsvg/2.0', kind: 'experience', id: 'x', language: 'en', needs: ['shell'], shell: 'frame.json', audio: { fadeMs: 300 },
        story: { start: 'a', scenes: { a: 'a.json', b: 'b.json', c: 'c.json' }, links: [{ id: 'a-b', from: 'a', on: 'next', to: 'b' }, { id: 'b-c', from: 'b', on: 'next', to: 'c' }] } },
      words: { en: {} }, data: {}, blocks: {},
      shell: { file: 'frame.json', doc: { format: 'hsvg/2.0', kind: 'shell', id: 'frame', needs: ['shell'], drawing: 'frame.svg', slots: { stage: { kind: 'stage', label: 'Stage' } }, music: { sound: 'shell-loop', gain: 0.5 } }, drawings: {}, words: {} },
      scenes: { a: scene('a'), b: scene('b', { music: { sound: 'harbour', fadeMs: 900, whilePaused: 'pause' } }), c: scene('c') },
    });
    ok(p.start().ok);
    eq(p.music(), { sound: 'shell-loop', fadeMs: 300, gain: 0.5 }, "the shell's music, with no owner");
    ok(p.send('a', 'go').ok); eq(p.scene, 'b');
    eq(p.music(), { sound: 'harbour', fadeMs: 900, gain: 1, owner: 'b' }, "the scene's music wins");
    ok(p.send('b', 'go').ok); eq(p.scene, 'c');
    eq(p.music().sound, 'shell-loop', "the shell's music again");
  },

  // ---------- 8. data cell bounds (W4-R; 2.8) ----------
  'data cells are checked against their column bounds, for CSV and JSON (2.8)'() {
    const columns = { id: { type: 'string', maxLength: 6 }, share: { type: 'number', minimum: 0, maximum: 1 }, colour: { type: 'string', maxLength: 5, enum: ['red', 'blue'] } };
    const files = (file, text) => ({
      'experience.json': { format: 'hsvg/2.0', kind: 'experience', id: 'd', language: 'en', resources: { t: { kind: 'data', file } },
        data: { t: { resource: 't', key: 'id', maxRows: 4, columns } }, story: { start: 'one', scenes: { one: 'scenes/one/scene.json' } } },
      [file]: text,
      'scenes/one/scene.json': { format: 'hsvg/2.0', kind: 'scene', id: 'one', drawing: 'one.svg' },
      'scenes/one/one.svg': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" data-hsvg-version="2.0" data-hsvg-kind="screen"><g id="w" data-hsvg-layer="content"/></svg>',
    });
    const dataErrors = (f, t) => loadExperience(mapSource(files(f, t)), schemas()).diags.filter(d => d.code === 'E-DATA').map(d => d.message);
    eq(dataErrors('t.csv', 'id,share,colour\napple,0.5,red\n'), [], 'a good CSV');
    eq(dataErrors('t.json', '[{"id":"apple","share":0.5,"colour":"red"}]'), [], 'a good JSON');
    const cases = [
      ['t.csv', 'id,share,colour\napple,1.5,red\n', /row 1, column share: 1.5 is above 1/],
      ['t.csv', 'id,share,colour\napple,-1,red\n', /below 0/],
      ['t.csv', 'id,share,colour\nwatermelon,0.5,red\n', /column id: longer than 6/],
      ['t.csv', 'id,share,colour\napple,0.5,green\n', /column colour: .*not one of the enum/],
      ['t.json', '[{"id":"apple","share":2,"colour":"red"}]', /above 1/],
      ['t.json', '[{"id":"apple","share":0.5,"colour":"pink"}]', /enum/],
      ['t.json', '[{"id":"apple","share":"0.5","colour":"red"}]', /expected number/],
      ['t.json', '[{"id":"apple","share":0.5}]', /missing colour/],
      ['t.json', '[{"id":"apple","share":0.5,"colour":"red","x":1}]', /not declared x/],
    ];
    for (const [f, t, re] of cases) { const m = dataErrors(f, t); ok(m.length === 1 && re.test(m[0]), `${t}: ${m.join('; ')}`); }
    eq(checkCells([{ n: 2 }], { n: { type: 'number', minimum: 0, maximum: 4, step: 2 } }), [{ n: 2 }]);
  },

  // ---------- 11. the host hears outputs (C1 gap 8; 10.6, 5.16) ----------
  async "the player's on(name, fn) hears openUrl, entered and an experience record a scene adds (10.6)"() {
    const r = loadExperience(await folderSource(path.join(repo, 'engine', 'v2', 'tests', 'host-fixture')), schemas());
    ok(r.experience, r.diags.map(d => d.message).join('; '));
    const p = new (granting(Player))(r.experience);
    const heard = [];
    for (const n of ['openUrl', 'entered', 'orders']) p.on(n, (e) => { ok(Object.isFrozen(e) && Object.isFrozen(e.detail)); heard.push([e.name, e.detail]); });
    const errors = []; p.onDeliveryError = (d) => errors.push(d.code);
    const stop = p.on('nothing', () => heard.push('never'));
    eq(errors, ['E-REF-UNKNOWN'], 'an unknown name is reported and hears nothing');
    ok(p.start().ok);
    eq(heard, [['entered', { slot: 'stage', scene: 'one', link: '' }]]);
    heard.length = 0;
    ok(p.activate('one', 'order').ok);
    const by = Object.fromEntries(heard);
    eq(Object.keys(by).sort(), ['openUrl', 'orders']);
    eq(by.orders.row, { item: 'bread' });
    eq(by.orders.filler, 'human');
    eq(by.openUrl, { field: 'clickUrl', with: { from: 'fixture' } });
    eq(p.state.records['experience#orders'], [{ item: 'bread' }], "the row is the experience's");
    stop();
  },
  async 'an experience record row from a scene is checked: its properties and maxRows (5.16)'() {
    const r = loadExperience(await folderSource(path.join(repo, 'engine', 'v2', 'tests', 'host-fixture')), schemas());
    const exp = structuredClone(r.experience);
    exp.scenes.one.doc.on.order[0].actions[0].with = { item: "'a very long item name'" };
    const p = new (granting(Player))(exp); ok(p.start().ok);
    const f = p.activate('one', 'order');
    eq(f.ok, false); eq(f.fault.code, 'E-RANGE');
    const q = new (granting(Player))(structuredClone(r.experience)); ok(q.start().ok);
    for (let i = 0; i < 8; i++) ok(q.activate('one', 'order').ok);
    const g = q.activate('one', 'order');
    eq(g.ok, false); eq(g.fault.code, 'E-RANGE', 'a row beyond maxRows faults');
  },
};
