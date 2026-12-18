import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Text } from '../../01-atoms';
import { Sheet } from './Sheet';

const meta = {
  title: 'Organisms/Sheet',
  component: Sheet,
  tags: ['autodocs'],
  args: {
    trigger: <Button>Open filters</Button>,
    title: 'Filters',
    side: 'bottom',
    children: <Text variant="body-sm">Show active pipelines only.</Text>,
  },
} satisfies Meta<typeof Sheet>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
