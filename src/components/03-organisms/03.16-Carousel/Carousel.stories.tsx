import type { Meta, StoryObj } from '@storybook/react-vite';
import { Carousel } from './Carousel';

const SLIDES = [
  {
    id: 's1',
    label: 'Tokens',
    content: <div style={{ padding: 24 }}>Single-source CSS tokens with nested light and dark themes.</div>,
  },
  {
    id: 's2',
    label: 'Motion',
    content: <div style={{ padding: 24 }}>GSAP choreography with full reduced-motion and data-motion support.</div>,
  },
  {
    id: 's3',
    label: 'Accessibility',
    content: <div style={{ padding: 24 }}>APG keyboard navigation, 44px hit targets, and WCAG 2.1 AA contrast.</div>,
  },
];

const meta = {
  title: 'Organisms/Carousel',
  component: Carousel,
  tags: ['autodocs'],
  args: {
    label: 'Maestro highlights',
    slides: SLIDES,
  },
} satisfies Meta<typeof Carousel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAutoPlay: Story = {
  args: { autoPlayMs: 5000 },
};
