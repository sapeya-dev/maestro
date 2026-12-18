import type { Meta, StoryObj } from '@storybook/react-vite';
import { CommandPalette } from './CommandPalette';

const meta = {
  title: 'Organisms/CommandPalette',
  component: CommandPalette,
  tags: ['autodocs'],
  args: {
    recent: ['clients'],
    commands: [
      { id: 'invoice', label: 'New invoice', group: 'Create', shortcut: ['mod', 'N'], perform: () => {} },
      { id: 'clients', label: 'Clients', group: 'Go to', perform: () => {} },
    ],
  },
} satisfies Meta<typeof CommandPalette>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
