import type { Meta, StoryObj } from '@storybook/react-vite';
import { Rating } from './Rating';

const meta = {
  title: 'Molecules/Rating',
  component: Rating,
  tags: ['autodocs'],
  args: { label: 'Quality rating', defaultValue: 4 },
} satisfies Meta<typeof Rating>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
