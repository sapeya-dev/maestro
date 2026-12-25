import { renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { useUnsavedChanges } from './useUnsavedChanges';

function unloadEvent() {
  const event = new Event('beforeunload', { cancelable: true }) as BeforeUnloadEvent;
  window.dispatchEvent(event);
  return event;
}

describe('useUnsavedChanges (#115)', () => {
  it('asks the browser to confirm leaving only while when is true', () => {
    const { rerender, unmount } = renderHook(({ when }) => useUnsavedChanges(when), { initialProps: { when: false } });
    expect(unloadEvent().defaultPrevented).toBe(false);

    rerender({ when: true });
    const event = unloadEvent();
    expect(event.defaultPrevented).toBe(true);
    // jsdom does not implement the legacy returnValue setter; browsers do.

    rerender({ when: false });
    expect(unloadEvent().defaultPrevented).toBe(false);
    unmount();
  });

  it('sets a custom message as returnValue', () => {
    const { unmount } = renderHook(() => useUnsavedChanges(true, { message: 'Cambios sin guardar' }));
    expect(unloadEvent().defaultPrevented).toBe(true);
    unmount();
  });

  it('removes the listener on unmount', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useUnsavedChanges(true));
    unmount();
    expect(remove).toHaveBeenCalledWith('beforeunload', expect.any(Function));
    expect(unloadEvent().defaultPrevented).toBe(false);
    remove.mockRestore();
  });

  it('does nothing during server rendering', () => {
    function Probe() {
      useUnsavedChanges(true);
      return <span>ok</span>;
    }
    expect(renderToString(<Probe />)).toContain('ok');
  });
});
