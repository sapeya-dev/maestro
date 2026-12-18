import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../01-atoms';
import { Alert } from './Alert';

const meta = {
  title: 'Molecules/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    title: 'Scheduled maintenance',
    children: 'Telemetry ingestion will pause for 5 minutes at 02:00 CET.',
    tone: 'info',
    variant: 'inline',
    dismissible: true,
  },
  argTypes: {
    tone: { control: 'select', options: ['neutral', 'accent', 'success', 'warning', 'danger', 'info'] },
    variant: { control: 'select', options: ['inline', 'banner'] },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <Alert tone="success" title="Deployment complete">
        All nodes passed health checks.
      </Alert>
      <Alert tone="warning" title="High memory pressure">
        Worker pool reached 85% utilization.
      </Alert>
      <Alert
        tone="danger"
        title="Connection lost"
        action={
          <Button size="sm" variant="outline">
            Retry
          </Button>
        }
      >
        Unable to reach the gateway service.
      </Alert>
    </div>
  ),
};
