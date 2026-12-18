import type { Meta, StoryObj } from '@storybook/react-vite';
import { Surface } from './Surface';

const meta = {
  title: 'Atoms/Surface',
  component: Surface,
  tags: ['autodocs'],
  args: { variant: 'raised', padding: 'md', children: 'Token-backed surface container.' },
} satisfies Meta<typeof Surface>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Raised: Story = {};
