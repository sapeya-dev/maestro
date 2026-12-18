import type { Meta, StoryObj } from '@storybook/react-vite';
import { GooeyMorph } from './GooeyMorph';

const meta = {
  title: 'Molecules/GooeyMorph',
  component: GooeyMorph,
  tags: ['autodocs'],
  args: {
    label: 'Quick mode',
    options: [
      { value: 'light', label: 'Light', icon: 'sun' },
      { value: 'dark', label: 'Dark', icon: 'moon' },
    ],
  },
} satisfies Meta<typeof GooeyMorph>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
