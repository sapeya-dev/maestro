import { useEffect, useRef, useState } from 'react';
import { ms } from '../motion/register';

/**
 * Spinner delay (V13): waits --delay-spinner before showing, then keeps it
 * at least --dur-spinner-min so fast work never flickers. `immediate` skips the wait.
 */
export function useBusyGate(busy: boolean, immediate = false): boolean {
  const [visible, setVisible] = useState(false);
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    if (busy && shownAt.current === null) {
      timer = window.setTimeout(
        () => {
          shownAt.current = performance.now();
          setVisible(true);
        },
        immediate ? 0 : ms('--delay-spinner'),
      );
    } else if (!busy && shownAt.current !== null) {
      const left = Math.max(0, ms('--dur-spinner-min') - (performance.now() - shownAt.current));
      timer = window.setTimeout(() => {
        shownAt.current = null;
        setVisible(false);
      }, left);
    }
    return () => window.clearTimeout(timer);
  }, [busy, immediate]);

  return visible;
}
