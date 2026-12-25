import { useEffect } from 'react';

export interface UseUnsavedChangesOptions {
  /**
   * Optional custom text. Browsers ignore it and show their own message, but it is kept
   * for older engines that still read `returnValue`.
   */
  message?: string;
}

/**
 * Warns before the page is reloaded, closed or left while `when` is true (#115).
 * Use it for long invoice, customer or settings forms with unsaved edits, next to `Form` draft saving.
 * The listener exists only while `when` is true and is removed on unmount. Nothing touches
 * `window` during render, so it is safe on the server.
 */
export function useUnsavedChanges(when: boolean, { message }: UseUnsavedChangesOptions = {}): void {
  useEffect(() => {
    if (!when || typeof window === 'undefined') return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Legacy engines require returnValue to be set to show the prompt.
      event.returnValue = message ?? '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [when, message]);
}
