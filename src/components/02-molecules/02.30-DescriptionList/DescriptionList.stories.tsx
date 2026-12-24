import type { Meta, StoryObj } from '@storybook/react-vite';
import { DescriptionItem, DescriptionList } from './DescriptionList';

const INVOICE = [
  { id: 'client', term: 'Cliente', description: 'Clínica Arce S.L.P.' },
  { id: 'number', term: 'Número', description: 'F2026-000022', numeric: true },
  { id: 'date', term: 'Fecha', description: '24/12/2026' },
  { id: 'base', term: 'Base imponible', description: '1.000,00 €', numeric: true },
  { id: 'vat', term: 'IVA (21 %)', description: '210,00 €', numeric: true },
  { id: 'total', term: 'Total', description: '1.210,00 €', numeric: true },
  { id: 'notes', term: 'Notas' },
];

const meta = {
  title: 'Molecules/DescriptionList',
  component: DescriptionList,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Label/value pairs for record detail views (invoices, receipts, stock items, settings). Semantic dl/dt/dd. ' +
          'Layouts: rows, stacked, inline; rows and inline stack in narrow containers. Not for multi-column tabular data (use Table or DataGrid). Motion: none.',
      },
    },
  },
  args: { items: INVOICE, 'aria-label': 'Factura F2026-000022' },
} satisfies Meta<typeof DescriptionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Rows: Story = {};
export const RowsWithDividers: Story = { args: { dividers: true } };
export const Stacked: Story = { args: { layout: 'stacked' } };
export const Inline: Story = { args: { layout: 'inline' } };
export const CustomPlaceholder: Story = { args: { emptyPlaceholder: 'Sin datos', dividers: true } };
export const NarrowContainer: Story = {
  render: (args) => (
    <div style={{ inlineSize: '18rem' }}>
      <DescriptionList {...args} />
    </div>
  ),
};
export const WithChildren: Story = {
  args: { items: undefined, dividers: true },
  render: (args) => (
    <DescriptionList {...args}>
      <DescriptionItem term="Estado" description="Aceptada" />
      <DescriptionItem term="Huella" description="A1B2C3D4" numeric />
      <DescriptionItem term="Anterior" />
    </DescriptionList>
  ),
};
export const Densities: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-5)' }}>
      <DescriptionList {...args} density="compact" />
      <DescriptionList {...args} density="comfortable" />
      <DescriptionList {...args} density="spacious" />
    </div>
  ),
};
