import type { Meta, StoryObj } from '@storybook/react-vite';
import { Progress } from './Progress';

const meta = {
  title: 'Atoms/Progress',
  component: Progress,
  tags: ['autodocs'],
  args: { label: 'Upload progress', value: 64 },
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Determinate: Story = {};
export const Indeterminate: Story = { args: { value: undefined } };
