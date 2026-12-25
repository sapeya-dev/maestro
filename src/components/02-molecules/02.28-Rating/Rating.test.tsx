import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './Rating.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Rating } from './Rating';

describe('Rating', () => {
  it('steps with a click and an arrow, and reads the score, axe', async () => {
    const onValueChange = vi.fn();
    const { container } = render(<Rating label="Nota" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('radio', { name: '3 of 5' }));
    expect(onValueChange).toHaveBeenCalledWith(3);
    await userEvent.keyboard('{ArrowRight}');
    expect(onValueChange).toHaveBeenLastCalledWith(4);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('offers halves only when asked, and a read-only value does not change', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<Rating label="Nota" half onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('radio', { name: '2.5 of 5' }));
    expect(onValueChange).toHaveBeenCalledWith(2.5);
    rerender(<Rating label="Nota" readOnly value={3} onValueChange={onValueChange} />);
    const slider = screen.getByRole('slider', { name: 'Nota' });
    expect(slider).toHaveAttribute('aria-valuetext', '3 of 5');
    await userEvent.click(slider);
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('has one tab stop, moves focus with the arrows and supports Home/End (#192)', async () => {
    render(
      <>
        <button type="button">before</button>
        <Rating label="Nota" defaultValue={3} />
        <button type="button">after</button>
      </>,
    );
    const radios = screen.getAllByRole('radio');
    expect(radios.filter((r) => r.tabIndex === 0)).toHaveLength(1);
    expect(screen.getByRole('radio', { name: '3 of 5' })).toHaveAttribute('tabindex', '0');
    screen.getByText('before').focus();
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: '3 of 5' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByText('after')).toHaveFocus();
    screen.getByRole('radio', { name: '3 of 5' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: '4 of 5' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: '4 of 5' })).toBeChecked();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('radio', { name: '1 of 5' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: '1 of 5' })).toBeChecked();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('radio', { name: '5 of 5' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: '5 of 5' })).toBeChecked();
  });

  it('makes the first radio the tab stop when nothing is selected, also with halves (#192)', async () => {
    render(<Rating label="Nota" half />);
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(10);
    expect(radios.filter((r) => r.tabIndex === 0)).toEqual([screen.getByRole('radio', { name: '0.5 of 5' })]);
    radios[0].focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('radio', { name: '1 of 5' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('radio', { name: '5 of 5' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('radio', { name: '0.5 of 5' })).toHaveFocus();
  });

  it('fills with a shape, plays once, and stays still when motion is reduced', () => {
    expect(css).toMatch(/fill:\s*currentColor/);
    expect(css).toMatch(/fill:\s*none/);
    expect(css).toMatch(/animation:[^;]*\s1\s/);
    expect(css).toMatch(/clip-path/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).toMatch(/inset-inline-start/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});
