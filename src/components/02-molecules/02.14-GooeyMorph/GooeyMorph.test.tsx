import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { setMediaMatch } from '../../../test/setup';
import { REDUCE_QUERY } from '../../../motion/register';
import { axe } from '../../../test/axe';
import { GooeyMorph } from './GooeyMorph';

const options = [
  { value: 'a', label: 'Lista' },
  { value: 'b', label: 'Tablero' },
  { value: 'c', label: 'Calendario' },
];

describe('GooeyMorph', () => {
  it('is a radiogroup with one tab stop; arrows move the selection', async () => {
    const user = userEvent.setup();
    const { container } = render(<GooeyMorph label="Vista" options={options} />);
    expect(screen.getByRole('radio', { name: 'Lista' })).toHaveAttribute('aria-checked', 'true');
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Lista' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Tablero' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'Tablero' })).toHaveFocus();
    const layer = container.querySelector('.m-gooey-morph-layer')!;
    expect(layer.querySelector('button')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('reduced motion: no goo filter on the shape layer', () => {
    setMediaMatch(REDUCE_QUERY, true);
    const { container } = render(<GooeyMorph label="Vista" options={options} />);
    const layer = container.querySelector('.m-gooey-morph-layer')!;
    expect(layer).not.toBeNull();
    expect(layer.getAttribute('data-goo')).toBeNull();
    expect(layer.querySelector('svg, button, input')).toBeNull();
  });
});
