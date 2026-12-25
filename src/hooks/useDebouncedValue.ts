import { useEffect, useState } from 'react';

/**
 * Returns `value` only after it has stopped changing for `delayMs` (#110).
 * Use it for search boxes and server-backed previews so typing does not trigger a request per key.
 * The first render returns the initial value, so it is safe during SSR. `delayMs <= 0` returns
 * the latest value immediately.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [settled, setSettled] = useState(value);
  const immediate = delayMs <= 0;

  useEffect(() => {
    if (immediate || Object.is(settled, value)) return;
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs, immediate, settled]);

  return immediate ? value : settled;
}
