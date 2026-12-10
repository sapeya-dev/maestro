import { useGSAP } from '@gsap/react';
import type { RefObject } from 'react';
import { ensureMotion, FULL_QUERY, isReduced, REDUCE_QUERY } from './register';

type MotionFn = (ctx: { reduce: boolean; gsap: ReturnType<typeof ensureMotion> }) => void | (() => void);

/**
 * useGSAP with a scope and a reduced-motion branch built in (B3.3-1, B3.3-4).
 * Uses gsap.matchMedia so OS changes revert and rebuild; the app-level switch
 * (data-reduced-motion / data-motion="none") is folded into `reduce`.
 */
export function useMotion(scope: RefObject<Element | null>, fn: MotionFn, deps: unknown[] = []) {
  return useGSAP(
    () => {
      const gsap = ensureMotion();
      const mm = gsap.matchMedia();
      mm.add({ full: FULL_QUERY, reduce: REDUCE_QUERY }, (ctx) => {
        const { reduce } = ctx.conditions as { reduce: boolean };
        return fn({ reduce: reduce || isReduced(scope.current), gsap });
      });
      return () => mm.revert();
    },
    { scope, dependencies: deps, revertOnUpdate: false },
  );
}
