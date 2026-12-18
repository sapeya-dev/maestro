import { describe, expect, it } from 'vitest';
import palette from './palette.css?raw';

const sheets = import.meta.glob('../**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

/** Colour custom properties. Widths, durations and radii are not colours. */
const COLOR_NAME =
  /^--(?:base|primary|danger|warning|success|info|accent|orange|lime|teal|pink|bg|tone|table|scrollbar|diff|syntax|chart|input|status|state|focus-ring|shadow-color|badge|rating|folder-rail|folder-bg|scroll-meter-track|scroll-meter-fill|stripe-line|stripe-ground|border-subtle|border-default|border-strong|border-disabled|border-focus|text-(?:strong|primary|secondary|muted|disabled|inverse|tooltip|link))(?:-|$)/;
const COLOR_VALUE =
  /light-dark\s*\(|#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|\b(?:CanvasText|Canvas|Highlight|GrayText|LinkText)\b/;

function rootOnlyColourTokens(css: string): string[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const found: string[] = [];
  for (const match of src.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const sel = match[1].trim();
    const onRoot = sel.split(',').some((part) => part.trim().startsWith(':root'));
    if (!onRoot || sel.includes('[data-theme]')) continue;
    for (const decl of match[2].split(';')) {
      const name = decl.split(':')[0]?.trim() ?? '';
      const value = decl.slice(decl.indexOf(':') + 1);
      if (!name.startsWith('--')) continue;
      if (COLOR_NAME.test(name) || COLOR_VALUE.test(value)) found.push(`${sel} { ${name} }`);
    }
  }
  return found;
}

describe('nested data-theme (#95)', () => {
  it('no colour token is declared on :root alone, so a nested theme recomputes it', () => {
    const offenders = Object.entries(sheets).flatMap(([file, css]) =>
      rootOnlyColourTokens(css).map((hit) => `${file}: ${hit}`),
    );
    expect(offenders).toEqual([]);
  });

  it('a nested theme repaints color and background at :where specificity', () => {
    const rule = /:where\(\[data-theme\]\)\s*\{([^}]*)\}/.exec(palette)?.[1] ?? '';
    expect(rule).toMatch(/color:\s*var\(--text-primary\)/);
    expect(rule).toMatch(/background-color:\s*var\(--bg-page\)/);
  });

  it('records that portalled overlays stay on the root theme until the provider lands', () => {
    expect(palette).toMatch(/portals/i);
    expect(palette).toMatch(/#61/);
  });
});
