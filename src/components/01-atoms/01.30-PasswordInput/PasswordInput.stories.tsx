import type { Meta, StoryObj } from '@storybook/react-vite';
import { PasswordInput } from './PasswordInput';

const meta = {
  title: 'Atoms/PasswordInput',
  component: PasswordInput,
  tags: ['autodocs'],
  args: {
    label: 'Password',
    showStrength: true,
    rules: [
      { id: 'len', label: 'At least 8 characters', test: (v) => v.length >= 8 },
      { id: 'num', label: 'Contains a number', test: (v) => /\d/.test(v) },
    ],
  },
} satisfies Meta<typeof PasswordInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
