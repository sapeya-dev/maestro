import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../01-atoms';
import { toast } from './store';
import { Toaster } from './Toast';

const meta = {
  title: 'Molecules/Toaster',
  component: Toaster,
  tags: ['autodocs'],
  render: (args) => (
    <div>
      <Button onClick={() => toast('Changes were persisted.', { tone: 'success' })}>Trigger toast</Button>
      <Toaster {...args} />
    </div>
  ),
} satisfies Meta<typeof Toaster>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
