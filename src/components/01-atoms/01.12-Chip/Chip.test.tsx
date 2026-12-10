import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Chip } from './Chip';

describe('Chip', () => {
  it('filter chip toggles aria-pressed by click and keyboard', async () => {
    const onSel = vi.fn();
    const { container } = render(<Chip onSelectedChange={onSel}>Pendientes</Chip>);
    const c = screen.getByRole('button', { name: 'Pendientes' });
    expect(c).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(c);
    expect(c).toHaveAttribute('aria-pressed', 'true');
    c.focus();
    await userEvent.keyboard(' ');
    expect(onSel.mock.calls.map((x) => x[0])).toEqual([true, false]);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('tag chip has a labelled remove button', async () => {
    const onRemove = vi.fn();
    const { container } = render(<Chip onRemove={onRemove}>Diseño</Chip>);
    await userEvent.click(screen.getByRole('button', { name: 'Quitar Diseño' }));
    expect(onRemove).toHaveBeenCalledOnce();
    expect(await axe(container)).toHaveNoViolations();
  });
});
