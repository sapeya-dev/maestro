import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chart, type ChartSeries } from './Chart';

const SERIES: ChartSeries[] = [
  {
    id: 'throughput',
    name: 'Throughput',
    data: [
      { label: 'Mon', value: 120 },
      { label: 'Tue', value: 180 },
      { label: 'Wed', value: 165 },
      { label: 'Thu', value: 210 },
      { label: 'Fri', value: 245 },
    ],
  },
  {
    id: 'baseline',
    name: 'Baseline',
    data: [
      { label: 'Mon', value: 100 },
      { label: 'Tue', value: 130 },
      { label: 'Wed', value: 140 },
      { label: 'Thu', value: 155 },
      { label: 'Fri', value: 170 },
    ],
  },
];

const meta = {
  title: 'Organisms/Chart',
  component: Chart,
  tags: ['autodocs'],
  args: {
    kind: 'bar',
    title: 'Weekly inference throughput',
    summary: 'Throughput rose steadily from 120 on Monday to 245 on Friday, staying above baseline.',
    series: SERIES,
    defaultShowTable: false,
  },
  argTypes: {
    kind: { control: 'select', options: ['bar', 'line', 'area', 'donut'] },
  },
} satisfies Meta<typeof Chart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Bar: Story = {};

export const Line: Story = {
  args: { kind: 'line' },
};

export const Area: Story = {
  args: { kind: 'area' },
};

export const Donut: Story = {
  args: {
    kind: 'donut',
    title: 'Workload split',
    series: [SERIES[0]],
  },
};

export const DataTableView: Story = {
  args: { defaultShowTable: true },
};
