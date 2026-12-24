#!/usr/bin/env node
/**
 * Public API surface snapshot for the v1.0.0 API freeze (#93).
 *
 * Reads the built declaration files and records every export of each public
 * entry point, plus the public CSS custom properties (MAESTRO_TOKENS).
 *
 *   node scripts/api-surface.mjs           writes docs/api-surface.json
 *   node scripts/api-surface.mjs --check   fails if docs/api-surface.json is out of date
 *
 * Run `pnpm build:lib` first so dist/ is current.
 */
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'docs', 'api-surface.json');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

function entryDeclarations() {
  const entries = [];
  for (const [subpath, target] of Object.entries(pkg.exports ?? {})) {
    if (typeof target === 'object' && target.types) entries.push([subpath, target.types]);
  }
  return entries.sort(([a], [b]) => a.localeCompare(b));
}

function exportsOf(declarationFile) {
  const program = ts.createProgram([declarationFile], {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(declarationFile);
  if (!source) throw new Error(`Cannot read ${declarationFile}`);
  const moduleSymbol = checker.getSymbolAtLocation(source);
  if (!moduleSymbol) return { values: [], types: [] };
  const values = [];
  const types = [];
  for (const symbol of checker.getExportsOfModule(moduleSymbol)) {
    const resolved = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const isValue = (resolved.flags & ts.SymbolFlags.Value) !== 0;
    (isValue ? values : types).push(symbol.getName());
  }
  return { values: values.sort(), types: types.sort() };
}

function publicTokens() {
  const file = path.join(ROOT, 'src', 'styles', 'tokens.generated.ts');
  const text = fs.readFileSync(file, 'utf8');
  const names = [...text.matchAll(/['"](--[a-z0-9-]+)['"]/g)].map((m) => m[1]);
  return [...new Set(names)].sort();
}

const surface = { package: pkg.name, entries: {}, tokens: publicTokens() };
for (const [subpath, types] of entryDeclarations()) {
  const file = path.join(ROOT, types);
  if (!fs.existsSync(file)) {
    console.error(`FAIL: missing ${types}. Run pnpm build:lib first.`);
    process.exit(1);
  }
  surface.entries[subpath] = exportsOf(file);
}

const next = JSON.stringify(surface, null, 2) + '\n';
const count = Object.values(surface.entries).reduce((n, e) => n + e.values.length + e.types.length, 0);

if (process.argv.includes('--check')) {
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  // Compare parsed content so Prettier formatting of the snapshot does not matter.
  const same = current !== '' && JSON.stringify(JSON.parse(current)) === JSON.stringify(JSON.parse(next));
  if (!same) {
    console.error(
      'FAIL: docs/api-surface.json is out of date. Run `node scripts/api-surface.mjs` and review the API change.',
    );
    process.exit(1);
  }
  console.log(
    `PASS: public API surface matches docs/api-surface.json (${count} exports, ${surface.tokens.length} tokens)`,
  );
} else {
  fs.writeFileSync(OUT, next);
  console.log(`Wrote docs/api-surface.json (${count} exports, ${surface.tokens.length} tokens)`);
}
