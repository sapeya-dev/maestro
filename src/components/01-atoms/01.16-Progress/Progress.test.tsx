import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Progress } from './Progress';

describe('Progress', () => {
  it('is a named progressbar with value text', async () => {
    const { container } = render(<Progress label="Subiendo" value={30} />);
    const p = screen.getByRole('progressbar', { name: 'Subiendo' });
    expect(p).toHaveAttribute('aria-valuenow', '30');
    expect(p).toHaveAttribute('aria-valuetext', '30 %');
    expect(await axe(container)).toHaveNoViolations();
  });
  it('is monotonic and shows a check when complete', () => {
    const { rerender, container } = render(<Progress label="P" value={60} />);
    rerender(<Progress label="P" value={40} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
    rerender(<Progress label="P" value={100} />);
    expect(container.querySelector('.m-progress')).toHaveAttribute('data-complete');
    expect(container.querySelector('.m-progress-value svg')).not.toBeNull();
  });
  it('indeterminate has no value; steps format', () => {
    const { rerender } = render(<Progress label="Cargando" />);
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
    rerender(<Progress label="Pasos" value={3} max={5} format="steps" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3 of 5');
  });
});
