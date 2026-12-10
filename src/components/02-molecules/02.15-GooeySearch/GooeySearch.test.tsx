import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { setMediaMatch } from '../../../test/setup';
import { REDUCE_QUERY } from '../../../motion/register';
import { axe } from '../../../test/axe';
import { GooeySearch } from './GooeySearch';

describe('GooeySearch', () => {
  it('expands from the button and focuses the input; Escape collapses and returns focus', async () => {
    const user = userEvent.setup();
    const { container } = render(<GooeySearch label="Buscar facturas" />);
    const btn = screen.getByRole('button', { name: 'Buscar facturas' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await user.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('searchbox', { name: 'Buscar facturas' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(btn).toHaveFocus());
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Enter searches', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(<GooeySearch label="Buscar" onSearch={onSearch} defaultExpanded />);
    await user.type(screen.getByRole('searchbox', { name: 'Buscar' }), 'iva{Enter}');
    expect(onSearch).toHaveBeenCalledWith('iva');
  });

  it('reduced motion: no goo filter on the shape layer', () => {
    setMediaMatch(REDUCE_QUERY, true);
    const { container } = render(<GooeySearch label="Buscar" defaultExpanded />);
    const layer = container.querySelector('.m-goo-layer')!;
    expect(layer).not.toBeNull();
    expect(layer.getAttribute('data-goo')).toBeNull();
    expect(layer.querySelector('svg, button, input')).toBeNull();
  });
});
