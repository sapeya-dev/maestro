import { useState } from 'react';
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

describe('Pagination jump-to-page (#217)', () => {
  it.each(['2abc', '1.5', '1e1', '-3', 'abc'])('ignores %j instead of jumping to a parsed page', async (text) => {
    const onPageChange = vi.fn();
    render(<Pagination count={20} defaultPage={4} showJumpTo onPageChange={onPageChange} />);
    const jump = screen.getByLabelText('Go to page');
    await userEvent.type(jump, text);
    await userEvent.keyboard('{Enter}');
    expect(onPageChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Page 4' })).toHaveAttribute('aria-current', 'page');
    expect(jump).toHaveValue(text);
  });

  it('still jumps to a whole page number and clamps one past the end', async () => {
    const onPageChange = vi.fn();
    render(<Pagination count={20} showJumpTo onPageChange={onPageChange} />);
    const jump = screen.getByLabelText('Go to page');
    await userEvent.type(jump, ' 6 {Enter}');
    expect(onPageChange).toHaveBeenLastCalledWith(6);
    expect(jump).toHaveValue('');
    await userEvent.type(jump, '99{Enter}');
    expect(onPageChange).toHaveBeenLastCalledWith(20);
  });
});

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

describe('Pagination keeps focus when a step button becomes disabled (#213)', () => {
  it('moves focus to the last page when Next becomes disabled', async () => {
    const user = userEvent.setup();
    render(<Pagination count={3} defaultPage={2} />);
    screen.getByRole('button', { name: 'Next page' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Page 3' })).toHaveFocus();
  });

  it('moves focus to the first page when Previous becomes disabled', async () => {
    const user = userEvent.setup();
    render(<Pagination count={3} defaultPage={2} />);
    screen.getByRole('button', { name: 'Previous page' }).focus();
    await user.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveFocus();
  });

  it('keeps focus on Next while it stays enabled', async () => {
    const user = userEvent.setup();
    render(<Pagination count={5} defaultPage={2} />);
    screen.getByRole('button', { name: 'Next page' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveFocus();
  });

  it('does not move focus when the page changes from a page button', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Pagination count={3} defaultPage={2} />
        <button type="button">outside</button>
      </>,
    );
    await user.click(screen.getByRole('button', { name: 'Page 3' }));
    screen.getByRole('button', { name: 'outside' }).focus();
    expect(screen.getByRole('button', { name: 'outside' })).toHaveFocus();
  });
});

describe('LoadMore keeps focus after the last batch (#214)', () => {
  function Harness() {
    const [loaded, setLoaded] = useState(20);
    return <LoadMore loaded={loaded} total={40} onLoadMore={() => setLoaded(40)} />;
  }

  it('moves focus to the summary when the focused button is removed', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveFocus();
  });

  it('does not move focus when the button was not focused', () => {
    const { rerender } = render(<LoadMore loaded={20} total={40} onLoadMore={() => undefined} />);
    rerender(<LoadMore loaded={40} total={40} onLoadMore={() => undefined} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });
});
