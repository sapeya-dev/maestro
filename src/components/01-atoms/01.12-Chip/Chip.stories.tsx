import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chip } from './Chip';

const meta = {
  title: 'Atoms/Chip',
  component: Chip,
  tags: ['autodocs'],
  args: { children: 'Favorites', icon: 'star' },
} satisfies Meta<typeof Chip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Toggle: Story = { args: { defaultSelected: true } };
export const Removable: Story = { args: { onRemove: () => {}, tone: 'info', children: 'Design' } };
