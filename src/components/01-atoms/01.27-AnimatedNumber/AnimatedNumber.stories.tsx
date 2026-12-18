import type { Meta, StoryObj } from '@storybook/react-vite';
import { AnimatedNumber } from './AnimatedNumber';

const meta = {
  title: 'Atoms/AnimatedNumber',
  component: AnimatedNumber,
  tags: ['autodocs'],
  args: { value: 6578, locale: 'es-ES', format: { style: 'currency', currency: 'EUR' } },
} satisfies Meta<typeof AnimatedNumber>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Currency: Story = {};
