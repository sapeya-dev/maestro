import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from './Select';

const OPTIONS = [
  { value: 'es', label: 'Spain (EUR)' },
  { value: 'uk', label: 'United Kingdom (GBP)' },
  { value: 'us', label: 'United States (USD)' },
  { value: 'jp', label: 'Japan (JPY)', disabled: true },
];

const meta = {
  title: 'Atoms/Select',
  component: Select,
  tags: ['autodocs'],
  args: {
    label: 'Region',
    options: OPTIONS,
    defaultValue: 'es',
    disabled: false,
    invalid: false,
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Searchable: Story = {
  args: { searchable: true, label: 'Searchable region' },
};

export const Invalid: Story = {
  args: { invalid: true, defaultValue: null },
};

export const Disabled: Story = {
  args: { disabled: true },
};
