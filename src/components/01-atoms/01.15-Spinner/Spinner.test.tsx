import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('is a status with a name and passes axe', async () => {
    const { container } = render(<Spinner label="Cargando pagos" />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando pagos');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('morphs the arc into a check on success and announces it', () => {
    const { rerender, container } = render(<Spinner />);
    rerender(<Spinner status="success" />);
    window.__motionDone?.();
    expect(screen.getByRole('status')).toHaveTextContent('Hecho');
    expect(container.querySelector('.m-spinner-arc')?.getAttribute('d')).toMatch(/^M4\.5/);
  });

  it('decorative spinners are hidden from assistive tech', () => {
    const { container } = render(<Spinner decorative />);
    expect(container.querySelector('.m-spinner')).toHaveAttribute('aria-hidden', 'true');
  });
});
