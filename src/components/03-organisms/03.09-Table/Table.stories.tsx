import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '../../01-atoms';
import { Table, type TableColumn } from './Table';

interface NodeRow {
  id: string;
  name: string;
  region: string;
  latencyMs: number;
  status: 'online' | 'degraded';
}

const COLUMNS: TableColumn<NodeRow>[] = [
  { id: 'name', header: 'Node', sortable: true, sortValue: (r) => r.name, cell: (r) => r.name },
  { id: 'region', header: 'Region', sortable: true, sortValue: (r) => r.region, cell: (r) => r.region },
  {
    id: 'latency',
    header: 'Latency',
    unit: 'ms',
    numeric: true,
    sortable: true,
    sortValue: (r) => r.latencyMs,
    cell: (r) => r.latencyMs,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (r) => <Badge tone={r.status === 'online' ? 'success' : 'warning'}>{r.status}</Badge>,
  },
];

const ROWS: NodeRow[] = [
  { id: '1', name: 'edge-mad-01', region: 'eu-west', latencyMs: 14, status: 'online' },
  { id: '2', name: 'edge-cor-02', region: 'eu-west', latencyMs: 9, status: 'online' },
  { id: '3', name: 'edge-fra-03', region: 'eu-central', latencyMs: 42, status: 'degraded' },
];

const meta = {
  title: 'Organisms/Table',
  component: Table<NodeRow>,
  tags: ['autodocs'],
  args: {
    label: 'Edge nodes',
    title: 'Edge nodes',
    columns: COLUMNS,
    rows: ROWS,
    getRowId: (r) => r.id,
  },
} satisfies Meta<typeof Table<NodeRow>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: { rows: [], status: 'empty' },
};
