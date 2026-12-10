import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Pagination } from './Pagination';
import { pageSlots } from './pageSlots';

describe('pageSlots', () => {
  it('keeps first, last, current ± siblings and gaps', () => {
    expect(pageSlots(5, 3)).toEqual([1, 2, 3, 4, 5]);
    expect(pageSlots(20, 10)).toEqual([1, 'gap-start', 9, 10, 11, 'gap-end', 20]);
    expect(pageSlots(20, 1)).toEqual([1, 2, 3, 4, 5, 'gap-end', 20]);
    expect(pageSlots(20, 20)).toEqual([1, 'gap-start', 16, 17, 18, 19, 20]);
  });
});

describe('Pagination', () => {
  it('is a named nav, marks the current page and passes axe', async () => {
    const { container } = render(<Pagination count={12} defaultPage={6} />);
    expect(screen.getByRole('navigation', { name: 'Paginación' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Página 6' })).toHaveAttribute('aria-current', 'page');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('prev/next are always present, disabled at the ends; keyboard works', async () => {
    const onPageChange = vi.fn();
    render(<Pagination count={3} onPageChange={onPageChange} />);
    expect(screen.getByRole('button', { name: 'Página anterior' })).toBeDisabled();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Página 1' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole('button', { name: 'Página siguiente' })).toBeDisabled();
  });
});
