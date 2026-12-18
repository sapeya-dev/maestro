import type { Meta, StoryObj } from '@storybook/react-vite';
import { SegmentedControl } from './SegmentedControl';

const OPTIONS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
];

const meta = {
  title: 'Molecules/SegmentedControl',
  component: SegmentedControl,
  tags: ['autodocs'],
  args: {
    label: 'Time window',
    options: OPTIONS,
    defaultValue: 'week',
    type: 'single',
    block: false,
    disabled: false,
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {};

export const Multiple: Story = {
  args: {
    type: 'multiple',
    label: 'Visible series',
    defaultValue: ['day', 'month'],
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
