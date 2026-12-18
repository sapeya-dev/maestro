import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stepper } from './Stepper';

const meta = {
  title: 'Molecules/Stepper',
  component: Stepper,
  tags: ['autodocs'],
  args: {
    defaultValue: 's2',
    steps: [
      { id: 's1', label: 'Account' },
      { id: 's2', label: 'Cameras' },
      { id: 's3', label: 'Alerts' },
    ],
  },
} satisfies Meta<typeof Stepper>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
