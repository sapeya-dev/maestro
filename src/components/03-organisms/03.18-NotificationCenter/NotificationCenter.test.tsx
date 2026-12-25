import { render, screen } from '@testing-library/react';
import { useState } from 'react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { LocaleProvider } from '../../../i18n';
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
      <NotificationCenter items={sample} unreadCount={120} onMarkRead={onMarkRead} onMarkAllRead={onMarkAllRead} />,
    );

    expect(screen.getByText('99+')).toBeInTheDocument();
    expect(screen.getByText(/Unread:/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Mark read/ }));
    expect(onMarkRead).toHaveBeenCalledWith('1');

    await user.click(screen.getByRole('button', { name: 'Mark all read' }));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<NotificationCenter items={sample} />);
    expect(html).toContain('Build passed');
  });
  it('keeps focus inside after marking one notification as read (#196)', async () => {
    const user = userEvent.setup();
    function App() {
      const [items, setItems] = useState([
        { id: 'a', title: 'Alpha', read: false },
        { id: 'b', title: 'Beta', read: false },
        { id: 'c', title: 'Gamma', read: false },
      ]);
      return (
        <NotificationCenter
          items={items}
          onMarkRead={(id) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)))}
        />
      );
    }
    render(<App />);
    const buttons = screen.getAllByRole('button', { name: /^Mark read/ });
    buttons[1].focus();
    await user.keyboard('{Enter}');
    expect(screen.getAllByRole('button', { name: /^Mark read/ })).toHaveLength(2);
    expect(document.activeElement).not.toBe(document.body);
    expect(screen.getAllByRole('button', { name: /^Mark read/ })[1]).toHaveFocus();

    // Marking the last unread one moves focus to the previous remaining button.
    await user.keyboard('{Enter}');
    expect(screen.getAllByRole('button', { name: /^Mark read/ })).toHaveLength(1);
    expect(screen.getByRole('button', { name: /^Mark read/ })).toHaveFocus();

    // Marking the only remaining unread one leaves focus inside the notification center.
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('button', { name: /^Mark read/ })).toBeNull();
    expect(document.activeElement).not.toBe(document.body);
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveFocus();
  });

  it('keeps focus inside after marking all notifications as read (#196)', async () => {
    const user = userEvent.setup();
    const onMarkAllRead = vi.fn();
    function App() {
      const [items, setItems] = useState([
        { id: 'a', title: 'Alpha', read: false },
        { id: 'b', title: 'Beta', read: false },
      ]);
      return (
        <NotificationCenter
          items={items}
          onMarkAllRead={() => {
            onMarkAllRead();
            setItems((prev) => prev.map((i) => ({ ...i, read: true })));
          }}
        />
      );
    }
    render(<App />);
    screen.getByRole('button', { name: 'Mark all read' }).focus();
    await user.keyboard('{Enter}');
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Mark all read' })).toBeNull();
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveFocus();
  });

  it('names each "Mark read" button with its notification title (#198)', () => {
    render(
      <NotificationCenter
        items={[
          { id: '1', title: 'Invoice paid', read: false },
          { id: '2', title: 'New comment', read: false },
        ]}
        onMarkRead={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Mark read: Invoice paid' })).toHaveTextContent('Mark read');
    expect(screen.getByRole('button', { name: 'Mark read: New comment' })).toBeInTheDocument();
  });

  it('names each "Mark read" button with its notification title in Spanish (#198)', () => {
    render(
      <LocaleProvider locale="es">
        <NotificationCenter items={[{ id: '1', title: 'Factura pagada', read: false }]} onMarkRead={() => {}} />
      </LocaleProvider>,
    );
    expect(screen.getByRole('button', { name: 'Marcar como leída: Factura pagada' })).toHaveTextContent(
      'Marcar como leída',
    );
  });
});
