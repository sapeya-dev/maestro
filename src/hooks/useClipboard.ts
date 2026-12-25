import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseClipboardOptions {
  /** Milliseconds the `copied` / `error` flag stays set after a copy. Default 2000. */
  timeout?: number;
}

export interface UseClipboardReturn {
  /** Copies `text`. Resolves `true` on success and `false` on failure; never rejects. */
  copy: (text: string) => Promise<boolean>;
  /** True for `timeout` ms after a successful copy. */
  copied: boolean;
  /** True for `timeout` ms after a failed copy (no clipboard access or permission denied). */
  error: boolean;
  /** Clears `copied` and `error` immediately. */
  reset: () => void;
}

/** Legacy path for insecure contexts or browsers without the async Clipboard API. */
function legacyCopy(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  area.style.pointerEvents = 'none';
  const previous = document.activeElement as HTMLElement | null;
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    // Treat a throwing execCommand as a failed copy.
  }
  area.remove();
  previous?.focus?.({ preventScroll: true });
  return ok;
}

async function writeClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied or not focused: try the legacy path below.
    }
  }
  return legacyCopy(text);
}

/**
 * Copies text to the clipboard and tracks the result for a short time (#113).
 * Uses `navigator.clipboard.writeText` and falls back to a temporary textarea.
 * Nothing touches `navigator` or `document` until `copy` is called, so it is SSR-safe.
 */
export function useClipboard({ timeout = 2000 }: UseClipboardOptions = {}): UseClipboardReturn {
  const [state, setState] = useState<'idle' | 'copied' | 'error'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const reset = useCallback(() => {
    clearTimeout(timer.current);
    setState('idle');
  }, []);

  const copy = useCallback(
    async (text: string) => {
      const ok = await writeClipboard(text);
      if (!mounted.current) return ok;
      clearTimeout(timer.current);
      setState(ok ? 'copied' : 'error');
      if (timeout > 0) timer.current = setTimeout(() => setState('idle'), timeout);
      return ok;
    },
    [timeout],
  );

  return { copy, copied: state === 'copied', error: state === 'error', reset };
}
