import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const PALETTE_PATH = path.resolve(process.cwd(), 'src/styles/palette.css');

type Mode = 'light' | 'dark';

function parseTokens(css: string): Map<string, string> {
  const map = new Map<string, string>();
  // Only parse the main :root, [data-theme] block before @media overrides
  const mainBlock = css.split('@media')[0] ?? css;
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/g;
  for (const match of mainBlock.matchAll(re)) {
    map.set(match[1], match[2].trim());
  }
  return map;
}

function resolveColor(tokens: Map<string, string>, name: string, mode: Mode, depth = 0): string {
  if (depth > 10) throw new Error(`Circular token: ${name}`);
  const raw = tokens.get(name);
  if (!raw) throw new Error(`Unknown token: ${name}`);

  if (raw.startsWith('#')) return raw;

  const ld = /^light-dark\(\s*([^,]+?)\s*,\s*(.+?)\s*\)$/.exec(raw);
  if (ld) {
    const picked = mode === 'light' ? ld[1].trim() : ld[2].trim();
    if (picked.startsWith('#')) return picked;
    const varRef = /^var\((--[a-z0-9-]+)\)$/.exec(picked);
    if (varRef) return resolveColor(tokens, varRef[1], mode, depth + 1);
  }

  const varRef = /^var\((--[a-z0-9-]+)\)$/.exec(raw);
  if (varRef) return resolveColor(tokens, varRef[1], mode, depth + 1);

  throw new Error(`Unsupported token format for ${name}: ${raw}`);
}

function hexToRgb(hex: string): readonly [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  return [
    Number.parseInt(full.slice(0, 2), 16),
    Number.parseInt(full.slice(2, 4), 16),
    Number.parseInt(full.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const TONES = ['primary', 'danger', 'warning', 'success', 'info', 'accent', 'orange', 'lime', 'teal', 'pink'] as const;

describe('WCAG 2.1 palette contrast audit (#76)', () => {
  const tokens = parseTokens(fs.readFileSync(PALETTE_PATH, 'utf8'));

  for (const mode of ['light', 'dark'] as const) {
    it(`meets 4.5:1 text contrast on page and surface backgrounds (${mode})`, () => {
      const failures: string[] = [];
      const bgs = ['--bg-page', '--bg-surface', '--bg-raised'];
      const fgs = ['--text-strong', '--text-primary', '--text-secondary', '--text-link'];

      for (const bg of bgs) {
        for (const fg of fgs) {
          const ratio = contrastRatio(resolveColor(tokens, fg, mode), resolveColor(tokens, bg, mode));
          if (ratio < 4.5) {
            failures.push(`${mode} ${fg} on ${bg}: ${ratio.toFixed(2)}:1 (< 4.5)`);
          }
        }
      }
      expect(failures).toEqual([]);
    });

    it(`meets 4.5:1 for every tone step 11/12 text on page and soft surface (${mode})`, () => {
      const failures: string[] = [];
      for (const tone of TONES) {
        for (const step of ['11', '12'] as const) {
          const fg = `--${tone}-${step}`;
          for (const bg of ['--bg-page', `--${tone}-2`, `--${tone}-3`]) {
            const ratio = contrastRatio(resolveColor(tokens, fg, mode), resolveColor(tokens, bg, mode));
            if (ratio < 4.5) {
              failures.push(`${mode} ${fg} on ${bg}: ${ratio.toFixed(2)}:1 (< 4.5)`);
            }
          }
        }
      }
      expect(failures).toEqual([]);
    });

    it(`meets 4.5:1 for --{tone}-contrast text on solid --{tone}-9 fills (${mode})`, () => {
      const failures: string[] = [];
      for (const tone of TONES) {
        const fg = `--${tone}-contrast`;
        const bg = `--${tone}-9`;
        const ratio = contrastRatio(resolveColor(tokens, fg, mode), resolveColor(tokens, bg, mode));
        if (ratio < 4.5) {
          failures.push(`${mode} ${fg} on ${bg}: ${ratio.toFixed(2)}:1 (< 4.5)`);
        }
      }
      expect(failures).toEqual([]);
    });

    it(`meets 3.0:1 UI/focus contrast for focus rings and default borders (${mode})`, () => {
      const failures: string[] = [];
      const pairs: ReadonlyArray<readonly [string, string, number]> = [
        ['--focus-ring', '--bg-page', 3.0],
        ['--focus-ring', '--bg-surface', 3.0],
        ['--focus-ring-danger', '--bg-page', 3.0],
        ['--border-strong', '--bg-page', 3.0],
      ];
      for (const [fg, bg, min] of pairs) {
        const ratio = contrastRatio(resolveColor(tokens, fg, mode), resolveColor(tokens, bg, mode));
        if (ratio < min) {
          failures.push(`${mode} ${fg} on ${bg}: ${ratio.toFixed(2)}:1 (< ${min})`);
        }
      }
      expect(failures).toEqual([]);
    });
  }
});
