import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders icon + text with tone and passes axe', async () => {
    const { container } = render(
      <Badge icon="check" tone="success">
        Pagado
      </Badge>,
    );
    const b = screen.getByText('Pagado').closest('.m-badge')!;
    expect(b).toHaveAttribute('data-tone', 'success');
    expect(b.querySelector('svg')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('icon-only badge has an accessible name', () => {
    render(<Badge icon="bell" label="3 avisos" />);
    expect(screen.getByRole('img', { name: '3 avisos' })).toBeInTheDocument();
  });
  it('pop marks the badge for its spring entrance', () => {
    render(
      <Badge pop tone="danger">
        3
      </Badge>,
    );
    expect(screen.getByText('3').closest('.m-badge')).toHaveAttribute('data-pop');
  });
});
