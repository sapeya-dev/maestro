import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sidebar } from './Sidebar';

const meta = {
  title: 'Organisms/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  args: {
    label: 'Workspace navigation',
    current: 'overview',
    sections: [
      {
        id: 'main',
        label: 'General',
        items: [
          { id: 'overview', label: 'Overview', icon: 'home', href: '#overview' },
          { id: 'settings', label: 'Settings', icon: 'settings', href: '#settings' },
        ],
      },
    ],
  },
} satisfies Meta<typeof Sidebar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
