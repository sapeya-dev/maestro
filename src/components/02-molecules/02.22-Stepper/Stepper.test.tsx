import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import css from './Stepper.css?raw';
import { Stepper, type StepItem } from './Stepper';

const steps: StepItem[] = [
  { id: 'cuenta', label: 'Cuenta' },
  { id: 'datos', label: 'Datos' },
  { id: 'pago', label: 'Pago' },
];

describe('Stepper', () => {
  it('starts with the first step done and the second current, and passes axe', async () => {
    const { container } = render(<Stepper steps={steps} />);
    const current = screen.getByRole('button', { name: /Datos/ });
    expect(current).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('button', { name: /Cuenta/ })).toHaveTextContent('Hecho');
    expect(screen.getByRole('button', { name: /Pago/ })).toHaveTextContent('Pendiente');
    expect(container.querySelector('[data-icon="check"]')).not.toBeNull();
    expect(container.querySelector('.m-stepper')).toHaveAttribute('data-motion', 'subtle');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('goes back from the keyboard and blocks a skip when linear', async () => {
    const onValueChange = vi.fn();
    render(<Stepper steps={steps} linear onValueChange={onValueChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('cuenta');
    onValueChange.mockClear();
    await userEvent.click(screen.getByRole('button', { name: /Pago/ }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Pago/ })).toHaveAttribute('aria-disabled', 'true');
  });

  it('marks an error with an icon, not colour alone, and follows a controlled value', () => {
    const flagged: StepItem[] = [...steps.slice(0, 2), { id: 'pago', label: 'Pago', error: true }];
    const { container } = render(<Stepper steps={flagged} value="pago" />);
    const pago = screen.getByRole('button', { name: /Pago/ });
    expect(pago).toHaveAttribute('aria-current', 'step');
    expect(pago).toHaveTextContent('Error');
    expect(container.querySelector('[data-icon="circle-x"]')).not.toBeNull();
    expect(screen.getByRole('button', { name: /Cuenta/ })).toHaveTextContent('Hecho');
  });

  it('lays out vertically and only scales the connector', () => {
    render(
      <div dir="rtl">
        <Stepper steps={steps} orientation="vertical" clickable={false} />
      </div>,
    );
    expect(screen.getByRole('list')).toHaveAttribute('data-orientation', 'vertical');
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Datos')).toBeInTheDocument();
    expect(css).toMatch(/scaleX\(0\)/);
    expect(css).toMatch(/scaleY\(0\)/);
    expect(css).toMatch(/transition:\s*transform/);
    expect(css).toContain('[data-reduced-motion="true"] .m-stepper-fill');
    expect(css).not.toMatch(/margin-left|padding-left|margin-right|padding-right/);
  });
});
