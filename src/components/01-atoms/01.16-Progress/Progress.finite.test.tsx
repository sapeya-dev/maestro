import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Progress } from './Progress';

describe('Progress non-finite values (#174)', () => {
  it('renders a NaN value as 0 instead of looping forever', () => {
    const { container } = render(<Progress value={NaN} label="Upload" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(container.innerHTML).not.toContain('NaN');
  });

  it('renders a NaN max without looping and without NaN output', () => {
    const { container } = render(<Progress value={10} max={NaN} label="Upload" />);
    expect(container.innerHTML).not.toContain('NaN');
  });

  it('renders a NaN value without monotonic tracking', () => {
    const { container } = render(<Progress value={NaN} monotonic={false} label="Upload" />);
    expect(container.innerHTML).not.toContain('NaN');
    expect(container.querySelector('.m-progress')).toHaveStyle({ '--p': '0' });
  });

  it('keeps finite values and the monotonic behaviour', () => {
    const { rerender } = render(<Progress value={60} label="Upload" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
    rerender(<Progress value={40} label="Upload" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '60');
    rerender(<Progress value={100} label="Upload" />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });
});
