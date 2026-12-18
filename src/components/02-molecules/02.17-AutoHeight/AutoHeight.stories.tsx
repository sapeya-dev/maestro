import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from '../../01-atoms';
import { AutoHeight } from './AutoHeight';

const meta = {
  title: 'Molecules/AutoHeight',
  component: AutoHeight,
  tags: ['autodocs'],
  args: { children: <Text variant="body-sm">Smoothly animates height changes.</Text> },
} satisfies Meta<typeof AutoHeight>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
