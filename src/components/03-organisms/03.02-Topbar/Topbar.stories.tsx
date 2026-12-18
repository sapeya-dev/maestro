import type { Meta, StoryObj } from '@storybook/react-vite';
import { Topbar } from './Topbar';

const meta = {
  title: 'Organisms/Topbar',
  component: Topbar,
  tags: ['autodocs'],
  args: {
    label: 'Primary navigation',
    brand: { label: 'Maestro', href: '#', icon: 'compass' },
    current: 'home',
    items: [
      { id: 'home', label: 'Home', href: '#home' },
      { id: 'docs', label: 'Docs', href: '#docs' },
    ],
  },
} satisfies Meta<typeof Topbar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
