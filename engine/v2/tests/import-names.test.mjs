// Every import of an engine module, from anywhere in the repository (engine, examples, skill, add-ons, kit,
// tools), names something that module exports. A module that moves a name must move its importers with it; a page or
// an example that imports a name that is gone fails only in a browser, so this fast check reads the files instead.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { eq } from './helpers.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const engine = path.join(root, 'engine', 'v2');
const SKIP = new Set(['node_modules', '.git', 'sources', 'private']);
const BUNDLES = /[\\/]engine[\\/]v2[\\/]web[\\/]hypersvg-asset(-lean)?\.js$/;

function* files(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name) || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* files(p);
    else if (/\.(mjs|js|html)$/.test(e.name) && !BUNDLES.test(p)) yield p;
  }
}

const exportsOf = new Map();
function exported(file, seen = new Set()) {
  if (exportsOf.has(file)) return exportsOf.get(file);
  if (seen.has(file) || !fs.existsSync(file)) return null;
  seen.add(file);
  const src = fs.readFileSync(file, 'utf8');
  const out = new Set();
  for (const m of src.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm)) out.add(m[1]);
  for (const m of src.matchAll(/^export\s+(?:const|let|var)\s+\{([^}]*)\}/gm)) for (const p of m[1].split(',')) { const n = p.split(':').pop().trim(); if (n) out.add(n); }
  for (const m of src.matchAll(/^export\s*\{([^}]*)\}/gm)) for (const p of m[1].split(',')) { const n = p.trim().split(/\s+as\s+/).pop().trim(); if (n) out.add(n); }
  for (const m of src.matchAll(/^export\s+\*\s+from\s+['"]([^'"]+)['"]/gm)) {
    const sub = exported(path.resolve(path.dirname(file), m[1]), seen);
    if (sub) for (const n of sub) if (n !== 'default') out.add(n);
  }
  if (/^export\s+default\b/m.test(src)) out.add('default');
  exportsOf.set(file, out);
  return out;
}

// The forms read, at the start of a line or after a ; (two imports on one line): import { a } from, import x, { a } from, import x from (a default), import * as x from and
// import 'x' (the file must be there), export { a } from and export * from, at any indent (an html page's script), and
// const { a } = await import('x') (the names, where the file is there: a page may load an add-on only if it is).
const STATIC = /(?:^|;)[ \t]*(import|export)\s*(?:([A-Za-z_$][\w$]*)\s*(?:,\s*)?)?(?:\{([^}]*)\}|\*(?:\s+as\s+[A-Za-z_$][\w$]*)?)?\s*(from)?\s*['"]([^'"]+)['"]/gm;
const DYNAMIC = /(?:const|let|var)\s*\{([^{}=;]*)\}\s*=\s*await\s+import\(\s*['"]([^'"]+)['"]\s*\)/g;

// Must the file an import names be there? Yes at the start of a line, and after a ; on a line that is itself import
// statements; after a ; elsewhere the import may sit in a string run elsewhere, and so may a line inside a template
// string (after an odd number of backticks): its names are read where the file is there.
const required = (src, m) => {
  if (!m[0].startsWith(';')) return true;
  const line = src.slice(src.lastIndexOf('\n', m.index) + 1, m.index);
  return (src.slice(0, m.index).match(/`/g) || []).length % 2 === 0 && /^(?:[ \t]*import\b[^;'"`]*['"][^'"]+['"][ \t]*;)+$/.test(line + ';');
};

export const tests = {
  'an import after a ; on an import line must be there; one in a string need not be'() {
    const must = (src) => [...src.matchAll(STATIC)].map(m => required(src, m));
    eq(must(`import { a } from './a.mjs';import { b } from './b.mjs';`), [true, true]);
    eq(must(`import a from './a.mjs'; import * as b from './b.mjs';`), [true, true]);
    eq(must(`const s = "x";import { b } from './b.mjs';`), [false]);
    eq(must('const code = `\n  import fs from \'node:fs\';import { c } from \'./c.mjs\';\n`;'), [true, false]);
  },
  'two imports on one line are both read'() {
    eq([...'import { a } from \'./x.mjs\'; import { b } from \'./y.mjs\';'.matchAll(STATIC)].map(m => [m[3].trim(), m[5]]), [['a', './x.mjs'], ['b', './y.mjs']]);
  },
  'every import of an engine module names one of its exports'() {
    const wrong = [];
    const target = (f, spec) => {
      if (!spec.startsWith('.') && !spec.startsWith('/')) return null;
      // a test's page written as a string is served beside the web players, so its relative imports resolve there
      let t = spec.startsWith('/') ? path.join(root, spec) : path.resolve(path.dirname(f), spec);
      if (!fs.existsSync(t) && spec.startsWith('./')) t = path.join(engine, 'web', spec);
      return t.startsWith(engine + path.sep) && /\.m?js$/.test(t) ? t : null;
    };
    const check = (f, spec, names, def, must) => {
      const t = target(f, spec); if (!t) return;
      const have = exported(t);
      if (!have) { if (must) wrong.push(`${path.relative(root, f)}: ${spec} is not there`); return; }
      if (def && !have.has('default')) wrong.push(`${path.relative(root, f)}: ${spec} has no default export`);
      for (const p of (names || '').split(',')) {
        const n = p.trim().split(/\s+as\s+|\s*:\s*/)[0].trim();
        if (n && n !== 'default' && !have.has(n)) wrong.push(`${path.relative(root, f)}: ${spec} has no export ${n}`);
      }
    };
    for (const f of files(root)) {
      const src = fs.readFileSync(f, 'utf8');
      for (const m of src.matchAll(STATIC)) {
        const [, kw, def, names, from, spec] = m;
        if (kw === 'export' && !from) continue; // export { a } with no from: a module's own names
        if (kw === 'import' && !from && (def || names !== undefined)) continue; // not an import line (no from)
        check(f, spec, names, kw === 'import' && def, required(src, m));
      }
      for (const m of src.matchAll(DYNAMIC)) check(f, m[2], m[1], false, false);
    }
    eq(wrong, []);
  },
};
