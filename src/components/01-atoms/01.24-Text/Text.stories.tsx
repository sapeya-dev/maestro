import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from './Text';

const meta = {
  title: 'Atoms/Text',
  component: Text,
  tags: ['autodocs'],
  args: { variant: 'heading', children: 'Maestro Design System' },
} satisfies Meta<typeof Text>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Heading: Story = {};
export const Body: Story = { args: { variant: 'body', children: 'Readable body typography on Maestro tokens.' } };
