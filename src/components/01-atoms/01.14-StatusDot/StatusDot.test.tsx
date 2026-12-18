import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { StatusDot } from './StatusDot';
import { setReducedMotion } from '../../../test/setup';

describe('StatusDot', () => {
  it('never colour alone: icon + text, passes axe', async () => {
    const { container } = render(<StatusDot status="active" label="Activo" pulse />);
    expect(screen.getByText('Activo')).toBeVisible();
    expect(container.querySelector('.m-status-dot svg')).not.toBeNull();
    expect(container.querySelector('.m-status')).toHaveAttribute('data-tone', 'success');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('hidden label stays for screen readers', () => {
    render(<StatusDot status="error" label="Caído" hideLabel />);
    expect(screen.getByText('Caído')).toHaveClass('m-sr-only');
  });
  it('pulse stops under reduced motion', () => {
    setReducedMotion(true);
    const { container } = render(
      <div data-reduced-motion="true">
        <StatusDot status="pending" label="Pendiente" pulse />
      </div>,
    );
    const after = getComputedStyle(container.querySelector('.m-status-dot')!, '::after');
    expect(after.animationName === '' || after.animationName === 'none').toBe(true);
    setReducedMotion(false);
  });
});
