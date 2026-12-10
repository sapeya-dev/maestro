import { useLayoutEffect, useRef, type RefObject } from 'react';
import { Flip, isReduced, sec } from './register';
import { useMotion } from './useMotion';

/**
 * Places an indicator (underline, folder tab, highlight) on the element matching `selector`
 * inside `list`, and slides it there with GSAP Flip when `key` changes (B3: Flip is a GSAP job;
 * M17 interruptible; reduced motion jumps). Geometry goes to CSS vars on the indicator:
 * horizontal → --ind-x / --ind-w, vertical → --ind-y / --ind-h (offset* = physical, RTL-safe).
 * Position it with left/top, never the CSS `translate` property (GSAP folds it into transform).
 */
export function useFlipIndicator(
  list: RefObject<HTMLElement | null>,
  bar: RefObject<HTMLElement | null>,
  selector: string,
  key: unknown,
  axis: 'x' | 'y' = 'x',
  /** After each placement (layout is final, before Flip animates): e.g. joinFolder. */
  onPlace?: (animate: boolean) => void,
) {
  const placed = useRef(false);
  const place = () => {
    const l = list.current;
    const el = bar.current;
    if (!l || !el) return;
    const target = l.querySelector<HTMLElement>(selector);
    el.toggleAttribute('data-hidden', !target);
    if (!target) return;
    if (axis === 'x') {
      el.style.setProperty('--ind-x', `${target.offsetLeft}px`);
      el.style.setProperty('--ind-w', `${target.offsetWidth}px`);
    } else {
      el.style.setProperty('--ind-y', `${target.offsetTop}px`);
      el.style.setProperty('--ind-h', `${target.offsetHeight}px`);
    }
  };

  useMotion(
    list,
    ({ reduce }) => {
      const el = bar.current;
      if (!el) return;
      if (!placed.current || reduce || isReduced(el) || el.hasAttribute('data-hidden')) {
        placed.current = true;
        place();
        onPlace?.(false);
        return;
      }
      const state = Flip.getState(el);
      place();
      onPlace?.(true);
      Flip.from(state, { duration: sec('--dur-base', el), ease: 'm-out' });
    },
    [key],
  );

  useLayoutEffect(() => {
    const l = list.current;
    if (!l || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      place();
      onPlace?.(false);
    });
    ro.observe(l);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- place reads refs only
  }, []);

  return () => {
    place();
    onPlace?.(false);
  };
}
