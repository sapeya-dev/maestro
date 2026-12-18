import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar } from './Calendar';

const meta = {
  title: 'Organisms/Calendar',
  component: Calendar,
  tags: ['autodocs'],
  args: {
    today: { year: 2026, month: 3, day: 15 },
    events: [{ date: { year: 2026, month: 3, day: 15 }, label: 'Release' }],
  },
} satisfies Meta<typeof Calendar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
