import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Text } from '../../01-atoms';
import { Popover } from './Popover';

const meta = {
  title: 'Molecules/Popover',
  component: Popover,
  tags: ['autodocs'],
  args: {
    trigger: <Button variant="outline">Open popover</Button>,
    children: <Text variant="body-sm">Anchored popover details.</Text>,
  },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
