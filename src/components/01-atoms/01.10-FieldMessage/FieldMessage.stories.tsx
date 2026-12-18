import type { Meta, StoryObj } from '@storybook/react-vite';
import { FieldMessage } from './FieldMessage';

const meta = {
  title: 'Atoms/FieldMessage',
  component: FieldMessage,
  tags: ['autodocs'],
  args: { id: 'msg-demo', tone: 'info', children: 'Used for invoice receipts.' },
} satisfies Meta<typeof FieldMessage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Info: Story = {};
export const Danger: Story = { args: { tone: 'danger', children: 'Enter a valid email address.' } };
export const Success: Story = { args: { tone: 'success', children: 'Looks good.' } };
