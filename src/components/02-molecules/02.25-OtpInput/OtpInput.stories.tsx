import type { Meta, StoryObj } from '@storybook/react-vite';
import { OtpInput } from './OtpInput';

const meta = {
  title: 'Molecules/OtpInput',
  component: OtpInput,
  tags: ['autodocs'],
  args: { label: 'Verification code', length: 6 },
} satisfies Meta<typeof OtpInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
