import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScrollMeter } from './ScrollMeter';

const meta = {
  title: 'Atoms/ScrollMeter',
  component: ScrollMeter,
  tags: ['autodocs'],
  render: (args) => (
    <div
      style={{
        position: 'relative',
        blockSize: 160,
        overflowY: 'auto',
        border: '1px solid var(--border-subtle)',
        padding: 12,
      }}
    >
      <ScrollMeter {...args} />
      {Array.from({ length: 14 }, (_, i) => (
        <p key={i} style={{ margin: '0 0 8px' }}>
          Scrollable line {i + 1}
        </p>
      ))}
    </div>
  ),
} satisfies Meta<typeof ScrollMeter>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Sticky: Story = {};
