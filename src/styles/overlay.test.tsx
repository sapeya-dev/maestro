import { describe, expect, it } from 'vitest';
import css from './overlay.css?raw';


describe('overlay reveal (keyframes, top centre)', () => {
  it('opens with a keyframe animation from the top centre and closes faster with ease-in', () => {
    expect(css).toMatch(/transform-origin: var\(--overlay-origin, top center\)/);
    expect(css).toMatch(/data-status="open"\][^}]*animation: m-overlay-in var\(--dur-reveal\)/);
    expect(css).toMatch(/data-status="close"\][^}]*m-overlay-out calc\(var\(--dur-fast\)/);
  });
  it('keeps a fade-only branch for reduced motion', () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce[^\n]*m-overlay-fade-in/);
  });
});
