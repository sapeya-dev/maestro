import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { NotificationCenter, type NotificationItem } from './NotificationCenter';

const sample: NotificationItem[] = [
  { id: '1', title: 'Build passed', description: 'main #142', group: 'Today', read: false },
  { id: '2', title: 'Review requested', group: 'Earlier', read: true },
];

describe('NotificationCenter (#46)', () => {
  it('caps unread count at 99+ and handles mark read / mark all read', async () => {
    const user = userEvent.setup();
    const onMarkRead = vi.fn();
    const onMarkAllRead = vi.fn();

    const { container } = render(
      <NotificationCenter
        items={sample}
        unreadCount={120}
        onMarkRead={onMarkRead}
        onMarkAllRead={onMarkAllRead}
      />,
    );

    expect(screen.getByText('99+')).toBeInTheDocument();
    expect(screen.getByText(/Unread:/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mark read' }));
    expect(onMarkRead).toHaveBeenCalledWith('1');

    await user.click(screen.getByRole('button', { name: 'Mark all read' }));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<NotificationCenter items={sample} />);
    expect(html).toContain('Build passed');
  });
});
