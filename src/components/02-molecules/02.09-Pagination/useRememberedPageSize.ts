import { useCallback, useState, useSyncExternalStore } from 'react';

const noSubscription = () => () => {};
const serverSnapshot = () => null;

/** Minimal storage adapter (defaults to window.localStorage when available). */
export interface PageSizeStorage {
  readonly getItem: (key: string) => string | null;
  readonly setItem: (key: string, value: string) => void;
}

function readStoredSize(key: string | undefined, storage?: PageSizeStorage): number | null {
  if (!key) return null;
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return null;
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredSize(key: string | undefined, value: number, storage?: PageSizeStorage): void {
  if (!key) return;
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(key, String(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * SSR-safe hook that remembers a user's preferred page size in storage (D2 Pagination).
 */
export function useRememberedPageSize(
  storageKey: string | undefined,
  defaultSize: number,
  storage?: PageSizeStorage,
): [number, (next: number) => void] {
  // The stored size is an external store whose server snapshot is null, so hydration renders the
  // default and React then re-renders with the stored size, without losing it (#166).
  const stored = useSyncExternalStore(noSubscription, () => readStoredSize(storageKey, storage), serverSnapshot);
  const [sizeState, setSize] = useState<number | null>(null);
  const size = sizeState ?? stored ?? defaultSize;

  const update = useCallback(
    (next: number) => {
      setSize(next);
      writeStoredSize(storageKey, next, storage);
    },
    [storageKey, storage],
  );

  return [size, update];
}
