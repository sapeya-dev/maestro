import { describe, expect, it } from 'vitest';
import rawCss from './print.css?raw';
import indexCss from './index.css?raw';
import { normalizeCss } from '../test/normalizeCss';

const css = normalizeCss(rawCss);

describe('print stylesheet (#103, C8)', () => {
  it('is part of the shipped stylesheet', () => {
    expect(normalizeCss(indexCss)).toContain("@import './print.css';");
  });

  it('prints light colours on white paper regardless of the screen theme', () => {
    expect(css).toMatch(/@media print \{ :root, \[data-theme\] \{ color-scheme: light; \}/);
    expect(css).toMatch(/html, body \{ background: var\(--white\) !important; color: var\(--black\) !important; \}/);
  });

  it('turns animations, transitions and shadows off', () => {
    expect(css).toMatch(/animation: none !important;/);
    expect(css).toMatch(/transition: none !important;/);
    expect(css).toMatch(/box-shadow: none !important;/);
  });

  it('hides scrims, toasts, tooltips and overlays unless marked printable', () => {
    for (const sel of [
      '.m-dialog-scrim',
      '.m-sheet-scrim',
      '.m-imagezoom-scrim',
      '.m-toaster',
      '.m-tooltip',
      '.m-overlay',
    ]) {
      expect(css).toContain(sel);
      expect(css).toContain(sel + '[data-print="show"]');
    }
    expect(css).toContain('[data-print="hide"]');
  });

  it('lets the host opt in to showing link URLs', () => {
    expect(css).toContain("[data-print-urls] a[href^=\"http\"]::after { content: ' (' attr(href) ')';");
  });
});
