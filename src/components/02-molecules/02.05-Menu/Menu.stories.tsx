import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../01-atoms';
import { Menu } from './Menu';

const meta = {
  title: 'Molecules/Menu',
  component: Menu,
  tags: ['autodocs'],
  args: {
    trigger: <Button variant="outline">Actions</Button>,
    items: [
      { id: 'edit', label: 'Edit', onSelect: () => {} },
      { id: 'dup', label: 'Duplicate', onSelect: () => {} },
      { id: 'del', label: 'Delete', tone: 'danger', onSelect: () => {} },
    ],
  },
} satisfies Meta<typeof Menu>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
