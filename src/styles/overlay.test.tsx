import { describe, expect, it } from 'vitest';
import rawCss from './overlay.css?raw';
import { normalizeCss } from '../test/normalizeCss';
const css = normalizeCss(rawCss);

describe('overlay reveal (keyframes, top centre)', () => {
  it('opens with a keyframe animation from the top centre and closes on the same expand/collapse timing (Sidebar reference)', () => {
    expect(css).toMatch(/transform-origin: var\(--overlay-origin, top center\)/);
    expect(css).toMatch(/data-status="open"\][^}]*animation: m-overlay-in var\(--dur-expand\) var\(--ease-expand\)/);
    expect(css).toMatch(/data-status="close"\][^}]*m-overlay-out var\(--dur-collapse\) var\(--ease-collapse\)/);
  });
  it('keeps a fade-only branch for reduced motion', () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce[^\n]*m-overlay-fade-in/);
  });
});
