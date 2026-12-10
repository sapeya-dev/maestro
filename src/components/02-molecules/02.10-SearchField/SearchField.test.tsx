import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { setReducedMotion } from '../../../test/setup';
import { SearchField } from './SearchField';

afterEach(() => setReducedMotion(false));

describe('SearchField', () => {
  it('is a search landmark with a named search box and passes axe', async () => {
    const { container } = render(<SearchField label="Buscar facturas" />);
    expect(screen.getByRole('search', { name: 'Buscar facturas' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Buscar facturas' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Enter searches, the clear button empties and keeps focus, Escape clears', async () => {
    const onSearch = vi.fn();
    render(<SearchField label="Buscar" onSearch={onSearch} />);
    const box = screen.getByRole('searchbox');
    await userEvent.type(box, 'alas{Enter}');
    expect(onSearch).toHaveBeenCalledWith('alas');
    await userEvent.click(screen.getByRole('button', { name: 'Borrar búsqueda' }));
    expect(box).toHaveValue('');
    expect(box).toHaveFocus();
    await userEvent.type(box, 'x{Escape}');
    expect(box).toHaveValue('');
  });

  it('collapsible: the button morphs into the field (focus moves in) and Escape collapses back', async () => {
    render(<SearchField label="Buscar" collapsible />);
    const toggle = screen.getByRole('button', { name: 'Buscar' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(toggle);
    const box = screen.getByRole('searchbox', { name: 'Buscar' });
    expect(box).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar' })).toHaveFocus();
  });

  it('reduced motion: same behaviour, no Flip', async () => {
    setReducedMotion(true);
    render(<SearchField label="Buscar" collapsible />);
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(document.querySelector<HTMLElement>('.m-search')!.style.transform).toBe('');
  });
});
