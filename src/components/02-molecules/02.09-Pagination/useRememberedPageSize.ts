import { useCallback, useState } from 'react';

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
  const [size, setSize] = useState<number>(() => readStoredSize(storageKey, storage) ?? defaultSize);

  const update = useCallback(
    (next: number) => {
      setSize(next);
      writeStoredSize(storageKey, next, storage);
    },
    [storageKey, storage],
  );

  return [size, update];
}
