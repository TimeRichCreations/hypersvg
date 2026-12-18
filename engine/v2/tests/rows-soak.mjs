// The long run of the made lists (rows-make.mjs) over whole seed ranges, for 4.5's rows: run it before calling any change
// to lists or rows done, not only the fast suite. Not a *.test.mjs file, so the fast suite does not run it.
// Each seed is judged as rows-accept.mjs says: the checker refuses it, play faults clearly (and the press rolls back),
// or play goes through and leaves every list, row and input as their formulas give; never silently wrong, never a throw.
// It plays, in parallel:
//   keyed lists   'base' and 'nested' seeds 0-7999, 'content' seeds 0-19999: a start under each knob value, then 8 walks
//                 of 8 moves.
//   following     seeds 0-19999: start and one press of the cycle control.
//   busy lists    seeds 0-3999: the press, a write and a read of each row; every step must go through.
//   gone          seeds 0-9999 (rows-make-more.mjs): a row's event whose holder is gone.
//   follow2       seeds 0-39999, and follow2more seeds 0-9999 (with separate changes and exit writes).
//   sib           seeds 0-69999 (rows-make-more.mjs): a list read by the rest of its holder.
// Usage: node engine/v2/tests/rows-soak.mjs [--jobs N] [--only keyed|follow|busy|gone|sib] [--scale F]
//   --scale shrinks every range (0.1 plays a tenth of each). Exits 1 if any seed shows a problem, and prints them.
// rows-regress.test.mjs keeps every seed that has ever shown a problem as a fast test; add new ones there.
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const RANGES = { 'keyed base': 8000, 'keyed nested': 8000, 'keyed content': 20000, follow: 20000, busy: 4000, gone: 10000, follow2: 40000, follow2more: 10000, sib: 70000 };

if (!isMainThread) {
  await import('../src/capabilities/all.mjs');
  const M = await import('./rows-make.mjs');
  const X = await import('./rows-make-more.mjs');
  const A = await import('./rows-accept.mjs');
  const { kind, from, to } = workerData; const out = { kind, played: 0, skipped: 0, problems: [] };
  for (let s = from; s < to; s++) {
    let problem = null;
    try {
      let c;
      if (kind.startsWith('keyed')) c = M.keyed(s, kind.slice(6));
      else if (kind === 'follow') c = M.followList(s);
      else if (kind === 'gone') c = X.gone(s);
      else if (kind.startsWith('follow2')) c = X.follow2(s, kind === 'follow2more');
      else if (kind === 'sib') c = X.sib(s);
      else c = M.busyList(s);
      if (!c) { out.skipped++; continue; }
      if (kind === 'busy') problem = A.busyProblem(c);
      else problem = A.judgeAll(c, kind.startsWith('keyed') ? A.keyedPlays(c, 8, 8) : A.cycle(c)).problem;
    } catch (e) { problem = `threw ${e.message}`; }
    out.played++; if (problem) out.problems.push([s, problem]);
  }
  parentPort.postMessage(out);
} else {
  const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
  const jobs = Math.max(1, +arg('--jobs', os.availableParallelism?.() ?? os.cpus().length));
  const only = arg('--only', ''); const scale = +arg('--scale', 1);
  const chunks = [];
  for (const [kind, n] of Object.entries(RANGES)) {
    if (only && !kind.startsWith(only)) continue;
    const end = Math.max(1, Math.round(n * scale)); const size = kind === 'busy' ? 500 : 250;
    for (let f = 0; f < end; f += size) chunks.push({ kind, from: f, to: Math.min(end, f + size) });
  }
  const t0 = Date.now(); const tally = {};
  const file = fileURLToPath(import.meta.url);
  const runOne = (w) => new Promise((ok, bad) => { const wk = new Worker(file, { workerData: w }); wk.once('message', ok); wk.once('error', bad); });
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, chunks.length) }, async () => {
    while (next < chunks.length) {
      const r = await runOne(chunks[next++]);
      const t = tally[r.kind] ??= { played: 0, skipped: 0, problems: [] };
      t.played += r.played; t.skipped += r.skipped; t.problems.push(...r.problems);
    }
  }));
  let bad = 0;
  for (const [kind, t] of Object.entries(tally)) {
    t.problems.sort((a, b) => a[0] - b[0]); bad += t.problems.length;
    console.log(`${kind.padEnd(14)} played ${t.played}${t.skipped ? ` (${t.skipped} seeds make no files)` : ''}, problems ${t.problems.length}`);
    for (const [s, p] of t.problems.slice(0, 20)) console.log(`  seed ${s}: ${p}`);
    if (t.problems.length > 20) console.log(`  ... and ${t.problems.length - 20} more: ${JSON.stringify(t.problems.map(x => x[0]))}`);
  }
  // The total is printed, so a count of the run is read, not added up by hand.
  const played = Object.values(tally).reduce((n, t) => n + t.played, 0), skipped = Object.values(tally).reduce((n, t) => n + t.skipped, 0);
  console.log(`${bad ? 'PROBLEMS' : 'clean'}: ${bad} seeds with a problem, ${played} played, ${skipped} seeds make no files, ${Math.round((Date.now() - t0) / 1000)} s, ${jobs} jobs`);
  process.exit(bad ? 1 : 0);
}
