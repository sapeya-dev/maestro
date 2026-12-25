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
