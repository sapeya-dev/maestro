import { useCallback, useRef, type RefCallback } from 'react';

const TABBABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function firstTabbable(panel: HTMLElement): HTMLElement | null {
  for (const el of panel.querySelectorAll<HTMLElement>(TABBABLE)) {
    if (el.tabIndex < 0 || el.closest('[inert]')) continue;
    return el;
  }
  return null;
}

/**
 * Keeps the delayed initial focus of a modal overlay from stealing focus (#181).
 * FloatingFocusManager moves focus to the first tabbable element one animation frame after the
 * overlay mounts. If focus already moved to another control inside the overlay by then, that
 * move takes it away again (and closes lists that close on blur). While the overlay has just
 * opened, a focus change from one element inside it to its first tabbable element that no
 * pointer press on that element or key caused is undone.
 *
 * Returns a callback ref for the overlay panel: the panel is portalled and mounts after the
 * parent's layout effects, so the guard starts when the node is attached.
 */
export function useInitialFocusGuard<T extends HTMLElement>(): RefCallback<T> {
  const cleanup = useRef<(() => void) | null>(null);
  return useCallback((node: T | null) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!node) return;

    let active = true;
    let interacted = false;
    let frame = 0;
    let frames = 0;
    // The delayed focus runs on the next frame; keep watching a couple of frames longer.
    const tick = () => {
      frames += 1;
      if (frames < 3) frame = requestAnimationFrame(tick);
      else active = false;
    };
    frame = requestAnimationFrame(tick);

    const onInteract = (event: Event) => {
      if (event.type === 'keydown') {
        interacted = true;
        return;
      }
      const target = event.target as Node | null;
      const initial = firstTabbable(node);
      if (initial && target && (initial === target || initial.contains(target))) interacted = true;
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!active || interacted) return;
      const next = event.target as HTMLElement | null;
      const prev = event.relatedTarget as HTMLElement | null;
      if (!next || !prev || prev === next) return;
      if (!node.contains(prev) || !node.contains(next)) return;
      if (next !== firstTabbable(node)) return;
      prev.focus({ preventScroll: true });
    };
    node.addEventListener('focusin', onFocusIn);
    node.addEventListener('pointerdown', onInteract, true);
    node.addEventListener('keydown', onInteract, true);
    cleanup.current = () => {
      active = false;
      cancelAnimationFrame(frame);
      node.removeEventListener('focusin', onFocusIn);
      node.removeEventListener('pointerdown', onInteract, true);
      node.removeEventListener('keydown', onInteract, true);
    };
  }, []);
}
