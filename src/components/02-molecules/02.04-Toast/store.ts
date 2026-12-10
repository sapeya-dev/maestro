import type { ReactNode } from 'react';
import type { Tone } from '../../../styles/types';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: Extract<Tone, 'neutral' | 'success' | 'warning' | 'danger' | 'info'>;
  /** Undo when the action is reversible (D2). Clicking it also closes the toast. */
  action?: ToastAction;
  /** ms. Default --dur-toast (~4 s). Infinity keeps it until closed. */
  duration?: number;
  id?: string;
}

export interface ToastRecord extends ToastOptions {
  id: string;
  createdAt: number;
  leaving?: boolean;
}

type Listener = () => void;

/** A toast queue. One default instance (`toast`) is enough for most apps; tests make their own. */
export function createToaster() {
  let items: ToastRecord[] = [];
  const listeners = new Set<Listener>();
  let seq = 0;
  const emit = () => listeners.forEach((l) => l());

  const api = {
    subscribe(l: Listener) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getSnapshot: () => items,
    /** Adds a toast (newest first) and returns its id. Same id → replaced in place. */
    show(opts: ToastOptions) {
      const id = opts.id ?? `t${++seq}`;
      const record: ToastRecord = { ...opts, id, createdAt: Date.now() };
      items = items.some((t) => t.id === id) ? items.map((t) => (t.id === id ? record : t)) : [record, ...items];
      emit();
      return id;
    },
    /** Starts the exit; the Toaster removes it after the (fast) exit transition (M18). */
    dismiss(id?: string) {
      items = items.map((t) => (id === undefined || t.id === id ? { ...t, leaving: true } : t));
      emit();
    },
    remove(id: string) {
      items = items.filter((t) => t.id !== id);
      emit();
    },
    clear() {
      items = [];
      emit();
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
  dismiss: (id?: string) => void;
};

/** toast('Guardado'), toast.success('Factura enviada', { action: { label: 'Deshacer', onClick } }). */
export const toast: ToastFn = Object.assign(
  (title: ReactNode, opts?: Omit<ToastOptions, 'title'>) => defaultToaster.show({ ...opts, title }),
  {
    success: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => defaultToaster.show({ ...opts, title, tone: 'success' }),
    error: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => defaultToaster.show({ ...opts, title, tone: 'danger' }),
    warning: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => defaultToaster.show({ ...opts, title, tone: 'warning' }),
    info: (title: ReactNode, opts?: Omit<ToastOptions, 'title' | 'tone'>) => defaultToaster.show({ ...opts, title, tone: 'info' }),
    dismiss: (id?: string) => defaultToaster.dismiss(id),
  },
);
