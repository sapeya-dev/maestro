import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Button } from '../../01-atoms';
import { Card } from './Card';

const meta = {
  title: 'Molecules/Card',
  component: Card,
  tags: ['autodocs'],
  args: {
    eyebrow: 'Pipeline · Edge',
    title: 'Vision Inspection Line 04',
    description: 'Real-time defect detection running at 60 FPS with automated anomaly alerts.',
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    footer: <Badge tone="success">Online</Badge>,
    actions: (
      <Button size="sm" variant="outline">
        Inspect
      </Button>
    ),
  },
};

export const ClickableCard: Story = {
  args: {
    href: '#pipeline-04',
    footer: <Badge tone="info">Updated 2m ago</Badge>,
  },
};
