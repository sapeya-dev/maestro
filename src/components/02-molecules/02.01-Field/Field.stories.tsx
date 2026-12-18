import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../../01-atoms';
import { Field } from './Field';

const meta = {
  title: 'Molecules/Field',
  component: Field,
  tags: ['autodocs'],
  args: {
    hint: 'We send receipts here.',
    children: <Input label="Email" type="email" />,
  },
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
