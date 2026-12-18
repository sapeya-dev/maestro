import type { Meta, StoryObj } from '@storybook/react-vite';
import { LoadMore } from './LoadMore';
import { Pagination } from './Pagination';

const meta = {
  title: 'Molecules/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: { count: 10, defaultPage: 3 },
} satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const LoadMorePattern: Story = {
  render: () => <LoadMore loaded={20} total={64} onLoadMore={() => {}} />,
};
