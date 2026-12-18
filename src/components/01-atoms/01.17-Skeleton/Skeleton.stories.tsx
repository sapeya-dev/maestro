import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  args: { shape: 'text', lines: 3 },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const TextLines: Story = {};
export const Circle: Story = { args: { shape: 'circle', style: { inlineSize: 44, blockSize: 44 } } };
