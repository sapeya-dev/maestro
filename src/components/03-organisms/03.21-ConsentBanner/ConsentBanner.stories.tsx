import type { Meta, StoryObj } from '@storybook/react-vite';
import { ConsentBanner } from './ConsentBanner';

const meta = {
  title: 'Organisms/ConsentBanner',
  component: ConsentBanner,
  tags: ['autodocs'],
  args: {
    storageKey: null,
    title: 'Cookie preferences',
    description: 'Choose which optional storage categories you allow. Rejecting has equal prominence.',
  },
} satisfies Meta<typeof ConsentBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
