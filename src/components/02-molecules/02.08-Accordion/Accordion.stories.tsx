import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion } from './Accordion';

const meta = {
  title: 'Molecules/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  args: {
    items: [
      { id: 'a', title: 'Tokens', content: 'Single-source CSS custom properties.' },
      { id: 'b', title: 'Motion', content: 'GSAP choreography respecting reduced motion.' },
    ],
    defaultOpen: ['a'],
  },
} satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
