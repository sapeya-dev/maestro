import type { Meta, StoryObj } from '@storybook/react-vite';
import { OnboardingChecklist } from './Onboarding';

const meta = {
  title: 'Organisms/OnboardingChecklist',
  component: OnboardingChecklist,
  tags: ['autodocs'],
  args: {
    title: 'Workspace setup',
    storageKey: null,
    tasks: [
      { id: 't1', label: 'Create organization account', done: true, durationLabel: 'Done' },
      { id: 't2', label: 'Connect first edge camera', durationLabel: '2 min' },
      { id: 't3', label: 'Configure anomaly alert channel', durationLabel: '1 min' },
    ],
  },
} satisfies Meta<typeof OnboardingChecklist>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EndowedProgress: Story = {};
