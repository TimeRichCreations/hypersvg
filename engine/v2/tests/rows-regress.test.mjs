// Every made list that has ever shown a problem with rows (4.5), kept for good: the seeds in rows-seeds.json, played
// by the makers in rows-make.mjs and rows-make-more.mjs, and the named shapes there. Each must come to what
// rows-accept.mjs says: refused by the checker, or every step faults with a code or leaves play settled. Never a
// throw, never a list, a row or an input left behind. rows-soak.mjs plays whole seed ranges the same way.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { eq, ok } from './helpers.mjs';
import { keyed, followList, busyList, SHAPES, load } from './rows-make.mjs';
import { Player } from '../src/story.mjs';
import { gone, follow2, sib } from './rows-make-more.mjs';
import { judge, judgeAll, keyedPlays, busyProblem, cycle } from './rows-accept.mjs';

const seeds = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'rows-seeds.json'), 'utf8'));
const report = (bad, n, what) => ok(!bad.length, `${bad.length} of ${n} ${what}:\n  ${bad.slice(0, 8).join('\n  ')}`);
const press = (b, c) => (p) => p.activate(b, c);

// Runs a family of seeds: { bad, refused, n }.
function family(list, make, plays) {
  const bad = []; let refused = 0;
  for (const s of list) {
    const c = make(s); const j = judgeAll(c, plays(c));
    if (j.refused) refused++;
    if (j.problem) bad.push(`${s}: ${j.problem}`);
  }
  return { bad, refused, n: list.length };
}

// What each named shape comes to: the checker's error codes (null when it plays), and the result of each step.
const SHAPE_ENDS = {
  'following knob-react': [['E-WRITE-INPUT'], ['ok', 'E-EVENT-LOOP']],
  'following knob-direct': [['E-WRITE-INPUT'], ['ok', 'E-EVENT-LOOP']],
  'following input-react': [['E-WRITE-INPUT'], ['ok', 'E-EVENT-LOOP']],
  'following relay-row': [null, ['ok', 'E-EVENT-LOOP']],
  'following relay-one': [null, ['ok', 'E-EVENT-LOOP']],
  'following parent-row': [null, ['E-EVENT-LOOP']],
  'following parent-one': [null, ['E-EVENT-LOOP']],
  'setting knob': [['E-WRITE-INPUT'], ['ok', 'E-EVENT-LOOP']],
  'setting event': [null, ['ok', 'E-EVENT-LOOP']],
  'setting start': [['E-WRITE-INPUT'], ['E-HUMAN-ONLY']],
  'flips row6': [['E-REF-UNKNOWN'], ['ok', 'ok']],
  'flips row4': [['E-REF-UNKNOWN'], ['ok', 'ok']],
  'flips row6-read': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'flips scene6': [['E-REF-UNKNOWN'], ['ok', 'ok']],
  'flips mixed5': [['E-REF-UNKNOWN'], ['ok', 'ok']],
  'flips mixed5-read': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'button row': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'button four': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'button scene': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'button later': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok', 'ok', 'ok', 'ok']],
  'button mixed': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'gone knob': [['E-WRITE-INPUT'], ['ok', 'ok', 'ok']],
  'gone ctl': [null, ['ok', 'ok', 'ok']],
  'gone go': [['E-WRITE-INPUT'], ['ok', 'ok', 'ok']],
  'gone start': [['E-WRITE-INPUT'], ['E-HUMAN-ONLY']],
  'exit-write exit': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'exit-write ctl': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'moved knob': [['E-WRITE-INPUT'], ['ok', 'E-EVENT-LOOP']],
  'moved ctl': [['E-WRITE-INPUT'], ['ok', 'E-EVENT-LOOP']],
  'moved event': [null, ['ok', 'E-EVENT-LOOP']],
  'moved-apart apart': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'moved-apart one': [['E-REF-UNKNOWN'], ['ok', 'ok', 'ok']],
  'setting-midway knob': [['E-WRITE-INPUT'], ['ok', 'E-EVENT-LOOP']],
  'setting-midway value': [['E-WRITE-INPUT'], ['ok', 'E-EVENT-LOOP']],
  'holder new': [['E-WRITE-INPUT'], ['ok', 'ok']],
  'holder gone': [['E-WRITE-INPUT'], ['ok', 'ok']],
  'reset call': [['E-ID-DUPLICATE'], ['ok', 'ok', 'ok']],
  'reset write': [['E-ID-DUPLICATE'], ['ok', 'ok', 'ok']],
  'siblings plain': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'siblings entry': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'siblings one': [['E-CYCLE'], ['ok', 'ok']],
  'unread self': [['E-CYCLE'], ['ok']],
  'unread later': [['E-CYCLE'], ['ok']],
  'unread with': [null, ['ok']],
  'own-rows start': [null, ['ok', 'ok']],
  'own-rows comp': [null, ['ok', 'ok']],
  'own-rows press': [null, ['ok', 'ok']],
  'other-fault div': [['E-WRITE-INPUT'], ['ok', 'E-FORMULA']],
  'other-fault items': [['E-WRITE-INPUT'], ['ok', 'ok']],
  'other-fault stays': [['E-WRITE-INPUT'], ['ok', 'E-FORMULA']],
  'other-fault safe': [['E-WRITE-INPUT'], ['ok', 'ok']],
  'leaving-output own': [['E-WRITE-INPUT'], ['ok', 'ok']],
  'leaving-output other': [['E-WRITE-INPUT'], ['ok', 'ok']],
  'leaving-output machine': [['E-WRITE-INPUT'], ['ok', 'ok']],
  'leaving-output back': [['E-WRITE-INPUT'], ['ok', 'ok']],
  'early-read div': [['E-CYCLE'], ['ok', 'ok']],
  'early-read fresh': [['E-CYCLE'], ['ok', 'ok']],
  'early-read later': [['E-CYCLE'], ['ok', 'ok']],
  'start-reads use': [null, ['ok']],
  'start-reads list': [['E-CYCLE'], ['ok']],
  'start-reads row': [['E-REF-UNKNOWN'], ['ok']],
  'start-reads missing': [['E-REF-UNKNOWN'], ['E-FORMULA']],
  'start-reads own': [['E-REF-UNKNOWN'], ['ok']],
  'start-reads lists': [['E-CYCLE'], ['ok']],
  'ring comp': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'ring 2': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'ring 18': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'ring 40': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'third-return scene': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'third-return comp': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'third-return row': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'later-with later': [null, ['ok', 'ok']],
  'later-with chain': [null, ['ok', 'ok']],
  'later-with noinit': [null, ['ok', 'ok']],
  'later-with entry': [null, ['ok', 'ok']],
  'later-with rownoinit': [null, ['ok', 'ok']],
  'later-with computed': [['E-CYCLE'], ['ok']],
  'later-with self': [['E-REF-UNKNOWN', 'E-CYCLE'], ['E-KEY-REQUIRED']],
  'later-with toggle': [['E-CYCLE'], ['ok', 'E-EVENT-LOOP']],
  'later-with climb': [['E-CYCLE'], ['ok', 'E-RANGE']],
  'pass-through dup-before': [null, ['ok', 'ok']],
  'pass-through dup-after': [null, ['ok', 'ok']],
  'pass-through dup-stays': [null, ['ok', 'E-ID-DUPLICATE']],
  'pass-through shape-before': [null, ['ok', 'ok']],
  'pass-through shape-after': [null, ['ok', 'ok']],
  'pass-through type-before': [['E-TYPE'], ['ok', 'ok']],
  'pass-through type-after': [['E-TYPE'], ['ok', 'ok']],
};

export const tests = {
  'a loop fault names what went round: the events, the lists with the keys they gained or lost, and the inputs (4.5, 9.8)'() {
    const loop = (name) => {
      const sh = SHAPES[name](); const p = new Player(load(sh.files));
      for (const r of [p.start(), ...(sh.presses || [sh.press]).map(([b, c]) => p.activate(b, c))].flat()) if (r?.ok === false) return r.fault;
      return null;
    };
    const a = loop('following relay-row');
    eq([a.code, a.address], ['E-EVENT-LOOP', 'experience']);
    for (const bit of ['the loop ran through', 'one/m[x] poke', 'lists that changed: one l -K; one l +K']) ok(a.message.includes(bit), `${bit} in ${a.message}`);
    const b = loop('moved ctl');
    ok(b.message.includes('inputs that changed: one/row[K].x'), b.message);
    for (const name of ['ring 2', 'moved knob']) { const c = loop(name); eq(c.address, 'experience'); ok(/ l\d* [+-]k|in \+r/.test(c.message), c.message); }
  },
  'keyed lists: refused when they read rows, otherwise every step faults with a code or leaves play settled (4.5)'() {
    const bad = []; let n = 0, refused = 0;
    for (const [fam, list] of Object.entries(seeds.keyed)) for (const [s, walks] of Object.entries(list)) {
      n++; const c = keyed(+s, fam); const j = judgeAll(c, keyedPlays(c, walks, 8));
      if (j.refused) refused++;
      if (j.problem) bad.push(`${fam} ${s}: ${j.problem}`);
    }
    report(bad, n, 'keyed lists show a problem');
    ok(refused > 0 && refused < n, `the kept seeds include lists refused and lists that play (${refused} of ${n} refused)`);
  },
  'following lists: every press faults with a code or leaves play settled (4.5)'() {
    const f = family(seeds.following, followList, cycle);
    report(f.bad, f.n, 'following lists show a problem');
  },
  'lists flipped by separate changes, or by rows whose exit writes: every press faults or leaves play settled (4.5)'() {
    const f = family(seeds.follow2more, (s) => follow2(s, true), cycle);
    report(f.bad, f.n, 'lists show a problem');
  },
  'a row whose event finds the block holding its list gone never throws and leaves play settled (4.5)'() {
    const f = family(seeds.gone, gone, cycle);
    report(f.bad, f.n, 'lists with a gone holder show a problem');
  },
  'lists read by the rest of their holder: every press faults or leaves play settled, nothing read is stale (4.5)'() {
    const f = family(seeds.sib, sib, cycle);
    report(f.bad, f.n, 'lists read by their holder show a problem');
  },
  'busy lists end as their last item list gives, each row started once for each time its key came in (4.5)'() {
    const bad = [];
    for (const s of seeds.busy) {
      const p = busyProblem(busyList(s));
      if (p) bad.push(`${s}: ${p}`);
    }
    report(bad, seeds.busy.length, 'busy lists show a problem');
  },
  'named shapes come to their recorded ends: refused, or each step as listed (4.5)'() {
    eq(Object.keys(SHAPES).sort(), Object.keys(SHAPE_ENDS).sort(), 'every shape has its end');
    for (const [name, want] of Object.entries(SHAPE_ENDS)) {
      const s = SHAPES[name]();
      const j = judge(s, (s.presses || (s.press ? [s.press] : [])).map(([b, c]) => press(b, c)));
      eq(j.problem, null, name);
      eq([j.refused, j.results], want, name);
    }
  },
};
