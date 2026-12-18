import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { AutoHeight } from './AutoHeight';

let cb: ResizeObserverCallback | undefined;
let h = 100;
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(c: ResizeObserverCallback) {
        cb = c;
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({
    height: h,
    width: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    x: 0,
    y: 0,
    toJSON() {},
  }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('AutoHeight', () => {
  it('sets the measured height at once and follows later content changes', async () => {
    const { container } = render(
      <AutoHeight>
        <p>Detalle</p>
      </AutoHeight>,
    );
    const box = container.firstElementChild as HTMLElement;
    expect(box.style.getPropertyValue('--h')).toBe('100px');
    h = 240;
    cb?.([], {} as ResizeObserver);
    await vi.waitFor(() => expect(box.style.getPropertyValue('--h')).toBe('240px'));
    expect(screen.getByText('Detalle')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
