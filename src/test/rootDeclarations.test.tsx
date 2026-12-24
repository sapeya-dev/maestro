import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const DIST_INDEX = path.join(ROOT, 'dist', 'index.d.ts');

/** Exports visible to a consumer that resolves the built root declaration file. */
function rootExports(): string[] {
  const program = ts.createProgram([DIST_INDEX], {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(DIST_INDEX);
  const symbol = source && checker.getSymbolAtLocation(source);
  return symbol ? checker.getExportsOfModule(symbol).map((s) => s.getName()) : [];
}

describe('root declaration re-exports (#93 Araxos validation)', () => {
  it('points folder re-exports at their index files so sibling entry bundles cannot shadow them', () => {
    const source = readFileSync(path.join(ROOT, 'src', 'index.ts'), 'utf8');
    for (const folder of ['i18n', 'intl', 'validation', 'provider']) {
      expect(source).toContain(`export * from './${folder}/index';`);
      expect(source).not.toContain(`export * from './${folder}';`);
    }
  });

  it.runIf(existsSync(DIST_INDEX))('exposes provider, i18n, intl and validation exports from the root entry', () => {
    const names = rootExports();
    for (const name of ['MaestroProvider', 'useMaestro', 'LocaleProvider', 'useLocale', 'formatCurrency', 'useField']) {
      expect(names).toContain(name);
    }
  });
});
