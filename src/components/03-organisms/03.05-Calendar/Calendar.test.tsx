import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './Calendar.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Calendar } from './Calendar';
import { LocaleProvider } from '../../../i18n';
import { addMonths, monthGrid, weekStart } from './day';

const today = { year: 2026, month: 3, day: 15 };

describe('Calendar', () => {
  it('shows March 2026, marks today, and names an event, axe', async () => {
    const { container } = render(<Calendar today={today} events={[{ date: today, label: 'Cierre' }]} />);
    expect(screen.getByRole('heading', { name: /March/i })).toHaveTextContent('2026');
    expect(screen.getByRole('grid', { name: 'Calendar' })).toBeInTheDocument();
    const cierre = screen.getByRole('button', { name: /15, today, Cierre/ });
    expect(cierre.closest('[role="gridcell"]')).not.toBeNull();
    expect(screen.getByText('Cierre')).toBeInTheDocument();
    expect(weekStart('es')).toBe(1);
    expect(monthGrid(today, 1)[0]).toEqual({ year: 2026, month: 2, day: 23 });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('moves with the keyboard and selects on Enter', async () => {
    const onValueChange = vi.fn();
    render(<Calendar today={today} onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: '16' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledWith({ year: 2026, month: 3, day: 16 });
  });

  it('pages the month with PageDown and fades instead of sliding', async () => {
    render(<Calendar today={today} />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{PageDown}');
    expect(screen.getByRole('heading', { name: /April/i })).toBeInTheDocument();
    expect(addMonths(today, 1).month).toBe(4);
    expect(css).toMatch(/@keyframes m-cal-in \{ from \{ opacity: 0/);
    expect(css).not.toMatch(/m-cal-in[\s\S]*translate/);
    expect(css).toContain('[data-reduced-motion="true"] .m-calendar-grid');
    expect(css).not.toMatch(/margin-left|padding-left/);
  });

  it('previews a range, then commits it, and refuses a day before min', async () => {
    const onValueChange = vi.fn();
    render(
      <Calendar mode="range" today={today} min={{ year: 2026, month: 3, day: 10 }} onValueChange={onValueChange} />,
    );
    const early = screen.getAllByRole('button', { name: '5' }).find((button) => button.hasAttribute('disabled'))!;
    expect(early).toBeDisabled();
    await userEvent.click(early);
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: '12' }));
    await userEvent.hover(screen.getByRole('button', { name: '18' }));
    expect(screen.getByRole('button', { name: '14' })).toHaveAttribute('data-preview', 'true');
    await userEvent.click(screen.getByRole('button', { name: '18' }));
    expect(onValueChange).toHaveBeenLastCalledWith({
      start: { year: 2026, month: 3, day: 12 },
      end: { year: 2026, month: 3, day: 18 },
    });
  });
});

describe('Calendar keeps a tab stop when the cursor day is disabled (#144)', () => {
  const labelOf = (el: Element | null) => el?.getAttribute('aria-label') ?? el?.tagName;

  it('puts the tab stop on the nearest enabled day when today is before min', async () => {
    const user = userEvent.setup();
    render(<Calendar today={{ year: 2026, month: 3, day: 15 }} min={{ year: 2026, month: 3, day: 16 }} />);
    const seq: unknown[] = [];
    for (let i = 0; i < 3; i++) {
      await user.tab();
      seq.push(labelOf(document.activeElement));
    }
    expect(seq).toEqual(['Previous month', 'Next month', '16']);
    await user.keyboard('{ArrowRight}');
    expect(labelOf(document.activeElement)).toBe('17');
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(labelOf(document.activeElement)).toBe('16');
  });

  it('skips disabled dates when moving with the arrow keys', async () => {
    const user = userEvent.setup();
    render(
      <Calendar
        today={{ year: 2026, month: 3, day: 15 }}
        disabledDates={[
          { year: 2026, month: 3, day: 16 },
          { year: 2026, month: 3, day: 17 },
        ]}
      />,
    );
    screen
      .getAllByRole('button')
      .find((b) => b.getAttribute('aria-label') === '15, today')!
      .focus();
    await user.keyboard('{ArrowRight}');
    expect(labelOf(document.activeElement)).toBe('18');
    await user.keyboard('{ArrowLeft}');
    expect(labelOf(document.activeElement)).toBe('15, today');
  });

  it('names today in the active locale (#146)', () => {
    const en = render(<Calendar today={today} />);
    expect(en.container.querySelector('[aria-current="date"]')).toHaveAttribute('aria-label', '15, today');
    en.unmount();
    const es = render(
      <LocaleProvider locale="es">
        <Calendar today={today} events={[{ date: today, label: 'Cierre' }]} />
      </LocaleProvider>,
    );
    expect(es.container.querySelector('[aria-current="date"]')).toHaveAttribute('aria-label', '15, hoy, Cierre');
  });
});

describe('Calendar follows a controlled value to its month (#210)', () => {
  it('shows the month of a new controlled value and keeps user paging otherwise', async () => {
    const user = userEvent.setup();
    const clock = { year: 2026, month: 3, day: 1 };
    const { rerender } = render(<Calendar value={{ year: 2026, month: 3, day: 10 }} today={clock} locale="en" />);
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    rerender(<Calendar value={{ year: 2026, month: 3, day: 10 }} today={clock} locale="en" />);
    expect(document.querySelector('.m-calendar-title')).toHaveTextContent('April 2026');
    rerender(<Calendar value={{ year: 2026, month: 8, day: 10 }} today={clock} locale="en" />);
    expect(document.querySelector('.m-calendar-title')).toHaveTextContent('August 2026');
    expect(document.querySelector('.m-calendar [aria-selected="true"]')).toHaveTextContent('10');
  });

  it('follows the start of a controlled range', () => {
    const clock = { year: 2026, month: 3, day: 1 };
    const { rerender } = render(
      <Calendar mode="range" value={{ start: { year: 2026, month: 3, day: 10 } }} today={clock} locale="en" />,
    );
    rerender(
      <Calendar
        mode="range"
        value={{ start: { year: 2026, month: 11, day: 2 }, end: { year: 2026, month: 11, day: 5 } }}
        today={clock}
        locale="en"
      />,
    );
    expect(document.querySelector('.m-calendar-title')).toHaveTextContent('November 2026');
  });
});
