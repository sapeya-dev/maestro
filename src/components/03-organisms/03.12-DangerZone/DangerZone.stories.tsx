import type { Meta, StoryObj } from '@storybook/react-vite';
import { DangerZone } from './DangerZone';

const meta = {
  title: 'Organisms/DangerZone',
  component: DangerZone,
  tags: ['autodocs'],
  args: {
    title: 'Delete workspace',
    description: 'This permanently deletes all projects and telemetry.',
    actionLabel: 'Delete workspace',
    onConfirm: () => {},
  },
} satisfies Meta<typeof DangerZone>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
