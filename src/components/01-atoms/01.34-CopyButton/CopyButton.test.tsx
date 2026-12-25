import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { LocaleProvider } from '../../../i18n';
import { useClipboard } from '../../../hooks/useClipboard';
import { CopyButton } from './CopyButton';

function stubClipboard(impl: (text: string) => Promise<void>) {
  const writeText = vi.fn(impl);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  return writeText;
}

describe('useClipboard and CopyButton (#113)', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('copies the value on click, shows success and announces it', async () => {
    const onCopy = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const writeText = stubClipboard(async () => undefined);
    const { container } = render(<CopyButton value="ES91 2100 0418 4502 0005 1332" onCopy={onCopy} />);
    const button = screen.getByRole('button', { name: 'Copy' });
    await user.click(button);
    expect(writeText).toHaveBeenCalledWith('ES91 2100 0418 4502 0005 1332');
    expect(onCopy).toHaveBeenCalledWith('ES91 2100 0418 4502 0005 1332');
    expect(screen.getByRole('button', { name: 'Copied' })).toHaveAttribute('data-state', 'copied');
    expect(container.querySelector('.m-copy > [aria-live="polite"]')).toHaveTextContent('Copied');
    expect(await axe(container)).toHaveNoViolations();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('button', { name: 'Copy' })).not.toHaveAttribute('data-state');
  });

  it('works with Enter and Space and resolves a function value', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const writeText = stubClipboard(async () => undefined);
    render(<CopyButton value={() => 'F-2026-0042'} />);
    await user.tab();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(writeText).toHaveBeenCalledWith('F-2026-0042');
  });

  it('reports failure without an unhandled rejection', async () => {
    const onError = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    stubClipboard(async () => {
      throw new Error('denied');
    });
    Object.defineProperty(document, 'execCommand', { value: vi.fn(() => false), configurable: true });
    const { container } = render(<CopyButton value="secret" onError={onError} />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(onError).toHaveBeenCalledWith('secret');
    expect(container.querySelector('.m-copy > [aria-live="polite"]')).toHaveTextContent('Could not copy');
    expect(container.querySelector('.m-copy-button')).toHaveAttribute('data-state', 'error');
  });

  it('uses the Spanish catalog', () => {
    render(
      <LocaleProvider locale="es">
        <CopyButton value="x" />
      </LocaleProvider>,
    );
    expect(screen.getByRole('button', { name: 'Copiar' })).toBeInTheDocument();
  });

  it('hook: tracks copied, resets after timeout and clears timers on unmount', async () => {
    stubClipboard(async () => undefined);
    const { result, unmount } = renderHook(() => useClipboard({ timeout: 500 }));
    let ok = false;
    await act(async () => {
      ok = await result.current.copy('abc');
    });
    expect(ok).toBe(true);
    expect(result.current.copied).toBe(true);
    act(() => vi.advanceTimersByTime(500));
    expect(result.current.copied).toBe(false);
    const clear = vi.spyOn(globalThis, 'clearTimeout');
    unmount();
    expect(clear).toHaveBeenCalled();
  });

  it('hook: returns false instead of throwing when copying fails', async () => {
    stubClipboard(async () => {
      throw new Error('denied');
    });
    Object.defineProperty(document, 'execCommand', { value: vi.fn(() => false), configurable: true });
    const { result } = renderHook(() => useClipboard());
    let ok = true;
    await act(async () => {
      ok = await result.current.copy('abc');
    });
    expect(ok).toBe(false);
    expect(result.current.error).toBe(true);
  });

  it('renders on the server', () => {
    expect(renderToString(<CopyButton value="x" />)).toContain('m-copy-button');
  });

  it('announces repeated copies by changing the live region each time (#199)', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    stubClipboard(async () => undefined);
    const { container } = render(<CopyButton value="abc" />);
    const live = container.querySelector('.m-copy > [aria-live="polite"]')!;
    const changes: string[] = [];
    const observer = new MutationObserver(() => changes.push(live.textContent ?? ''));
    observer.observe(live, { childList: true, characterData: true, subtree: true });
    const settle = () => act(async () => void (await vi.advanceTimersByTimeAsync(50)));

    await user.click(screen.getByRole('button'));
    await settle();
    expect(live).toHaveTextContent('Copied');

    // Second copy while the feedback is still visible.
    await user.click(screen.getByRole('button'));
    await settle();
    expect(live).toHaveTextContent('Copied');

    // Third copy after the feedback timeout.
    act(() => vi.advanceTimersByTime(2500));
    await user.click(screen.getByRole('button'));
    await settle();
    observer.disconnect();
    expect(changes.filter((text) => text === 'Copied')).toHaveLength(3);
  });
});
