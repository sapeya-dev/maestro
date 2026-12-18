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

  it('the button stays in place: it toggles (open → close) and is never replaced by the input', async () => {
    const user = userEvent.setup();
    const { container } = render(<GooeySearch label="Buscar" />);
    const btn = screen.getByRole('button', { name: 'Buscar' });
    await user.click(btn);
    expect(screen.getByRole('button', { name: 'Buscar' })).toBe(btn);
    expect(btn).toHaveAttribute('aria-controls', container.querySelector('.m-gooey-search-field')!.id);
    await user.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(btn).toHaveFocus());
  });

  it('closes on blur when empty, stays open when it has text', async () => {
    const user = userEvent.setup();
    render(
      <>
        <GooeySearch label="Buscar" />
        <button type="button">fuera</button>
      </>,
    );
    const btn = screen.getByRole('button', { name: 'Buscar' });
    await user.click(btn);
    await user.click(screen.getByRole('button', { name: 'fuera' }));
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await user.click(btn);
    await user.type(screen.getByRole('searchbox'), 'iva');
    await user.click(screen.getByRole('button', { name: 'fuera' }));
    expect(btn).toHaveAttribute('aria-expanded', 'true');
  });

  it('shapes live in the aria-hidden goo layer, the input and icons stay in the crisp controls layer; no layout animation', () => {
    const { container } = render(<GooeySearch label="Buscar" defaultExpanded />);
    const layer = container.querySelector('.m-gooey-search-layer')!;
    expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect([...layer.children].map((c) => c.className)).toEqual(['m-gooey-search-base', 'm-gooey-search-bud']);
    expect(layer.textContent).toBe('');
    expect(container.querySelector('.m-gooey-search-controls')!.querySelector('input, svg')).not.toBeNull();
    const css = (
      import.meta.glob('./GooeySearch.css', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
    )['./GooeySearch.css'];
    expect(css).toMatch(/clip-path: inset\(/);
    expect(css).not.toMatch(/gradient|box-shadow/);
  });
});
