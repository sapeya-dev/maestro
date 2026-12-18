import { useCallback, useSyncExternalStore } from 'react';

/**
 * SSR-safe reactive CSS media query hook backed by `useSyncExternalStore` (#62).
 */
export function useMediaQuery(query: string, fallback = false): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return () => undefined;
      }
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onStoreChange);
      return () => mql.removeEventListener('change', onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return fallback;
    return window.matchMedia(query).matches;
  }, [query, fallback]);

  return useSyncExternalStore(subscribe, getSnapshot, () => fallback);
}

/** Returns true when the primary pointer is coarse (touch). */
export function useCoarsePointer(): boolean {
  return useMediaQuery('(pointer: coarse)');
}
