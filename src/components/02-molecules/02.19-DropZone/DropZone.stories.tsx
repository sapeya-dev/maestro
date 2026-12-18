import type { Meta, StoryObj } from '@storybook/react-vite';
import { DropZone } from './DropZone';

const meta = {
  title: 'Molecules/DropZone',
  component: DropZone,
  tags: ['autodocs'],
  args: { label: 'Drop files to upload' },
} satisfies Meta<typeof DropZone>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
