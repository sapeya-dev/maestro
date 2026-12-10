import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Radio, RadioGroup } from './Radio';

const group = (props = {}) => (
  <RadioGroup legend="Envío" defaultValue="std" {...props}>
    <Radio value="std" label="Estándar" />
    <Radio value="exp" label="Exprés" />
    <Radio value="pick" label="Recogida" />
  </RadioGroup>
);

describe('RadioGroup / Radio', () => {
  it('is a group with a legend and passes axe', async () => {
    const { container } = render(group());
    expect(screen.getByRole('group', { name: 'Envío' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Estándar' })).toBeChecked();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('arrow keys move and select inside the group', async () => {
    const onValueChange = vi.fn();
    render(group({ onValueChange }));
    await userEvent.click(screen.getByRole('radio', { name: 'Estándar' }));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Exprés' })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith('exp');
  });

  it('is controlled', async () => {
    render(group({ value: 'pick', onValueChange: () => {} }));
    expect(screen.getByRole('radio', { name: 'Recogida' })).toBeChecked();
  });
});
