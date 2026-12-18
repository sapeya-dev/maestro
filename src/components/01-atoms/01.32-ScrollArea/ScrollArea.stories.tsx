import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScrollArea } from './ScrollArea';

const meta = {
  title: 'Atoms/ScrollArea',
  component: ScrollArea,
  tags: ['autodocs'],
  render: (args) => (
    <ScrollArea {...args} style={{ blockSize: 160, border: '1px solid var(--border-subtle)', padding: 12 }}>
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i} style={{ margin: '0 0 8px' }}>
          Scrollable item {i + 1}
        </p>
      ))}
    </ScrollArea>
  ),
} satisfies Meta<typeof ScrollArea>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
