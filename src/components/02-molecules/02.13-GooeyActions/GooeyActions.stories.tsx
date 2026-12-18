import type { Meta, StoryObj } from '@storybook/react-vite';
import { GooeyActions } from './GooeyActions';

const meta = {
  title: 'Molecules/GooeyActions',
  component: GooeyActions,
  tags: ['autodocs'],
  args: {
    label: 'Create',
    direction: 'end',
    actions: [
      { id: 'doc', label: 'Document', icon: 'file' },
      { id: 'img', label: 'Image', icon: 'image' },
    ],
  },
} satisfies Meta<typeof GooeyActions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
