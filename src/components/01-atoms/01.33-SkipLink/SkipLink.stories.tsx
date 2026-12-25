import type { Meta, StoryObj } from '@storybook/react-vite';
import { SkipLink } from './SkipLink';

const meta = {
  title: 'Atoms/SkipLink',
  component: SkipLink,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Link to the main content that stays visually hidden until it receives keyboard focus (WCAG 2.4.1). Put it first in the tab order; the target should be focusable (tabIndex={-1}). AppShell renders one by default. Press Tab in the canvas to reveal it. Motion: none.',
      },
    },
  },
  args: { href: '#content', children: 'Skip to content' },
} satisfies Meta<typeof SkipLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div>
      <SkipLink {...args} />
      <nav aria-label="Sections">
        <a href="#overview">Overview</a>
      </nav>
      <main id="content" tabIndex={-1}>
        <p>Main content</p>
      </main>
    </div>
  ),
};
export const Spanish: Story = { args: { children: 'Saltar al contenido' } };
export const RightToLeft: Story = {
  args: { children: 'تخطي إلى المحتوى' },
  render: (args) => (
    <div dir="rtl">
      <SkipLink {...args} />
      <main id="content" tabIndex={-1}>
        المحتوى
      </main>
    </div>
  ),
};
