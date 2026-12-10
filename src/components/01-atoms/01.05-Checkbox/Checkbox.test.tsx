import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('is a real checkbox with a clickable label and passes axe', async () => {
    const { container } = render(<Checkbox label="Acepto las condiciones" />);
    const box = screen.getByRole('checkbox', { name: 'Acepto las condiciones' });
    await userEvent.click(screen.getByText('Acepto las condiciones'));
    expect(box).toBeChecked();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('toggles with Space and reports changes (uncontrolled)', async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Avisos" onCheckedChange={onCheckedChange} />);
    screen.getByRole('checkbox').focus();
    await userEvent.keyboard(' ');
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('is controlled and draws the mark', async () => {
    const { rerender, container } = render(<Checkbox label="A" checked={false} onCheckedChange={() => {}} />);
    rerender(<Checkbox label="A" checked onCheckedChange={() => {}} />);
    expect(container.querySelector('.m-check')).toHaveAttribute('data-state', 'on');
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('indeterminate is exposed as mixed and morphs the path to a dash', () => {
    const { container } = render(<Checkbox label="Todos" indeterminate />);
    expect((screen.getByRole('checkbox') as HTMLInputElement).indeterminate).toBe(true);
    expect(container.querySelector('.m-check')).toHaveAttribute('data-state', 'mixed');
    expect(container.querySelector('.m-check-mark')?.getAttribute('d')).toContain('M5.5');
  });
});
