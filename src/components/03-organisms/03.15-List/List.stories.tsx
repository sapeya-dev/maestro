import type { Meta, StoryObj } from '@storybook/react-vite';
import { List } from './List';

interface FeedItem {
  id: string;
  title: string;
}

const ITEMS: FeedItem[] = [
  { id: '1', title: 'Line 04 online' },
  { id: '2', title: 'Model v2.1 deployed' },
  { id: '3', title: 'Nightly backup complete' },
];

const meta = {
  title: 'Organisms/List',
  component: List<FeedItem>,
  tags: ['autodocs'],
  args: {
    label: 'Activity feed',
    items: ITEMS,
    getItemId: (item) => item.id,
    renderItem: (item) => item.title,
  },
} satisfies Meta<typeof List<FeedItem>>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
