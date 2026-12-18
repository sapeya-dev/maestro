import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('always has an accessible name and is square (data-icon glyph stack)', async () => {
    const { container } = render(<IconButton icon="search" label="Buscar" />);
    const btn = screen.getByRole('button', { name: 'Buscar' });
    expect(btn).toHaveClass('m-iconbtn');
    expect(btn).toHaveAttribute('data-glyph', 'base');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('toggles with aria-pressed and swaps its glyph', async () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <IconButton icon="heart" iconPressed="check" label="Me gusta" pressed={false} onClick={onClick} />,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalled();
    rerender(<IconButton icon="heart" iconPressed="check" label="Me gusta" pressed onClick={onClick} />);
    const btn = screen.getByRole('button', { name: 'Me gusta' });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    expect(btn).toHaveAttribute('data-glyph', 'pressed');
  });

  it('shows the success glyph (copy recipe)', () => {
    render(<IconButton icon="copy" label="Copiar" status="success" />);
    expect(screen.getByRole('button')).toHaveAttribute('data-glyph', 'success');
  });

  it('opens its tooltip on keyboard focus', async () => {
    render(<IconButton icon="settings" label="Ajustes" />);
    await userEvent.tab();
    expect(await screen.findByRole('tooltip', { hidden: true })).toHaveAttribute('data-open');
  });
});
