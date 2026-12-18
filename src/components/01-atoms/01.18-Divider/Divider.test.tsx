import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Divider } from './Divider';

describe('Divider', () => {
  it('is a separator with orientation; labelled variant', async () => {
    const { container } = render(
      <>
        <Divider />
        <Divider orientation="vertical" />
        <Divider label="o" />
      </>,
    );
    const seps = screen.getAllByRole('separator');
    expect(seps).toHaveLength(3);
    expect(seps[1]).toHaveAttribute('aria-orientation', 'vertical');
    expect(screen.getByText('o')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('decorative divider is hidden from the tree', () => {
    render(<Divider decorative />);
    expect(screen.queryByRole('separator')).toBeNull();
  });
});
