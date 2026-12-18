import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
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

export const Single: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const monthOption = canvas.getByRole('radio', { name: 'Month' });
    await userEvent.click(monthOption);
    await expect(monthOption).toHaveAttribute('aria-checked', 'true');
  },
};

export const Multiple: Story = {
  args: {
    type: 'multiple',
    label: 'Visible series',
    defaultValue: ['day', 'month'],
  },
};
