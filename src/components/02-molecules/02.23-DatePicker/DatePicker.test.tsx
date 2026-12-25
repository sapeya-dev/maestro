import { render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import css from './DatePicker.css?raw';
import { DatePicker, DateRangePicker } from './DatePicker';
import { parseDate } from './parse';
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

describe('parseDate month names (#134)', () => {
  it('accepts English and Spanish month names and abbreviations', () => {
    expect(parseDate('15 Jan 2026')).toEqual({ year: 2026, month: 1, day: 15 });
    expect(parseDate('15 January 2026')).toEqual({ year: 2026, month: 1, day: 15 });
    expect(parseDate('3 March 2026')).toEqual({ year: 2026, month: 3, day: 3 });
    expect(parseDate('15 December 2026')).toEqual({ year: 2026, month: 12, day: 15 });
    expect(parseDate('2 Aug. 2026')).toEqual({ year: 2026, month: 8, day: 2 });
    expect(parseDate('15 ene 2026')).toEqual({ year: 2026, month: 1, day: 15 });
    expect(parseDate('15 enero 2026')).toEqual({ year: 2026, month: 1, day: 15 });
    expect(parseDate('9 diciembre 2026')).toEqual({ year: 2026, month: 12, day: 9 });
    expect(parseDate('9 sept 2026')).toEqual({ year: 2026, month: 9, day: 9 });
  });

  it('still rejects unknown month names and impossible days', () => {
    expect(parseDate('15 foo 2026')).toBeUndefined();
    expect(parseDate('31 April 2026')).toBeUndefined();
  });
});

describe('DateRangePicker presets respect min/max (#147)', () => {
  const today = { year: 2026, month: 12, day: 25 };

  it('disables presets that would select days before min', async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        label="Period"
        today={today}
        min={{ year: 2027, month: 1, day: 1 }}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Choose Period' }));
    expect(screen.getByRole('button', { name: 'Today' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Last 7 days' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: 'Period' })).toHaveValue('');
  });

  it('disables only Last 7 days when its start falls before min, and disables Today after max', async () => {
    const first = render(<DateRangePicker label="Period" today={today} min={{ year: 2026, month: 12, day: 22 }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Choose Period' }));
    expect(screen.getByRole('button', { name: 'Today' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Last 7 days' })).toBeDisabled();
    first.unmount();

    render(<DateRangePicker label="Period" today={today} max={{ year: 2026, month: 12, day: 20 }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Choose Period' }));
    expect(screen.getByRole('button', { name: 'Today' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Last 7 days' })).toBeDisabled();
  });

  it('keeps presets working inside the allowed range', async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        label="Period"
        today={today}
        min={{ year: 2026, month: 1, day: 1 }}
        max={{ year: 2026, month: 12, day: 31 }}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Choose Period' }));
    await userEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(onValueChange).toHaveBeenCalledWith({ start: today, end: today });
  });
});

describe('DatePicker calendar follows a typed date (#210)', () => {
  it('shows the month of a date typed while the calendar is open', async () => {
    const user = userEvent.setup();
    render(
      <DatePicker
        label="Date"
        locale="en-GB"
        defaultValue={{ year: 2026, month: 3, day: 10 }}
        today={{ year: 2026, month: 3, day: 1 }}
      />,
    );
    const input = screen.getByRole('textbox');
    await user.click(screen.getByRole('button', { name: 'Choose Date' }));
    expect(document.querySelector('.m-calendar-title')).toHaveTextContent('March 2026');
    await user.click(input);
    await user.clear(input);
    await user.type(input, '10/08/2026');
    expect(document.querySelector('.m-date-echo')).toHaveTextContent('10 Aug');
    expect(document.querySelector('.m-calendar-title')).toHaveTextContent('August 2026');
  });
});

describe('DatePicker popover anchor (#218)', () => {
  it('does not expose the hidden anchor as a button named like the field', async () => {
    const { container } = render(
      <>
        <DatePicker label="Fecha" today={today} />
        <DateRangePicker label="Periodo" today={today} />
      </>,
    );
    expect(screen.getByLabelText('Fecha')).toBe(screen.getByRole('textbox', { name: 'Fecha' }));
    expect(screen.getByLabelText('Periodo')).toBe(screen.getByRole('textbox', { name: 'Periodo' }));
    expect(screen.queryByRole('button', { name: 'Fecha' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Periodo' })).toBeNull();
    for (const anchor of container.querySelectorAll('.m-date-anchor')) {
      expect(anchor).toHaveAttribute('aria-hidden', 'true');
    }
    await userEvent.click(screen.getByRole('button', { name: 'Choose Fecha' }));
    expect(await screen.findByRole('dialog', { name: 'Fecha' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
