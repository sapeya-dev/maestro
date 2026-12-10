import { useCallback, useSyncExternalStore } from 'react';

/**
 * SSR-safe media query (useSyncExternalStore): the server and the hydration pass use
 * `serverValue`, then the client reads matchMedia and re-renders if it differs.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener?.('change', onChange);
      return () => mql.removeEventListener?.('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : serverValue),
    () => serverValue,
  );
}

/** Touch / coarse pointer: use the OS picker instead of our listbox. */
export const useCoarsePointer = () => useMediaQuery('(pointer: coarse)');
