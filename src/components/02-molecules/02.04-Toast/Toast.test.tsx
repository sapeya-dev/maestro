import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { createToaster } from './store';
import { Toaster } from './Toast';
import { LocaleProvider } from '../../../i18n';
import toastCss from './Toast.css?raw';

describe('Toaster', () => {
  it('announces through one polite region, names the landmark and passes axe', async () => {
    const store = createToaster();
    const { container } = render(<Toaster toaster={store} />);
    act(() => void store.show({ title: 'Factura enviada', tone: 'success', duration: Infinity }));
    expect(screen.getByRole('region', { name: /Notifications/ })).toBeInTheDocument();
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('Factura enviada');
    expect(await axe(container)).toHaveNoViolations();
  });

  describe('timers and stacking', () => {
    beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: false }));
    afterEach(() => vi.useRealTimers());

    it('closes itself after --dur-toast, and the exit removes it', () => {
      const store = createToaster();
      render(<Toaster toaster={store} />);
      act(() => void store.show({ title: 'Guardado', duration: 4000 }));
      act(() => void vi.advanceTimersByTime(3900));
      expect(screen.getByText('Guardado')).toBeInTheDocument();
      act(() => void vi.advanceTimersByTime(200));
      expect(store.getSnapshot()[0].leaving).toBe(true);
      act(() => void vi.advanceTimersByTime(1000));
      expect(screen.queryByText('Guardado')).not.toBeInTheDocument();
    });

    it('pauses while hovered or focused and resumes with the remaining time', () => {
      const store = createToaster();
      render(<Toaster toaster={store} />);
      act(() => void store.show({ title: 'Copiado', duration: 4000 }));
      act(() => void vi.advanceTimersByTime(3000));
      const region = screen.getByRole('region');
      fireEvent.pointerEnter(region, { pointerType: 'mouse' });
      act(() => void vi.advanceTimersByTime(10000));
      expect(store.getSnapshot()[0].leaving).toBeUndefined();
      fireEvent.pointerLeave(region);
      act(() => void vi.advanceTimersByTime(900));
      expect(store.getSnapshot()[0].leaving).toBeUndefined();
      act(() => void vi.advanceTimersByTime(200));
      expect(store.getSnapshot()[0].leaving).toBe(true);
    });

    it('Undo runs the action and closes; close button and Alt+T reach the toast by keyboard', () => {
      const store = createToaster();
      const undo = vi.fn();
      render(<Toaster toaster={store} />);
      act(() => void store.show({ title: 'Factura archivada', action: { label: 'Deshacer', onClick: undo } }));
      fireEvent.keyDown(document, { key: 't', altKey: true });
      expect(screen.getByRole('button', { name: 'Deshacer' })).toHaveFocus();
      fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
      expect(undo).toHaveBeenCalledOnce();
      expect(store.getSnapshot()[0].leaving).toBe(true);
    });

    it('stacks: max 3 visible, newest in front, older hidden from AT', () => {
      const store = createToaster();
      const { container } = render(<Toaster toaster={store} />);
      act(() => {
        ['1', '2', '3', '4'].forEach((n) => store.show({ title: `Aviso ${n}`, duration: Infinity }));
      });
      const items = [...container.querySelectorAll('.m-toast')];
      expect(items[0]).toHaveTextContent('Aviso 4');
      expect(items[0]).toHaveAttribute('data-front');
      expect(items[3]).toHaveAttribute('data-hidden');
      expect(items[3]).toHaveAttribute('aria-hidden', 'true');
      expect((items[2] as HTMLElement).style.getPropertyValue('--i')).toBe('2');
    });
  });
});

// #94: jsdom has no hit testing, so the pointer contract is checked on the stylesheet.
describe('Toaster pointer contract (#94)', () => {
  const rules = [...toastCss.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    sel: m[1].trim(),
    body: m[2],
  }));
  const pe = (sel: string) =>
    rules
      .filter((r) => r.sel === sel)
      .map((r) => /pointer-events\s*:\s*([\w-]+)/.exec(r.body)?.[1])
      .filter(Boolean)
      .at(-1);

  it('the region and the list never take the pointer, so an empty toaster does not block what is under it', () => {
    expect(pe('.m-toaster')).toBe('none');
    expect(pe('.m-toaster-list')).toBeUndefined(); // inherits none from the region
  });

  it('visible toasts take the pointer; hidden and leaving ones do not', () => {
    expect(pe('.m-toast')).toBe('auto');
    expect(pe('.m-toast[data-hidden]')).toBe('none');
    expect(pe('.m-toast[data-leaving]')).toBe('none');
  });

  it('the open stack keeps the pointer in its gaps so it does not collapse while crossing them', () => {
    expect(pe('.m-toaster[data-expanded] .m-toaster-list')).toBe('auto');
  });

  it('an empty toaster renders the region (hotkey target) with no toasts in it', () => {
    const store = createToaster();
    const { container } = render(<Toaster toaster={store} />);
    expect(container.querySelector('.m-toaster')).toBeInTheDocument();
    expect(container.querySelectorAll('.m-toast')).toHaveLength(0);
  });
});

describe('Toaster queue API (#24)', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: false }));
  afterEach(() => vi.useRealTimers());

  it('toast.promise skips loading spinner for fast promises and shows success directly', async () => {
    const store = createToaster();
    render(<Toaster toaster={store} />);
    const work = Promise.resolve('OK');
    const result = store.promise(
      work,
      { loading: 'Saving…', success: (v) => `Saved: ${v}`, error: 'Failed' },
      { delayMs: 200 },
    );
    await act(async () => {
      await result;
    });
    expect(store.getSnapshot()).toHaveLength(1);
    expect(store.getSnapshot()[0].title).toBe('Saved: OK');
    expect(store.getSnapshot()[0].tone).toBe('success');
    expect(store.getSnapshot()[0].loading).toBe(false);
  });

  it('toast.promise shows loading after spinner delay and updates in place on resolve or reject', async () => {
    const store = createToaster();
    render(<Toaster toaster={store} />);
    let fail!: (err: Error) => void;
    const work = new Promise<void>((_, reject) => {
      fail = reject;
    });
    const pending = store.promise(
      work,
      {
        loading: 'Uploading…',
        success: 'Uploaded',
        error: (err) => `Error: ${err instanceof Error ? err.message : 'unknown'}`,
      },
      { delayMs: 200 },
    );
    pending.catch(() => {});

    act(() => void vi.advanceTimersByTime(250));
    expect(store.getSnapshot()).toHaveLength(1);
    expect(store.getSnapshot()[0].title).toBe('Uploading…');
    expect(store.getSnapshot()[0].loading).toBe(true);

    await act(async () => {
      fail(new Error('Network down'));
      await pending.catch(() => {});
    });
    expect(store.getSnapshot()).toHaveLength(1);
    expect(store.getSnapshot()[0].title).toBe('Error: Network down');
    expect(store.getSnapshot()[0].tone).toBe('danger');
    expect(store.getSnapshot()[0].priority).toBe('high');
  });

  it('supports update in place, dedupeKey, dismissAll, priority ordering, persistent toasts, and maxQueue', () => {
    const store = createToaster({ maxQueue: 3 });
    const id = store.show({ title: 'Initial', dedupeKey: 'sync' });
    store.show({ title: 'Updated via dedupe', dedupeKey: 'sync' });
    expect(store.getSnapshot()).toHaveLength(1);
    expect(store.getSnapshot()[0].id).toBe(id);
    expect(store.getSnapshot()[0].title).toBe('Updated via dedupe');

    expect(store.update(id, { title: 'Patched', tone: 'info' })).toBe(true);
    expect(store.getSnapshot()[0].title).toBe('Patched');

    store.show({ title: 'Critical', tone: 'danger', priority: 'high', persistent: true });
    store.show({ title: 'Third' });
    store.show({ title: 'Fourth' });
    expect(store.getSnapshot()).toHaveLength(3);
    expect(store.getSnapshot()[0].title).toBe('Critical');
    expect(store.getSnapshot()[0].duration).toBe(Infinity);

    store.dismissAll();
    expect(store.getSnapshot().every((t) => t.leaving)).toBe(true);
  });

  it('supports programmatic pause/resume and logical viewport positions', () => {
    const store = createToaster();
    const { container } = render(<Toaster toaster={store} position="top-start" />);
    expect(container.querySelector('.m-toaster')).toHaveAttribute('data-position', 'top-start');

    act(() => void store.show({ title: 'Paused', duration: 2000 }));
    act(() => void store.pause());
    act(() => void vi.advanceTimersByTime(5000));
    expect(store.getSnapshot()[0].leaving).toBeUndefined();

    act(() => void store.resume());
    act(() => void vi.advanceTimersByTime(2100));
    expect(store.getSnapshot()[0].leaving).toBe(true);
  });
});

describe('Toaster close button names (#205)', () => {
  it('names each close button with its toast title, in English and Spanish', () => {
    const store = createToaster();
    const { unmount } = render(<Toaster toaster={store} />);
    act(() => {
      store.show({ title: 'Saved draft', duration: Infinity });
      store.show({ title: 'Invoice sent', duration: Infinity });
    });
    expect(screen.getByRole('button', { name: 'Close notification: Saved draft' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close notification: Invoice sent' })).toBeInTheDocument();
    unmount();
    const es = createToaster();
    render(
      <LocaleProvider locale="es">
        <Toaster toaster={es} />
      </LocaleProvider>,
    );
    act(() => {
      es.show({ title: 'Borrador guardado', duration: Infinity });
    });
    expect(screen.getByRole('button', { name: 'Cerrar notificación: Borrador guardado' })).toBeInTheDocument();
  });

  it('keeps a custom closeLabel as the accessible name', () => {
    const store = createToaster();
    render(<Toaster toaster={store} closeLabel="Dismiss" />);
    act(() => {
      store.show({ title: 'Saved draft', duration: Infinity });
    });
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });
});

describe('Toaster focus after closing a focused toast (#206)', () => {
  const closes = () => screen.queryAllByRole('button', { name: /^Close notification/ });
  const visible = () => closes().filter((b) => !b.closest('[data-leaving]'));

  it('moves focus to another toast close button when one remains', async () => {
    const user = userEvent.setup();
    const store = createToaster();
    render(<Toaster toaster={store} />);
    act(() => {
      store.show({ title: 'One', duration: Infinity });
      store.show({ title: 'Two', duration: Infinity });
    });
    visible()[0].focus();
    await user.keyboard('{Enter}');
    expect(visible()).toHaveLength(1);
    expect(visible()[0]).toHaveFocus();
  });

  it('returns focus to the element focused before entering the toaster when the last toast closes', async () => {
    const user = userEvent.setup();
    const store = createToaster();
    render(
      <>
        <button type="button">Trigger</button>
        <Toaster toaster={store} />
      </>,
    );
    const trigger = screen.getByRole('button', { name: 'Trigger' });
    act(() => {
      store.show({ title: 'Only', duration: Infinity });
    });
    trigger.focus();
    visible()[0].focus();
    await user.keyboard('{Enter}');
    expect(visible()).toHaveLength(0);
    expect(trigger).toHaveFocus();
  });

  it('does not move focus that is outside the toaster', async () => {
    const store = createToaster();
    render(
      <>
        <button type="button">Outside</button>
        <Toaster toaster={store} />
      </>,
    );
    let id = '';
    act(() => {
      id = store.show({ title: 'One', duration: Infinity });
      store.show({ title: 'Two', duration: Infinity });
    });
    const outside = screen.getByRole('button', { name: 'Outside' });
    outside.focus();
    act(() => store.dismiss(id));
    expect(outside).toHaveFocus();
  });
});
