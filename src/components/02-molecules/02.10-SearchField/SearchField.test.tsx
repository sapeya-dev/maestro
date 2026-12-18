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
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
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

  it('collapses back on the toggle: aria-expanded stays in sync and focus returns to the button', async () => {
    const onExpandedChange = vi.fn();
    render(<SearchField label="Buscar" collapsible onExpandedChange={onExpandedChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    const collapse = screen.getByRole('button', { name: 'Collapse search' });
    expect(collapse).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(collapse);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Buscar' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    expect(onExpandedChange.mock.calls.map((c) => c[0])).toEqual([true, false]);
  });

  it('Escape collapses even with text; the query is kept and flagged on the button', async () => {
    render(<SearchField label="Buscar" collapsible />);
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    await userEvent.type(screen.getByRole('searchbox'), 'alas{Escape}');
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Buscar' });
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('data-filled');
    await userEvent.click(toggle);
    expect(screen.getByRole('searchbox')).toHaveValue('alas');
  });

  it('blur while empty collapses without stealing focus; blur with text keeps it open', async () => {
    render(
      <>
        <SearchField label="Buscar" collapsible />
        <button type="button">Otro</button>
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(screen.getByRole('searchbox')).toHaveFocus();
    await userEvent.tab(); // empty: no clear button, so Tab leaves the form
    expect(screen.getByRole('button', { name: 'Otro' })).toHaveFocus();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar' })).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    await userEvent.type(screen.getByRole('searchbox'), 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Otro' }));
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('moving focus inside the field (collapse button, clear) does not count as leaving it', async () => {
    render(<SearchField label="Buscar" collapsible />);
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    await userEvent.type(screen.getByRole('searchbox'), 'a');
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.getByRole('searchbox')).toHaveFocus();
  });

  it('a non-collapsible field keeps Escape = clear and has no toggle', async () => {
    render(<SearchField label="Buscar" />);
    await userEvent.type(screen.getByRole('searchbox'), 'x{Escape}');
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Collapse search' })).not.toBeInTheDocument();
  });

  it('reduced motion: same behaviour, no Flip', async () => {
    setReducedMotion(true);
    render(<SearchField label="Buscar" collapsible />);
    await userEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(screen.getByRole('searchbox')).toHaveFocus();
    expect(document.querySelector<HTMLElement>('.m-search')!.style.transform).toBe('');
    await userEvent.click(screen.getByRole('button', { name: 'Collapse search' }));
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buscar' })).toHaveFocus();
  });
});
