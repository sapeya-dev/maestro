import type { Meta, StoryObj } from '@storybook/react-vite';
import { RangeSlider } from './RangeSlider';

const meta = {
  title: 'Atoms/RangeSlider',
  component: RangeSlider,
  tags: ['autodocs'],
  args: {
    label: 'Price range',
    min: 0,
    max: 1000,
    step: 10,
    minGap: 50,
    defaultValue: [200, 750],
    orientation: 'horizontal',
    disabled: false,
  },
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
} satisfies Meta<typeof RangeSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithMarks: Story = {
  args: {
    label: 'Latency budget (ms)',
    min: 0,
    max: 500,
    step: 25,
    minGap: 50,
    defaultValue: [100, 350],
    marks: [
      { value: 0, label: '0' },
      { value: 250, label: '250' },
      { value: 500, label: '500' },
    ],
  },
};

export const Vertical: Story = {
  args: {
    label: 'Gain band',
    orientation: 'vertical',
    defaultValue: [250, 700],
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
