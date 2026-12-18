import '../styles/index.css';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, expect, vi } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';

expect.extend(axeMatchers);
afterEach(() => cleanup());

// jsdom has no matchMedia: default to "no reduced-motion preference"; tests can override.
export let reducedMotion = false;
export const setReducedMotion = (v: boolean) => {
  reducedMotion = v;
};
// Touch devices: `(pointer: coarse)`.
export let coarsePointer = false;
export const setCoarsePointer = (v: boolean) => {
  coarsePointer = v;
};
// Any other query (layout breakpoints): tests set it explicitly.
const mediaOverrides = new Map<string, boolean>();
export const setMediaMatch = (query: string, v: boolean) => {
  mediaOverrides.set(query, v);
};
afterEach(() => {
  coarsePointer = false;
  mediaOverrides.clear();
});
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn((query: string) => ({
    matches: mediaOverrides.has(query)
      ? mediaOverrides.get(query)
      : query.includes('pointer: coarse')
        ? coarsePointer
        : query.includes('reduce') && !query.includes('no-preference')
          ? reducedMotion
          : query.includes('no-preference')
            ? !reducedMotion
            : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// jsdom has no SVG geometry; DrawSVG and MorphSVG need it.
const proto = window.SVGElement.prototype as unknown as Record<string, unknown>;
proto.getTotalLength ??= () => 100;
proto.getBBox ??= () => ({ x: 0, y: 0, width: 24, height: 24 });
proto.getCTM ??= () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
Element.prototype.scrollIntoView ??= () => {};
