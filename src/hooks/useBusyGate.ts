import { useEffect, useRef, useState } from 'react';
import { cssTime } from './cssTime';

/**
 * Spinner delay (guidelines §13).
 * - Espera --delay-spinner (300 ms) antes de devolver true: las cargas rápidas no parpadean.
 * - Una vez true, lo mantiene al menos --duration-spinner-min (500 ms).
 * Mantén el contenido anterior en pantalla mientras tanto: no lo borres.
 */
export function useBusyGate(busy: boolean): boolean {
  const [visible, setVisible] = useState(false);
  const shownAt = useRef<number | null>(null);

  useEffect(() => {
    const delay = cssTime('--delay-spinner', 300);
    const minVisible = cssTime('--duration-spinner-min', 500);
    let timer: number | undefined;

    if (busy) {
      if (shownAt.current === null) {
        timer = window.setTimeout(() => {
          shownAt.current = performance.now();
          setVisible(true);
        }, delay);
      }
    } else if (shownAt.current !== null) {
      const left = Math.max(0, minVisible - (performance.now() - shownAt.current));
      timer = window.setTimeout(() => {
        shownAt.current = null;
        setVisible(false);
      }, left);
    }
    return () => window.clearTimeout(timer);
  }, [busy]);

  return visible;
}
