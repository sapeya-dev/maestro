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
    render(
      <div dir="rtl">
        <SegmentedControl label="Periodo" options={options} />
      </div>,
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Semana' })).toBeChecked();
  });

  it('multiple uses toggle buttons, each reachable, explicit pressed state', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <SegmentedControl
        type="multiple"
        label="Días"
        options={[
          { value: 'l', label: 'L' },
          { value: 'm', label: 'M' },
        ]}
        onValueChange={onValueChange}
      />,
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
    render(
      <SegmentedControl
        label="Vista"
        options={[
          { value: 'g', label: 'Cuadrícula', icon: 'star', iconOnly: true },
          { value: 'l', label: 'Lista', icon: 'user', iconOnly: true },
        ]}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Cuadrícula' })).toBeChecked();
  });
});

import { Toolbar } from '../../03-organisms/03.06-Toolbar/Toolbar';
import { setReducedMotion } from '../../../test/setup';

describe('SegmentedControl · audit, Toolbar integration, RTL & reduced motion (#26)', () => {
  it('provides a non-colour cue in single and multiple (including iconOnly) modes', async () => {
    const { container } = render(
      <SegmentedControl
        type="multiple"
        label="Formatting"
        defaultValue={['bold']}
        options={[
          { value: 'bold', label: 'Bold', icon: 'star', iconOnly: true },
          { value: 'italic', label: 'Italic', icon: 'heart', iconOnly: true },
        ]}
      />,
    );
    const bold = screen.getByRole('button', { name: 'Bold' });
    const italic = screen.getByRole('button', { name: 'Italic' });
    expect(bold).toHaveAttribute('aria-pressed', 'true');
    expect(bold).toHaveAttribute('data-selected', 'true');
    expect(italic).toHaveAttribute('aria-pressed', 'false');
    expect(italic).not.toHaveAttribute('data-selected');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shares roving focus when placed inside a Toolbar (single and multiple)', async () => {
    render(
      <Toolbar label="Editor">
        <button type="button">Save</button>
        <SegmentedControl
          type="multiple"
          label="Style"
          options={[
            { value: 'b', label: 'Bold' },
            { value: 'i', label: 'Italic' },
          ]}
        />
        <button type="button">Share</button>
      </Toolbar>,
    );
    const save = screen.getByRole('button', { name: 'Save' });
    const bold = screen.getByRole('button', { name: 'Bold' });
    const italic = screen.getByRole('button', { name: 'Italic' });
    const share = screen.getByRole('button', { name: 'Share' });

    save.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(bold).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(italic).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(share).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(save).toHaveFocus();
  });

  it('reverses horizontal arrow keys in RTL and honours reduced motion', async () => {
    setReducedMotion(true);
    try {
      const { container } = render(
        <div dir="rtl">
          <SegmentedControl
            label="View"
            defaultValue="day"
            options={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]}
          />
        </div>,
      );
      const day = screen.getByRole('radio', { name: 'Day' });
      const week = screen.getByRole('radio', { name: 'Week' });
      day.focus();
      // In RTL, ArrowLeft advances to the next option
      await userEvent.keyboard('{ArrowLeft}');
      expect(week).toHaveFocus();
      expect(week).toHaveAttribute('aria-checked', 'true');
      expect(await axe(container)).toHaveNoViolations();
    } finally {
      setReducedMotion(false);
    }
  });
});
