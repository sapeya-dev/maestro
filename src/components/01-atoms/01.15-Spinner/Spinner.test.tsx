import { paths } from '../../../icons/registry';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('is a status with a name and passes axe', async () => {
    const { container } = render(<Spinner label="Loading pagos" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading pagos');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('morphs the arc into a check on success and announces it', () => {
    const { rerender, container } = render(<Spinner />);
    rerender(<Spinner status="success" />);
    window.__motionDone?.();
    expect(screen.getByRole('status')).toHaveTextContent('Done');
    expect(container.querySelector('.m-spinner-arc')?.getAttribute('d')).toBe(paths.check);
  });

  it('decorative spinners are hidden from assistive tech', () => {
    const { container } = render(<Spinner decorative />);
    expect(container.querySelector('.m-spinner')).toHaveAttribute('aria-hidden', 'true');
  });
});
