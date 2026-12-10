import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { ensureMotion, ms, sec } from '../motion/register';

export type HoldPhase = 'idle' | 'holding' | 'confirmed';

interface HoldOptions {
  onConfirm?: () => void;
  /** Released before the end: the place to offer the non-hold route (B6). */
  onEarlyRelease?: () => void;
}

/**
 * Hold-to-action (E4, B3.4). One reversible GSAP tween drives the --hold CSS variable from
 * 0 to 1 over --dur-hold. Linear is allowed: progress maps to real time (E6 exception).
 */
export function useHold(target: RefObject<HTMLElement | null>, { onConfirm, onEarlyRelease }: HoldOptions) {
  const [phase, setPhase] = useState<HoldPhase>('idle');
  const tween = useRef<gsap.core.Tween | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const cb = useRef({ onConfirm, onEarlyRelease });
  useEffect(() => {
    cb.current = { onConfirm, onEarlyRelease };
  });

  const start = useCallback(() => {
    const el = target.current;
    if (!el || tween.current) return;
    const gsap = ensureMotion();
    window.clearTimeout(timer.current);
    setPhase('holding');
    tween.current = gsap.to(el, {
      '--hold': 1,
      duration: sec('--dur-hold', el),
      ease: 'none',
      onComplete: () => {
        tween.current = null;
        setPhase('confirmed');
        cb.current.onConfirm?.();
        gsap.to(el, { '--hold': 0, duration: sec('--dur-base', el), delay: sec('--dur-fast', el), ease: 'm-in-out' });
        timer.current = window.setTimeout(() => setPhase('idle'), ms('--dur-success-hold', el));
      },
    });
  }, [target]);

  const cancel = useCallback(() => {
    const el = target.current;
    if (!el || !tween.current) return;
    const gsap = ensureMotion();
    tween.current.kill();
    tween.current = null;
    gsap.to(el, { '--hold': 0, duration: sec('--dur-fast', el), ease: 'm-out' });
    setPhase('idle');
    cb.current.onEarlyRelease?.();
  }, [target]);

  useEffect(
    () => () => {
      tween.current?.kill();
      window.clearTimeout(timer.current);
    },
    [],
  );

  return { phase, start, cancel };
}
