import type { Meta, StoryObj } from '@storybook/react-vite';
import { ImageZoom } from './ImageZoom';

const SAMPLE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#5b46c6"/></svg>',
  );

const meta = {
  title: 'Molecules/ImageZoom',
  component: ImageZoom,
  tags: ['autodocs'],
  args: { src: SAMPLE, alt: 'Sample preview' },
} satisfies Meta<typeof ImageZoom>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
