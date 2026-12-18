import type { Meta, StoryObj } from '@storybook/react-vite';
import { BulkBar } from './BulkBar';

const meta = {
  title: 'Molecules/BulkBar',
  component: BulkBar,
  tags: ['autodocs'],
  args: {
    count: 3,
    actions: [
      { id: 'export', label: 'Export', onSelect: () => {} },
      { id: 'delete', label: 'Delete', tone: 'danger', onSelect: () => {} },
    ],
    onClear: () => {},
  },
} satisfies Meta<typeof BulkBar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
