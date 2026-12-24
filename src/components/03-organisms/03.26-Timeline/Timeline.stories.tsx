import type { Meta, StoryObj } from '@storybook/react-vite';
import { Timeline } from './Timeline';

const HISTORY = [
  {
    id: '1',
    title: 'Factura creada',
    description: 'Borrador F2026-000022',
    time: '24/12/2026 09:10',
    dateTime: '2026-12-24T09:10:00',
  },
  {
    id: '2',
    title: 'Factura emitida',
    description: 'Clínica Arce S.L.P. · 1.210,00 €',
    time: '24/12/2026 10:32',
    dateTime: '2026-12-24T10:32:00',
    tone: 'success' as const,
  },
  {
    id: '3',
    title: 'Enviada a AEAT',
    description: 'Registro VERI*FACTU aceptado',
    time: '24/12/2026 10:33',
    dateTime: '2026-12-24T10:33:00',
    tone: 'info' as const,
    state: 'current' as const,
  },
  { id: '4', title: 'Cobro registrado', tone: 'neutral' as const, state: 'pending' as const },
];

const meta = {
  title: 'Organisms/Timeline',
  component: Timeline,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Activity history, document status history and audit trails. Ordered list with markers (tone plus icon or text, never colour alone), connectors and time elements. Use List for plain feeds. Motion: none.',
      },
    },
  },
  args: { label: 'Historial de la factura', items: HISTORY },
} satisfies Meta<typeof Timeline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Tones: Story = {
  args: {
    items: [
      { id: 'a', title: 'Neutral', tone: 'neutral' },
      { id: 'b', title: 'Accent', tone: 'accent' },
      { id: 'c', title: 'Success', tone: 'success' },
      { id: 'd', title: 'Warning', description: 'Revisar el registro', tone: 'warning' },
      { id: 'e', title: 'Error', description: 'AEAT rechazó el registro', tone: 'danger' },
      { id: 'f', title: 'Info', tone: 'info' },
    ],
  },
};
export const TextMarkers: Story = {
  args: {
    items: [
      { id: '1', title: 'Alta', marker: '1', tone: 'accent' },
      { id: '2', title: 'Revisión', marker: '2', tone: 'accent', state: 'current' },
      { id: '3', title: 'Cierre', marker: '3', state: 'pending' },
    ],
  },
};
export const Empty: Story = { args: { items: [], empty: 'Sin actividad todavía' } };
export const Densities: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--space-5)', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      <Timeline {...args} density="compact" />
      <Timeline {...args} density="comfortable" />
      <Timeline {...args} density="spacious" />
    </div>
  ),
};
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Timeline {...args} />
    </div>
  ),
};
