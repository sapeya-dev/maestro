import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, IconButton } from '../../01-atoms';
import { Toolbar, ToolbarSeparator } from './Toolbar';

const meta = {
  title: 'Organisms/Toolbar',
  component: Toolbar,
  tags: ['autodocs'],
  args: {
    label: 'Formatting',
    children: (
      <>
        <Button variant="ghost">Bold</Button>
        <Button variant="ghost">Italic</Button>
        <ToolbarSeparator />
        <IconButton icon="plus" label="Add" />
      </>
    ),
  },
} satisfies Meta<typeof Toolbar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
