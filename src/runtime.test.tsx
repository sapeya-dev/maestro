import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');
const pkg = JSON.parse(read('package.json')) as {
  packageManager?: string;
  engines: { node: string };
  devEngines: { runtime: { name: string; version: string; onFail: string } };
};

describe('runtime pin (#15)', () => {
  it('pins Node 24.15.0 for pnpm and for nvm, fnm and volta, and pins pnpm itself', () => {
    expect(pkg.devEngines.runtime).toEqual({ name: 'node', version: '24.15.0', onFail: 'download' });
    expect(pkg.engines.node).toBe('^22.22.2 || >=24.15.0');
    expect(pkg.packageManager).toBe('pnpm@11.22.0');
    expect(read('.nvmrc').trim()).toBe('24.15.0');
    expect(read('.node-version').trim()).toBe('24.15.0');
  });
});
