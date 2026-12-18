import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from '../../01-atoms';
import { View, ViewStack } from './ViewStack';

const meta = {
  title: 'Molecules/ViewStack',
  component: ViewStack,
  tags: ['autodocs'],
  args: { active: 'list' },
  render: (args) => (
    <ViewStack {...args}>
      <View id="list">
        <Text variant="body-sm">List view content</Text>
      </View>
      <View id="detail">
        <Text variant="body-sm">Detail view content</Text>
      </View>
    </ViewStack>
  ),
} satisfies Meta<typeof ViewStack>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
