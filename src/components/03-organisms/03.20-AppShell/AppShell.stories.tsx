import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppShell } from './AppShell';

const meta = {
  title: 'Organisms/AppShell',
  component: AppShell,
  tags: ['autodocs'],
  args: {
    header: <div style={{ padding: '12px 16px', fontWeight: 600 }}>Maestro Console</div>,
    sidebarLabel: 'Primary navigation',
    sidebar: (
      <ul style={{ listStyle: 'none', margin: 0, padding: 12, display: 'grid', gap: 8 }}>
        <li>Overview</li>
        <li>Pipelines</li>
        <li>Settings</li>
      </ul>
    ),
    children: <div style={{ padding: 24 }}>Main workspace content area.</div>,
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ExpandedSidebar: Story = {};

export const CollapsedSidebar: Story = {
  args: { defaultSidebarCollapsed: true },
};
