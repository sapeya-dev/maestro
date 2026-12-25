import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CommandPalette } from './CommandPalette';

describe('CommandPalette keyboard order (#173)', () => {
  it('moves through interleaved groups in rendered order and runs the highlighted command', async () => {
    const user = userEvent.setup();
    const perf = { a: vi.fn(), b: vi.fn(), c: vi.fn() };
    render(
      <CommandPalette
        defaultOpen
        commands={[
          { id: 'a', label: 'Alpha', group: 'Nav', perform: perf.a },
          { id: 'b', label: 'Bravo', group: 'Edit', perform: perf.b },
          { id: 'c', label: 'Charlie', group: 'Nav', perform: perf.c },
        ]}
      />,
    );
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Alpha', 'Charlie', 'Bravo']);
    await user.keyboard('{ArrowDown}');
    const active = screen.getAllByRole('option').find((o) => o.getAttribute('aria-selected') === 'true')!;
    expect(active.textContent).toBe('Charlie');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', active.id);
    await user.keyboard('{Enter}');
    expect(perf.c).toHaveBeenCalledTimes(1);
    expect(perf.b).not.toHaveBeenCalled();
  });

  it('keeps recents first and contiguous groups in order', async () => {
    const user = userEvent.setup();
    const run = vi.fn();
    render(
      <CommandPalette
        defaultOpen
        recent={['c']}
        commands={[
          { id: 'a', label: 'Alpha', group: 'Nav', perform: run },
          { id: 'b', label: 'Bravo', group: 'Nav', perform: run },
          { id: 'c', label: 'Charlie', group: 'Edit', perform: run },
        ]}
      />,
    );
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Charlie', 'Alpha', 'Bravo']);
    await user.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('option').find((o) => o.getAttribute('aria-selected') === 'true')!.textContent).toBe(
      'Alpha',
    );
  });
});
