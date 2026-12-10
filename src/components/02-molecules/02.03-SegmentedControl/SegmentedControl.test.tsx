import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { SegmentedControl } from './SegmentedControl';

const options = [
  { value: 'day', label: 'Día' },
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes', disabled: true },
  { value: 'year', label: 'Año' },
];

describe('SegmentedControl', () => {
  it('single is a named radiogroup with one tab stop and passes axe', async () => {
    const { container } = render(<SegmentedControl label="Periodo" options={options} defaultValue="week" />);
    expect(screen.getByRole('radiogroup', { name: 'Periodo' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Semana' })).toBeChecked();
    expect(screen.getAllByRole('radio').filter((r) => r.tabIndex === 0)).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('arrows select, skip disabled, wrap; Home/End; click', async () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl label="Periodo" options={options} onValueChange={onValueChange} />);
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Día' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Año' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{End}{Home}');
    await userEvent.click(screen.getByRole('radio', { name: 'Semana' }));
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual(['week', 'year', 'day', 'year', 'day', 'week']);
  });

  it('mirrors arrows in RTL', async () => {
    render(<div dir="rtl"><SegmentedControl label="Periodo" options={options} /></div>);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Semana' })).toBeChecked();
  });

  it('multiple uses toggle buttons, each reachable, explicit pressed state', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <SegmentedControl type="multiple" label="Días" options={[{ value: 'l', label: 'L' }, { value: 'm', label: 'M' }]} onValueChange={onValueChange} />,
    );
    expect(screen.getByRole('group', { name: 'Días' })).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'L' })).toHaveAttribute('aria-pressed', 'true');
    expect(onValueChange.mock.calls.at(-1)?.[0]).toEqual(['l', 'm']);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('icon-only segments are named', () => {
    render(<SegmentedControl label="Vista" options={[{ value: 'g', label: 'Cuadrícula', icon: 'star', iconOnly: true }, { value: 'l', label: 'Lista', icon: 'user', iconOnly: true }]} />);
    expect(screen.getByRole('radio', { name: 'Cuadrícula' })).toBeChecked();
  });
});
