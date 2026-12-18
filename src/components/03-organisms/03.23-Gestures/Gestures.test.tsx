import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { PullToRefresh, SwipeRow } from './Gestures';

describe('Gestures (#52)', () => {
  it('SwipeRow provides button alternative, Undo flow and passes axe', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onUndo = vi.fn();

    const { container } = render(
      <SwipeRow actionLabel="Archive" onAction={onAction} onUndo={onUndo}>
        <span>Invoice #104</span>
      </SwipeRow>,
    );

    await user.click(screen.getByRole('button', { name: 'Archive' }));
    expect(onAction).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('PullToRefresh provides accessible Refresh button alternative and passes axe', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const { container } = render(
      <PullToRefresh onRefresh={onRefresh}>
        <p>Feed items</p>
      </PullToRefresh>,
    );

    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(
      <PullToRefresh onRefresh={() => undefined}>
        <SwipeRow actionLabel="Archive" onAction={() => undefined}>
          Row
        </SwipeRow>
      </PullToRefresh>,
    );
    expect(html).toContain('m-swipe-row');
  });
});
