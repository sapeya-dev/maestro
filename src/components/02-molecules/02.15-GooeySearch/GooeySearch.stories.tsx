import type { Meta, StoryObj } from '@storybook/react-vite';
import { GooeySearch } from './GooeySearch';

const meta = {
  title: 'Molecules/GooeySearch',
  component: GooeySearch,
  tags: ['autodocs'],
  args: { label: 'Search workspace' },
} satisfies Meta<typeof GooeySearch>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
