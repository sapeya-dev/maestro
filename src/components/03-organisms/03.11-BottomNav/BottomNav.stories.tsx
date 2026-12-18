import type { Meta, StoryObj } from '@storybook/react-vite';
import { BottomNav } from './BottomNav';

const meta = {
  title: 'Organisms/BottomNav',
  component: BottomNav,
  tags: ['autodocs'],
  args: {
    label: 'Primary',
    defaultValue: 'home',
    items: [
      { id: 'home', label: 'Home', icon: 'home', href: '#home' },
      { id: 'search', label: 'Search', icon: 'search', href: '#search', badge: 3 },
      { id: 'user', label: 'Account', icon: 'user', href: '#account' },
    ],
  },
} satisfies Meta<typeof BottomNav>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
