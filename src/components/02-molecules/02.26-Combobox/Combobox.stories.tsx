import type { Meta, StoryObj } from '@storybook/react-vite';
import { Combobox } from './Combobox';

const meta = {
  title: 'Molecules/Combobox',
  component: Combobox,
  tags: ['autodocs'],
  args: {
    label: 'Country',
    options: [
      { value: 'es', label: 'Spain' },
      { value: 'pt', label: 'Portugal' },
      { value: 'fr', label: 'France' },
    ],
  },
} satisfies Meta<typeof Combobox>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
