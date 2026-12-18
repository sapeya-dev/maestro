import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { DataGrid, type DataGridColumn } from './DataGrid';

interface DeviceRow {
  id: string;
  hostname: string;
  plant: string;
  fps: number;
  status: string;
}

const COLUMNS: DataGridColumn<DeviceRow>[] = [
  { id: 'hostname', header: 'Hostname', pinned: true, sortable: true, filterable: true, accessor: (r) => r.hostname },
  { id: 'plant', header: 'Plant', sortable: true, filterable: true, accessor: (r) => r.plant },
  { id: 'fps', header: 'FPS', numeric: true, sortable: true, accessor: (r) => r.fps },
  { id: 'status', header: 'Status', filterable: true, editable: true, accessor: (r) => r.status },
];

const PLANTS = ['A Coruña', 'Vigo', 'Madrid', 'Bilbao'];
const STATUSES = ['Online', 'Calibrating', 'Standby'];
const ROWS: DeviceRow[] = Array.from({ length: 500 }, (_, i) => ({
  id: `dev-${i + 1}`,
  hostname: `cam-edge-${String(i + 1).padStart(3, '0')}`,
  plant: PLANTS[i % PLANTS.length],
  fps: 30 + (i % 31),
  status: STATUSES[i % STATUSES.length],
}));

const meta = {
  title: 'Organisms/DataGrid',
  component: DataGrid<DeviceRow>,
  tags: ['autodocs'],
  args: {
    label: 'Edge camera fleet',
    columns: COLUMNS,
    rows: ROWS,
    getRowId: (r) => r.id,
    viewportHeight: 360,
  },
} satisfies Meta<typeof DataGrid<DeviceRow>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Virtualized500Rows: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const sortBtn = canvas.getByRole('button', { name: /^FPS$/ });
    await userEvent.click(sortBtn);
    const fpsHeader = sortBtn.closest('[role="columnheader"]');
    await expect(fpsHeader).toHaveAttribute('aria-sort', 'ascending');
  },
};
