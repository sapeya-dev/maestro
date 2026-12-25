import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import css from './DatePicker.css?raw';
import { DatePicker, DateRangePicker } from './DatePicker';
import type { CalendarDay } from '../../../components/03-organisms/03.05-Calendar/Calendar';

const today = { year: 2026, month: 3, day: 15 };

describe('DatePicker', () => {
  it('accepts more than one written form and echoes the day', async () => {
    const { container } = render(<DatePicker label="Fecha" name="fecha" />);
    const field = screen.getByRole('textbox', { name: 'Fecha' });
    await userEvent.type(field, '12/3/2026');
    expect(screen.getByText(/12/)).toBeInTheDocument();
    expect(document.querySelector('input[name="fecha"]')).toHaveValue('2026-03-12');
    await userEvent.clear(field);
    await userEvent.type(field, '2026-03-20');
    expect(document.querySelector('input[name="fecha"]')).toHaveValue('2026-03-20');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('opens with Alt+Down, picks a day, and returns focus', async () => {
    render(<DatePicker label="Fecha" sheet today={today} />);
    const field = screen.getByRole('textbox', { name: 'Fecha' });
    field.focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('dialog', { name: 'Fecha' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '12' }));
    expect(field).toHaveValue('12/3/2026');
    expect(field).toHaveFocus();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('rejects a day before min and a range preset fills both hidden values', async () => {
    render(<DatePicker label="Fecha" min={{ year: 2026, month: 3, day: 10 }} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Fecha' }), '1/3/2026');
    expect(screen.getByRole('alert')).toHaveTextContent('Outside the allowed range');
    render(<DateRangePicker label="Periodo" name="rango" sheet today={today} />);
    await userEvent.click(screen.getByRole('button', { name: 'Choose Periodo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Last 7 days' }));
    expect(document.querySelector('input[name="rango"]')).toHaveValue('2026-03-09');
    expect(document.querySelector('input[name="rango-end"]')).toHaveValue('2026-03-15');
    expect(css).toMatch(/inset-inline/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
  it('moves focus into the bottom sheet, keeps Tab inside, and Escape returns focus (#120)', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <DatePicker label="Fecha" sheet today={today} />
        <button type="button">Después</button>
      </>,
    );
    const field = screen.getByRole('textbox', { name: 'Fecha' });
    await user.click(screen.getByRole('button', { name: 'Choose Fecha' }));
    const dialog = await screen.findByRole('dialog', { name: 'Fecha' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    await waitFor(() =>
      expect(screen.getByRole('dialog', { name: 'Fecha' }).contains(document.activeElement)).toBe(true),
    );

    for (let i = 0; i < 25; i++) {
      await user.tab();
      // Floating UI's guards send focus back in (in jsdom one tick later).
      await waitFor(() => {
        const active = document.activeElement as HTMLElement;
        expect(
          screen.getByRole('dialog', { name: 'Fecha' }).contains(active) ||
            active.hasAttribute('data-floating-ui-focus-guard'),
        ).toBe(true);
        expect(active.textContent).not.toBe('Después');
      });
    }
    expect(await axe(screen.getByRole('dialog', { name: 'Fecha' }))).toHaveNoViolations();

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(field).toHaveFocus());
    expect(container).toBeTruthy();
  });

  it('closes the range sheet with its close button and returns focus (#120)', async () => {
    const user = userEvent.setup();
    render(<DateRangePicker label="Periodo" sheet today={today} />);
    await user.click(screen.getByRole('button', { name: 'Choose Periodo' }));
    const dialog = await screen.findByRole('dialog', { name: 'Periodo' });
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await user.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Periodo' })).toHaveFocus());
  });
});

describe('DatePicker controlled value (#123)', () => {
  function Host() {
    const [day, setDay] = useState<CalendarDay | undefined>(undefined);
    return (
      <>
        <DatePicker label="Fecha" value={day} onValueChange={(next) => setDay(next as CalendarDay | undefined)} />
        <button type="button" onClick={() => setDay({ year: 2026, month: 3, day: 5 })}>
          Prefill
        </button>
        <button type="button" onClick={() => setDay(undefined)}>
          Reset
        </button>
      </>
    );
  }

  it('reflects external value changes and clearing', async () => {
    render(<Host />);
    const field = screen.getByRole('textbox', { name: 'Fecha' });
    await userEvent.click(screen.getByRole('button', { name: 'Prefill' }));
    expect(field).toHaveValue('5/3/2026');
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(field).toHaveValue('');

    await userEvent.type(field, '1/2/2026');
    expect(field).toHaveValue('1/2/2026');
    await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(field).toHaveValue('');
  });

  it('keeps partial text while the user types in a controlled field', async () => {
    render(<Host />);
    const field = screen.getByRole('textbox', { name: 'Fecha' });
    await userEvent.type(field, '1/2/20');
    expect(field).toHaveValue('1/2/20');
    await userEvent.type(field, '26');
    expect(field).toHaveValue('1/2/2026');
  });
});
