import type { Meta, StoryObj } from '@storybook/react-vite';
import { SwipeRow } from './Gestures';

const meta = {
  title: 'Organisms/SwipeRow',
  component: SwipeRow,
  tags: ['autodocs'],
  args: {
    actionLabel: 'Archive',
    onAction: () => {},
    children: <div style={{ padding: 12 }}>Swipeable notification item</div>,
  },
} satisfies Meta<typeof SwipeRow>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
