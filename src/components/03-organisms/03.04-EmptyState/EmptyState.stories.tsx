import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../01-atoms';
import { EmptyState } from './EmptyState';

const meta = {
  title: 'Organisms/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    title: 'No pipelines yet',
    description: 'Create your first vision pipeline to start monitoring.',
    action: <Button>Create pipeline</Button>,
  },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
