import { normalizeCss } from '../test/normalizeCss';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const paletteCss = normalizeCss(fs.readFileSync(path.resolve(process.cwd(), 'src/styles/palette.css'), 'utf8'));

describe('theming, high-contrast and forced-colors (#71)', () => {
  it('defines prefers-contrast: more step adjustments', () => {
    expect(paletteCss).toMatch(/@media\s*\(prefers-contrast:\s*more\)/);
    expect(paletteCss).toContain('--text-primary: var(--base-12)');
    expect(paletteCss).toContain('--border-strong: var(--base-11)');
  });

  it('defines forced-colors: active system-color mappings and focus outline', () => {
    expect(paletteCss).toMatch(/@media\s*\(forced-colors:\s*active\)/);
    expect(paletteCss).toContain('--bg-page: Canvas');
    expect(paletteCss).toContain('--focus-ring: Highlight');
    expect(paletteCss).toContain('outline: 2px solid Highlight');
  });

  it('lightens raised surfaces in dark mode via --bg-raised', () => {
    expect(paletteCss).toContain('--bg-raised: light-dark(var(--base-0), var(--base-3));');
  });
});
