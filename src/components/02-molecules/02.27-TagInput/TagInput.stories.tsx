import type { Meta, StoryObj } from '@storybook/react-vite';
import { TagInput } from './TagInput';

const meta = {
  title: 'Molecules/TagInput',
  component: TagInput,
  tags: ['autodocs'],
  args: { label: 'Tags', defaultValue: ['vision', 'edge'] },
} satisfies Meta<typeof TagInput>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
