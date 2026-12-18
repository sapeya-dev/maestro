import type { Meta, StoryObj } from '@storybook/react-vite';
import { StateBoundary } from './StateBoundary';

const meta = {
  title: 'Organisms/StateBoundary',
  component: StateBoundary,
  tags: ['autodocs'],
  args: {
    status: 'empty',
    title: 'No invoices found',
  },
} satisfies Meta<typeof StateBoundary>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Empty: Story = {};
export const Loading: Story = { args: { status: 'loading' } };
export const Ready: Story = { args: { status: 'ready', children: 'Loaded content' } };
