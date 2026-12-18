import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from './Avatar';
import { AvatarGroup } from './AvatarGroup';

const meta = {
  title: 'Atoms/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: { name: 'Nefer Labrada', size: 'md' },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Group: Story = {
  render: () => (
    <AvatarGroup label="Team members">
      <Avatar name="Nefer Labrada" />
      <Avatar name="Ana Gómez" />
      <Avatar name="Luis Pérez" />
    </AvatarGroup>
  ),
};
