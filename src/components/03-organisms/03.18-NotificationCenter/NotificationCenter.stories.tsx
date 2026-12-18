import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { NotificationCenter, type NotificationCenterProps, type NotificationItem } from './NotificationCenter';

const INITIAL_ITEMS: NotificationItem[] = [
  {
    id: 'n1',
    group: 'Today',
    title: 'Model drift alert on Line 04',
    description: 'Confidence dropped 4.2% over the last hour.',
    read: false,
    timestamp: '5m ago',
  },
  {
    id: 'n2',
    group: 'Today',
    title: 'Release v0.1.0 ready for review',
    read: false,
    timestamp: '1h ago',
  },
  {
    id: 'n3',
    group: 'Yesterday',
    title: 'Weekly backup completed',
    read: true,
    timestamp: 'Yesterday',
  },
];

function InteractiveDemo(args: NotificationCenterProps) {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_ITEMS);
  return (
    <NotificationCenter
      {...args}
      items={items}
      onMarkRead={(id) => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, read: true } : it)))}
      onMarkAllRead={() => setItems((prev) => prev.map((it) => ({ ...it, read: true })))}
    />
  );
}

const meta = {
  title: 'Organisms/NotificationCenter',
  component: NotificationCenter,
  tags: ['autodocs'],
  args: {
    title: 'Notifications',
    items: INITIAL_ITEMS,
  },
} satisfies Meta<typeof NotificationCenter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  render: (args) => <InteractiveDemo {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const markAll = canvas.getByRole('button', { name: /Mark all/i });
    await userEvent.click(markAll);
    await expect(canvas.queryByRole('button', { name: /Mark all/i })).toBeNull();
  },
};

export const Empty: Story = {
  args: { items: [], emptyMessage: 'All caught up.' },
};
