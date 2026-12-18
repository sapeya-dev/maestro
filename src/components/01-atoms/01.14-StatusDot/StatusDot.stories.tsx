import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusDot } from './StatusDot';

const meta = {
  title: 'Atoms/StatusDot',
  component: StatusDot,
  tags: ['autodocs'],
  args: { status: 'active', label: 'Active' },
} satisfies Meta<typeof StatusDot>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Active: Story = {};
export const Pending: Story = { args: { status: 'pending', label: 'Pending' } };
export const Offline: Story = { args: { status: 'offline', label: 'Offline' } };
