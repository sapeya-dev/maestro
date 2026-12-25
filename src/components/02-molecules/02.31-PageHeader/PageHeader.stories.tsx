import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { PageHeader } from './PageHeader';

const meta = {
  title: 'Molecules/PageHeader',
  component: PageHeader,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Top of a list or detail screen: optional eyebrow, title, one line of purpose, actions at the inline end, and tabs or filters below. Actions stack under the title in narrow containers. Motion: none.',
      },
    },
  },
  args: {
    title: 'Facturas',
    description: 'Emite, envía y consulta las facturas de la empresa.',
    actions: (
      <>
        <Button variant="outline">Exportar</Button>
        <Button>Nueva factura</Button>
      </>
    ),
  },
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithEyebrowAndFilters: Story = {
  args: {
    eyebrow: <span>Ventas / Facturas</span>,
    children: <div>Todas · Borradores · Emitidas · Cobradas</div>,
  },
};
export const TitleOnly: Story = { args: { description: undefined, actions: undefined } };
export const HeadingLevel2: Story = { args: { headingLevel: 2 } };
export const NarrowContainer: Story = {
  render: (args) => (
    <div style={{ inlineSize: '20rem' }}>
      <PageHeader {...args} />
    </div>
  ),
};
export const RightToLeft: Story = {
  args: { title: 'الفواتير', description: 'إصدار الفواتير والاطلاع عليها.' },
  render: (args) => (
    <div dir="rtl">
      <PageHeader {...args} />
    </div>
  ),
};
