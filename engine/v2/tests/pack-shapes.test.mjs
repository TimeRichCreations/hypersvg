// The shared shapes hint of the packer (pack --shapes, tools/pack.mjs sharedShapes): shapes of one drawing that are the
// same after normalising, and the bytes each group would save as one shape in <defs> and a <use> per copy. A hint
// only: the author decides, and the packer never changes a drawing. No browser.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { sharedShapes } from '../tools/pack.mjs';
import { COMMAND_HELP } from '../../../bin/hypersvg.mjs';
import { repo, eq, ok } from './helpers.mjs';

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">${body}</svg>`;
const WHEEL = 'M10 0 A10 10 0 1 1 -10 0 A10 10 0 1 1 10 0 Z M4 0 A4 4 0 1 0 -4 0 A4 4 0 1 0 4 0 Z';
// The same wheel, its path data spelled another way.
const WHEEL_TOO = 'M 10,0 A 10.0 10 0 1 1 -10.00 0 A10 10 0 1 1 10 0 Z  M4,0 A4 4 0 1 0 -4 0 A 4 4 0 1 0 4 0 Z';
const pack = path.join(repo, 'engine', 'v2', 'tools', 'pack.mjs');

export const tests = {
  'identical shapes are found after normalising; their own id, transform and marks may differ'() {
    const g = sharedShapes(svg(`<path id="front" transform="translate(50 80)" d="${WHEEL}" fill="#212121"/>`
      + `<path id="rear" data-hsvg-kind="part" transform="translate(150 80)" d="${WHEEL_TOO}" fill="#212121" />`
      + `<path transform="translate(100 80)" fill="#212121" d="${WHEEL}"/>`));
    eq(g.length, 1, JSON.stringify(g));
    eq([g[0].tag, g[0].count, g[0].names], ['path', 3, ['#front', '#rear', 'line 1']]);
    ok(g[0].saves > 100, `bytes saved: ${g[0].saves}`);
  },
  'a different paint, a single shape or a shape that is not drawn is no group'() {
    eq(sharedShapes(svg(`<path d="${WHEEL}" fill="#212121"/><path d="${WHEEL}" fill="#424242"/>`)), [], 'another fill is another shape');
    eq(sharedShapes(svg(`<path d="${WHEEL}" fill="#212121"/>`)), [], 'one copy');
    eq(sharedShapes(svg(`<defs><path id="w" d="${WHEEL}"/></defs><clipPath id="c"><path d="${WHEEL}"/></clipPath><path d="${WHEEL}"/>`)), [], 'defs and clip paths are not drawn copies');
    eq(sharedShapes(svg('<circle r="2"/><circle r="2"/>')), [], 'a group that saves almost nothing is left out');
    eq(sharedShapes(svg('<circle r="2"/><circle r="2"/>'), { minSaves: -1000 }).length, 1, 'unless asked');
  },
  'shapes that differ only in their colour role are not one shape; the role is named'() {
    // Two wheels drawn the same, one in the accent role, one in ink: a <use> copy could not keep both roles.
    const two = sharedShapes(svg(`<path id="a" d="${WHEEL}" fill="#212121" data-hsvg-color="accent"/><path id="b" d="${WHEEL}" fill="#212121" data-hsvg-color="ink"/>`));
    eq(two, [], 'one copy of each role');
    // A role a group gives its children counts too.
    eq(sharedShapes(svg(`<g data-hsvg-color="accent"><path d="${WHEEL}"/></g><g data-hsvg-color="ink"><path d="${WHEEL}"/></g>`)), []);
    // Copies with the same role are still one shape, and the group says which role the shared shape keeps.
    const same = sharedShapes(svg(`<path id="a" d="${WHEEL}" fill="#212121" data-hsvg-color="accent"/><path id="b" d="${WHEEL}" fill="#212121" data-hsvg-color="accent"/><path id="c" d="${WHEEL}" fill="#212121" data-hsvg-color="ink"/><path id="d" d="${WHEEL}" fill="#212121" data-hsvg-color="ink"/>`));
    eq(same.map(g => [g.role, g.names]), [['accent', ['#a', '#b']], ['ink', ['#c', '#d']]]);
  },
  'the help names --shapes and --types; --types without --asset is a usage error'() {
    for (const f of ['--shapes', '--types']) ok(COMMAND_HELP.pack.includes(f), `hypersvg pack --help lists ${f}`);
    const usage = spawnSync(process.execPath, [pack], { encoding: 'utf8' });
    eq(usage.status, 2);
    for (const f of ['--shapes', '--types']) ok(usage.stdout.includes(f), `the packer's usage lists ${f}: ${usage.stdout}`);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hsvg-types-'));
    try {
      const r = spawnSync(process.execPath, [pack, path.join(repo, 'docs', 'guide', 'examples', 'lamp'), tmp, '--types'], { encoding: 'utf8' });
      eq(r.status, 2, r.stdout + r.stderr);
      ok(r.stdout.includes('--types needs --asset'), r.stdout);
      eq(fs.readdirSync(tmp), [], 'nothing is packed');
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  },
  'pack --shapes prints the hint, exits 0 and writes the same file as without it'() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hsvg-shapes-'));
    try {
      const folder = path.join(tmp, 'roadster');
      fs.cpSync(path.join(repo, 'engine', 'v2', 'tests', 'contract-types', 'roadster'), folder, { recursive: true });
      const drawing = path.join(folder, 'scenes', 'road', 'road.svg');
      const wheels = `<path d="${WHEEL}" transform="translate(65 78)" fill="#212121"/>\n    <path d="${WHEEL}" transform="translate(135 78)" fill="#212121"/>\n  </g>`;
      fs.writeFileSync(drawing, fs.readFileSync(drawing, 'utf8').replace('</g>', wheels));
      const plain = spawnSync(process.execPath, [pack, '--asset', folder, path.join(tmp, 'a')], { encoding: 'utf8' });
      eq(plain.status, 0, plain.stdout + plain.stderr);
      ok(!plain.stdout.includes('shared shapes'), 'no hint without the flag');
      const hinted = spawnSync(process.execPath, [pack, '--asset', folder, path.join(tmp, 'b'), '--shapes'], { encoding: 'utf8' });
      eq(hinted.status, 0, hinted.stdout + hinted.stderr);
      ok(/shared shapes \(a hint; nothing was changed\): 1 group of identical shapes, about \d+ bytes in all/.test(hinted.stdout), hinted.stdout);
      ok(/scenes\/road\/road\.svg: 2 identical <path> \(line \d+, line \d+\) would save about \d+ bytes/.test(hinted.stdout), hinted.stdout);
      ok(hinted.stdout.includes('the choice is yours'), 'the author decides');
      eq(fs.readFileSync(path.join(tmp, 'b', 'roadster.svg'), 'utf8'), fs.readFileSync(path.join(tmp, 'a', 'roadster.svg'), 'utf8'), 'the drawing is not changed');
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  },
};
