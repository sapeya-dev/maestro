import type { Meta, StoryObj } from '@storybook/react-vite';
import { TextReveal } from './TextReveal';

const meta = {
  title: 'Atoms/TextReveal',
  component: TextReveal,
  tags: ['autodocs'],
  args: { lines: ['First revealed line', 'Second revealed line'] },
} satisfies Meta<typeof TextReveal>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
