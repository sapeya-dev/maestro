import { useEffect, useRef, type RefObject } from 'react';

/**
 * Runs `onReset` when the `<form>` that owns `ref` is reset (a `type="reset"` button or
 * `form.reset()`), so controls with their own React state return to their initial value (#131).
 * The callback runs in a task after the reset event, once the browser has restored native
 * controls, and is skipped when the reset was cancelled with `preventDefault()`.
 * SSR-safe: it only touches the DOM inside an effect.
 */
export function useFormReset(ref: RefObject<HTMLElement | null>, onReset: () => void) {
  const callback = useRef(onReset);
  useEffect(() => {
    callback.current = onReset;
  });
  useEffect(() => {
    const form = ref.current?.closest('form');
    if (!form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handler = (event: Event) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!event.defaultPrevented) callback.current();
      }, 0);
    };
    form.addEventListener('reset', handler);
    return () => {
      clearTimeout(timer);
      form.removeEventListener('reset', handler);
    };
  }, [ref]);
}
