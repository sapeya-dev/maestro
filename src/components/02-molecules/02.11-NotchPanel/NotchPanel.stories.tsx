import type { Meta, StoryObj } from '@storybook/react-vite';
import { NotchSlider } from './NotchControls';
import { NotchPanel } from './NotchPanel';

const meta = {
  title: 'Molecules/NotchPanel',
  component: NotchPanel,
  tags: ['autodocs'],
  args: {
    label: 'Quick controls',
    open: true,
    children: <NotchSlider label="Volume" value={60} onValueChange={() => {}} />,
  },
  render: (args) => (
    <div style={{ position: 'relative', blockSize: 220, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
      <NotchPanel {...args} />
    </div>
  ),
} satisfies Meta<typeof NotchPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Open: Story = {};
