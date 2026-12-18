import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { MAESTRO_TOKENS, tokenVar } from './tokens.generated';

describe('generated tokens single source of truth (#70)', () => {
  it('exposes typed token names and var() helper', () => {
    expect(MAESTRO_TOKENS.length).toBeGreaterThan(150);
    expect(tokenVar('--bg-page')).toBe('var(--bg-page)');
    expect(tokenVar('--dur-fast')).toBe('var(--dur-fast)');
  });

  it('generated TS and DTCG JSON files match palette.css and tokens.css', () => {
    const out = execFileSync(process.execPath, ['scripts/generate-tokens.mjs', '--check'], {
      encoding: 'utf8',
    });
    expect(out).toContain('PASS:');
  });
});
