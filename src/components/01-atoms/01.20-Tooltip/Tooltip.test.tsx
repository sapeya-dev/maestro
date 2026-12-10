import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  it('describes its trigger and opens on keyboard focus at once', async () => {
    const { container } = render(
      <Tooltip content="Se guarda solo">
        <button type="button">Guardar</button>
      </Tooltip>,
    );
    await userEvent.tab();
    const btn = screen.getByRole('button', { name: 'Guardar' });
    expect(btn).toHaveAccessibleDescription('Se guarda solo');
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveAttribute('data-open');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('waits --delay-tooltip on hover and closes with Escape', () => {
    vi.useFakeTimers();
    render(
      <Tooltip content="Ayuda">
        <button type="button">?</button>
      </Tooltip>,
    );
    const anchor = screen.getByRole('button').parentElement!;
    fireEvent.pointerEnter(anchor, { pointerType: 'mouse' });
    expect(screen.getByRole('tooltip', { hidden: true })).not.toHaveAttribute('data-open');
    act(() => vi.advanceTimersByTime(700));
    expect(screen.getByRole('tooltip', { hidden: true })).toHaveAttribute('data-open');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('tooltip', { hidden: true })).not.toHaveAttribute('data-open');
    vi.useRealTimers();
  });
});
