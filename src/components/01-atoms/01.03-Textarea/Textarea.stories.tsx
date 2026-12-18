import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from './Textarea';

const meta = {
  title: 'Atoms/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  args: { label: 'Notes', defaultValue: 'Auto-growing textarea content.' },
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const WithCount: Story = { args: { showCount: true, maxLength: 200 } };
export const Invalid: Story = { args: { invalid: true, defaultValue: '' } };
