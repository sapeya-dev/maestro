import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import css from './DatePicker.css?raw';
import { DatePicker, DateRangePicker } from './DatePicker';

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
    await userEvent.click(screen.getByRole('button', { name: 'Últimos 7 días' }));
    expect(document.querySelector('input[name="rango"]')).toHaveValue('2026-03-09');
    expect(document.querySelector('input[name="rango-end"]')).toHaveValue('2026-03-15');
    expect(css).toMatch(/inset-inline/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});
