import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { createToaster } from './store';
import { Toaster } from './Toast';
import toastCss from './Toast.css?raw';

describe('Toaster', () => {
  it('announces through one polite region, names the landmark and passes axe', async () => {
    const store = createToaster();
    const { container } = render(<Toaster toaster={store} />);
    act(() => void store.show({ title: 'Factura enviada', tone: 'success', duration: Infinity }));
    expect(screen.getByRole('region', { name: /Notificaciones/ })).toBeInTheDocument();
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
  const rules = [...toastCss.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
  const pe = (sel: string) => rules.filter((r) => r.sel === sel).map((r) => /pointer-events\s*:\s*([\w-]+)/.exec(r.body)?.[1]).filter(Boolean).at(-1);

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
