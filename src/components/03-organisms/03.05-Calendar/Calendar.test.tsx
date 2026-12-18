import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './Calendar.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Calendar } from './Calendar';
import { addMonths, monthGrid, weekStart } from './day';

const today = { year: 2026, month: 3, day: 15 };

describe('Calendar', () => {
  it('shows March 2026, marks today, and names an event, axe', async () => {
    const { container } = render(<Calendar today={today} events={[{ date: today, label: 'Cierre' }]} />);
    expect(screen.getByRole('heading', { name: /March/i })).toHaveTextContent('2026');
    expect(screen.getByRole('grid', { name: 'Calendar' })).toBeInTheDocument();
    const cierre = screen.getByRole('button', { name: /15, hoy, Cierre/ });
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
