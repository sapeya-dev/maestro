import type { ReactNode } from 'react';
import { ms } from '../../../motion/register';
import type { Tone } from '../../../styles/types';

export interface ToastAction {
  readonly label: string;
  readonly onClick: () => void;
}

export type ToastTone = Extract<Tone, 'neutral' | 'success' | 'warning' | 'danger' | 'info'>;
export type ToastPriority = 'normal' | 'high';
export type ToastPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** Undo when the action is reversible (D2). Clicking it also closes the toast. */
  action?: ToastAction;
  /** ms. Default --dur-toast (~4 s). Infinity keeps it until closed. */
  duration?: number;
  /** Explicit id; passing an existing id replaces that toast in place. */
  id?: string;
  /** Deduplication key: prevents duplicate live toasts for the same event. */
  dedupeKey?: string;
  /** High-priority toasts stay at the front of the stack and survive queue eviction. */
  priority?: ToastPriority;
  /** Keeps the toast open until explicitly dismissed (e.g. actionable errors). */
  persistent?: boolean;
  /** Shows a spinner instead of the tone icon and suspends auto-dismiss. */
  loading?: boolean;
}

export interface ToastRecord extends ToastOptions {
  readonly id: string;
  readonly createdAt: number;
  readonly leaving?: boolean;
}

export interface ToastPromiseMessages<T> {
  readonly loading: ReactNode;
  readonly success: ReactNode | ((value: T) => ReactNode);
  readonly error: ReactNode | ((reason: unknown) => ReactNode);
}

export interface ToastPromiseOptions extends Omit<ToastOptions, 'title' | 'tone' | 'loading'> {
  /** Override spinner-delay threshold in ms (V13). Defaults to --delay-spinner (~200 ms). */
  readonly delayMs?: number;
}

export interface CreateToasterOptions {
  /** Maximum live toasts retained in the queue (older normal-priority toasts are evicted). Defaults to 20. */
  readonly maxQueue?: number;
}

type Listener = () => void;

function sortByPriority(list: ToastRecord[]): ToastRecord[] {
  const high = list.filter((t) => t.priority === 'high');
  const normal = list.filter((t) => t.priority !== 'high');
  return [...high, ...normal];
}

function enforceQueueLimit(list: ToastRecord[], maxQueue: number): ToastRecord[] {
  if (list.length <= maxQueue) return list;
  const next = [...list];
  while (next.length > maxQueue) {
    let dropIndex = -1;
    for (let i = next.length - 1; i >= 0; i -= 1) {
      if (next[i].priority !== 'high' && !next[i].persistent) {
        dropIndex = i;
        break;
      }
    }
    if (dropIndex < 0) break;
    next.splice(dropIndex, 1);
  }
  return next;
}

function resolveSpinnerDelay(override?: number): number {
  if (override !== undefined) return override;
  const fromToken = ms('--delay-spinner');
  return fromToken > 0 ? fromToken : 200;
}

/**
 * Creates a toast queue store.
 *
 * When to use (C6):
 * - **Toast**: transient, non-blocking confirmation or status after an action (save, copy, send, Undo).
 * - **Alert**: persistent page/section status that stays visible in context.
 * - **Dialog**: blocking decision or destructive confirmation that requires explicit input.
 */
export function createToaster(config: CreateToasterOptions = {}) {
  const maxQueue = config.maxQueue ?? 20;
  let items: ToastRecord[] = [];
  let paused = false;
  const listeners = new Set<Listener>();
  let seq = 0;
  const emit = () => listeners.forEach((l) => l());

  const api = {
    subscribe(l: Listener) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getSnapshot: () => items,
    isPaused: () => paused,
    /** Programmatically pauses every auto-dismiss timer in this queue. */
    pause() {
      if (paused) return;
      paused = true;
      emit();
    },
    /** Resumes auto-dismiss timers after a programmatic pause. */
    resume() {
      if (!paused) return;
      paused = false;
      emit();
    },
    /** Adds a toast (newest first) and returns its id. Same id or dedupeKey updates in place. */
    show(opts: ToastOptions) {
      const existingByDedupe = opts.dedupeKey
        ? items.find((t) => !t.leaving && t.dedupeKey === opts.dedupeKey)
        : undefined;
      const id = opts.id ?? existingByDedupe?.id ?? `t${++seq}`;
      const record: ToastRecord = {
        ...opts,
        id,
        duration: opts.persistent ? Infinity : opts.duration,
        createdAt: Date.now(),
      };
      const exists = items.some((t) => t.id === id);
      const next = exists
        ? items.map((t) => (t.id === id ? record : t))
        : [record, ...items];
      items = enforceQueueLimit(sortByPriority(next), maxQueue);
      emit();
      return id;
    },
    /** Updates an existing toast in place by id. Returns true if the toast was found. */
    update(id: string, patch: Partial<Omit<ToastOptions, 'id'>>): boolean {
      let found = false;
      const next = items.map((t) => {
        if (t.id !== id) return t;
        found = true;
        const persistent = patch.persistent ?? t.persistent;
        return {
          ...t,
          ...patch,
          leaving: false,
          duration: persistent ? Infinity : patch.duration ?? t.duration,
        };
      });
      if (!found) return false;
      items = sortByPriority(next);
      emit();
      return true;
    },
    /** Starts the exit; the Toaster removes it after the (fast) exit transition (M18). */
    dismiss(id?: string) {
      items = items.map((t) => (id === undefined || t.id === id ? { ...t, leaving: true } : t));
      emit();
    },
    /** Dismisses every active toast in the queue. */
    dismissAll() {
      api.dismiss();
    },
    remove(id: string) {
      items = items.filter((t) => t.id !== id);
      emit();
    },
    clear() {
      items = [];
      emit();
    },
    /**
     * Tracks a promise with V13 spinner-delay rules: fast promises skip the loading toast;
     * slower promises show a loading toast and update it in place on resolve or reject.
     */
    promise<T>(
      work: Promise<T>,
      messages: ToastPromiseMessages<T>,
      opts: ToastPromiseOptions = {},
    ): Promise<T> {
      const { delayMs, ...toastOpts } = opts;
      const id = toastOpts.id ?? `t${++seq}`;
      let shown = false;
      let settled = false;

      const timer =
        typeof setTimeout !== 'undefined'
          ? setTimeout(() => {
              if (settled) return;
              shown = true;
              api.show({
                ...toastOpts,
                id,
                title: messages.loading,
                tone: 'neutral',
                loading: true,
                duration: Infinity,
              });
            }, resolveSpinnerDelay(delayMs))
          : null;

      return work.then(
        (value) => {
          settled = true;
          if (timer !== null) clearTimeout(timer);
          const title = typeof messages.success === 'function' ? messages.success(value) : messages.success;
          if (shown) {
            api.update(id, {
              ...toastOpts,
              title,
              tone: 'success',
              loading: false,
              duration: toastOpts.persistent ? Infinity : toastOpts.duration,
            });
          } else {
            api.show({ ...toastOpts, id, title, tone: 'success', loading: false });
          }
          return value;
        },
        (reason: unknown) => {
          settled = true;
          if (timer !== null) clearTimeout(timer);
          const title = typeof messages.error === 'function' ? messages.error(reason) : messages.error;
          if (shown) {
            api.update(id, {
              ...toastOpts,
              title,
              tone: 'danger',
              loading: false,
              priority: toastOpts.priority ?? 'high',
              duration: toastOpts.persistent ? Infinity : toastOpts.duration,
            });
          } else {
            api.show({
              ...toastOpts,
              id,
              title,
              tone: 'danger',
              loading: false,
              priority: toastOpts.priority ?? 'high',
            });
          }
          throw reason;
        },
      );
    },
  };
  return api;
}

export type Toaster = ReturnType<typeof createToaster>;

export const defaultToaster = createToaster();

type ToastFn = ((title: ReactNode, opts?: Omit<ToastOptions, 'title'>) => string) & {
  success: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => string;
  error: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => string;
  warning: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => string;
  info: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => string;
  promise: <T>(work: Promise<T>, messages: ToastPromiseMessages<T>, opts?: ToastPromiseOptions) => Promise<T>;
  update: (id: string, patch: Partial<Omit<ToastOptions, 'id'>>) => boolean;
  dismiss: (id?: string) => void;
  dismissAll: () => void;
  pause: () => void;
  resume: () => void;
};

/**
 * Imperative toast API backed by `defaultToaster`.
 *
 * @example
 * toast('Saved');
 * toast.success('Invoice sent', { action: { label: 'Undo', onClick } });
 * toast.promise(save(), { loading: 'Saving…', success: 'Saved', error: 'Could not save' });
 */
export const toast: ToastFn = Object.assign(
  (title: ReactNode, opts?: Omit<ToastOptions, 'title'>) => defaultToaster.show({ ...opts, title }),
  {
    success: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => defaultToaster.show({ ...opts, title, tone: 'success' }),
    error: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => defaultToaster.show({ ...opts, title, tone: 'danger' }),
    warning: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => defaultToaster.show({ ...opts, title, tone: 'warning' }),
    info: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => defaultToaster.show({ ...opts, title, tone: 'info' }),
    promise: <T,>(work: Promise<T>, messages: ToastPromiseMessages<T>, opts?: ToastPromiseOptions) =>
      defaultToaster.promise(work, messages, opts),
    update: (id: string, patch: Partial<Omit<ToastOptions, 'id'>>) => defaultToaster.update(id, patch),
    dismiss: (id?: string) => defaultToaster.dismiss(id),
    dismissAll: () => defaultToaster.dismissAll(),
    pause: () => defaultToaster.pause(),
    resume: () => defaultToaster.resume(),
  },
);
