import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { ReorderList, type ReorderItem } from './ReorderList';

const INITIAL: ReorderItem[] = [
  { id: '1', label: 'Camera intake' },
  { id: '2', label: 'Object detection' },
  { id: '3', label: 'Alert dispatch' },
];

function ReorderDemo() {
  const [items, setItems] = useState(INITIAL);
  return <ReorderList label="Pipeline stages" items={items} onReorder={setItems} renderItem={(item) => item.label} />;
}

const meta = {
  title: 'Organisms/ReorderList',
  component: ReorderList,
  tags: ['autodocs'],
  args: {
    label: 'Pipeline stages',
    items: INITIAL,
    onReorder: () => {},
    renderItem: (item) => item.label,
  },
  render: () => <ReorderDemo />,
} satisfies Meta<typeof ReorderList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
