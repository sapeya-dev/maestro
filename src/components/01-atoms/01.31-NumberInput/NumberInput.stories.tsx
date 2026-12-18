import type { Meta, StoryObj } from '@storybook/react-vite';
import { NumberInput } from './NumberInput';

const meta = {
  title: 'Atoms/NumberInput',
  component: NumberInput,
  tags: ['autodocs'],
  args: { label: 'Amount', variant: 'currency', currency: 'EUR', defaultValue: 1250.5, step: 10 },
} satisfies Meta<typeof NumberInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Currency: Story = {};
