import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextSwap } from './TextSwap';

const meta = {
  title: 'Atoms/TextSwap',
  component: TextSwap,
  tags: ['autodocs'],
  args: { value: 'Transaction completed', live: true },
} satisfies Meta<typeof TextSwap>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
