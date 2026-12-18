import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Switch } from '../../01-atoms';
import { SettingsPage } from './SettingsPage';

const meta = {
  title: 'Organisms/SettingsPage',
  component: SettingsPage,
  tags: ['autodocs'],
  args: {
    title: 'Workspace settings',
    savedMessage: 'Saved',
    basics: [
      {
        id: 'telemetry',
        label: 'Anonymous diagnostics',
        description: 'Share crash traces to help diagnose failures.',
        control: <Switch aria-label="Anonymous diagnostics" defaultChecked />,
      },
      {
        id: 'alerts',
        label: 'Incident email alerts',
        description: 'Notify operators when a pipeline drops offline.',
        control: <Switch aria-label="Incident email alerts" defaultChecked />,
      },
    ],
    advanced: [
      {
        id: 'strict-csp',
        label: 'Strict CSP headers',
        description: 'Enforce nonce-only script execution on embedded views.',
        control: <Switch aria-label="Strict CSP headers" />,
      },
      {
        id: 'retention',
        label: 'Extended audit log retention',
        description: 'Keep immutable logs for 365 days.',
        control: <Switch aria-label="Extended audit log retention" />,
      },
    ],
    dangerZone: (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <span>Permanently delete this workspace and all telemetry history.</span>
        <Button tone="danger" variant="outline">
          Delete workspace
        </Button>
      </div>
    ),
  },
} satisfies Meta<typeof SettingsPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
