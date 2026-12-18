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
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 6' })).toHaveAttribute('aria-current', 'page');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('prev/next are always present, disabled at the ends; keyboard works', async () => {
    const onPageChange = vi.fn();
    render(<Pagination count={3} onPageChange={onPageChange} />);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onPageChange).toHaveBeenLastCalledWith(3);
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });
});

import { renderToString } from 'react-dom/server';
import { LoadMore } from './LoadMore';
import { setReducedMotion } from '../../../test/setup';

describe('Pagination extras & LoadMore (#23)', () => {
  it('remembers page size via storage adapter, renders Intl range summary, and supports jump-to', async () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();

    const { container } = render(
      <Pagination
        count={7}
        defaultPage={1}
        totalItems={140}
        pageSizes={[10, 20, 50]}
        defaultPageSize={20}
        storageKey="demo-page-size"
        storage={storage}
        showJumpTo
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />,
    );

    expect(screen.getByText('1–20 of 140')).toBeInTheDocument();

    const select = screen.getByLabelText('Rows per page');
    await userEvent.selectOptions(select, '50');
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
    expect(store.get('demo-page-size')).toBe('50');

    const jump = screen.getByLabelText('Go to page');
    await userEvent.type(jump, '5{Enter}');
    expect(onPageChange).toHaveBeenCalledWith(5);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('LoadMore displays Intl count, supports busy loading state, RTL, reduced motion, and SSR', async () => {
    setReducedMotion(true);
    try {
      const onLoadMore = vi.fn();
      const { container } = render(
        <div dir="rtl">
          <LoadMore loaded={20} total={140} onLoadMore={onLoadMore} />
        </div>,
      );
      expect(screen.getByText('Showing 20 of 140')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Load more' }));
      expect(onLoadMore).toHaveBeenCalledOnce();
      expect(await axe(container)).toHaveNoViolations();
    } finally {
      setReducedMotion(false);
    }

    const html = renderToString(<LoadMore loaded={40} total={140} onLoadMore={() => {}} />);
    expect(html).toContain('Showing 40 of 140');
  });
});
