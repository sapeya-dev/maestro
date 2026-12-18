import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Link } from './Link';

describe('Link', () => {
  it('is a link; external adds safe rel, icon and spoken note', async () => {
    const { container } = render(
      <p>
        Lee{' '}
        <Link href="https://example.com" external>
          la guía
        </Link>
      </p>,
    );
    const a = screen.getByRole('link', { name: /la guía.*new tab/ });
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    expect(a.querySelector('svg')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('asChild styles the child element', () => {
    render(
      <Link asChild>
        <a href="/x">Ir</a>
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'Ir' })).toHaveClass('m-link');
  });
  it('is reachable by keyboard', async () => {
    render(<Link href="/a">A</Link>);
    await userEvent.tab();
    expect(screen.getByRole('link')).toHaveFocus();
  });
});
