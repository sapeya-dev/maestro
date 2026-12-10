import type { RefObject } from 'react';
import { usePrevious } from './usePrevious';
import { px, sec } from '../motion/register';
import { useMotion } from '../motion/useMotion';

/**
 * Exaggerated error (E3, M9): when a field turns invalid it shakes 3 times in about 300ms.
 * Reduced motion (B6): no movement, the border flashes instead (--flash, timed in real time).
 */
export function useFieldFeedback(field: RefObject<HTMLElement | null>, invalid: boolean) {
  const prev = usePrevious(invalid);
  useMotion(
    field,
    ({ reduce, gsap }) => {
      const el = field.current;
      if (!el || !invalid || prev === undefined || prev === invalid) return;
      if (reduce) {
        gsap.fromTo(el, { '--flash': 1 }, { '--flash': 0, duration: sec('--dur-hold', el), ease: 'm-in-out' });
        return;
      }
      const d = px('--shake-distance', el);
      gsap.to(el, {
        keyframes: [{ x: -d }, { x: d }, { x: -d * 0.6 }, { x: d * 0.6 }, { x: 0 }],
        duration: sec('--dur-slow', el),
        ease: 'm-out',
      });
    },
    [invalid],
  );
}
