import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge';

const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: {
    children: 'Active',
    variant: 'soft',
    tone: 'success',
  },
  argTypes: {
    variant: { control: 'select', options: ['soft', 'solid', 'outline'] },
    tone: { control: 'select', options: ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      <Badge tone="neutral" variant="soft">
        Neutral
      </Badge>
      <Badge tone="accent" variant="solid">
        Accent
      </Badge>
      <Badge tone="success" variant="soft" icon="circle-check">
        Healthy
      </Badge>
      <Badge tone="warning" variant="soft" icon="warning">
        Degraded
      </Badge>
      <Badge tone="danger" variant="outline" icon="circle-x">
        Offline
      </Badge>
      <Badge tone="info" variant="soft" icon="info">
        Beta
      </Badge>
    </div>
  ),
};
