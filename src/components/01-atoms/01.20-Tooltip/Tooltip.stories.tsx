import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../01.01-Button/Button';
import { Tooltip } from './Tooltip';

const meta = {
  title: 'Atoms/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: { content: 'Save changes', children: <Button variant="outline">Hover me</Button> },
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
