import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import rawCss from './Table.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { Table, type TableColumn } from './Table';

interface Invoice {
  id: string;
  client: string;
  total: number;
}

const columns: Array<TableColumn<Invoice>> = [
  { id: 'client', header: 'Cliente', sortable: true, sortValue: (row) => row.client, cell: (row) => row.client },
  {
    id: 'total',
    header: 'Total',
    unit: '€',
    numeric: true,
    sortable: true,
    sortValue: (row) => row.total,
    cell: (row) => row.total,
  },
];

const rows: Invoice[] = [
  { id: '1', client: 'Luis', total: 30 },
  { id: '2', client: 'Ana', total: 10 },
  { id: '3', client: 'Marta', total: 20 },
];

function Demo() {
  return (
    <Table
      label="Facturas"
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      actions={(row) => <IconButton icon="settings" label={`Editar ${row.client}`} />}
    />
  );
}

describe('Table', () => {
  it('sorts from the header, with the unit in the name and a direction, axe', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(<Demo />);
    const total = screen.getByRole('columnheader', { name: /Total/ });
    expect(total).toHaveAttribute('aria-sort', 'none');
    expect(total).toHaveTextContent('€');
    await user.tab();
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: /Total/ })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(total).toHaveAttribute('aria-sort', 'ascending');
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Ana');
    await user.keyboard('{Enter}');
    expect(total).toHaveAttribute('aria-sort', 'descending');
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Luis');
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('selects a shift range and select-all, and says how many', () => {
    render(<Demo />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Luis' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Marta' }), { shiftKey: true });
    expect(screen.getByText('3 selected')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all' }));
    expect(screen.queryByText('3 selected')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all' }));
    expect(screen.getByText('3 selected')).toBeInTheDocument();
  });

  it('hides the rows while loading and explains an empty table', () => {
    const { rerender } = render(
      <Table label="Facturas" columns={columns} rows={rows} getRowId={(row) => row.id} status="loading" />,
    );
    expect(screen.queryByRole('table')).toBeNull();
    rerender(
      <Table
        label="Facturas"
        columns={columns}
        rows={[]}
        getRowId={(row) => row.id}
        status="empty"
        title="Sin facturas"
      />,
    );
    expect(screen.getByRole('heading', { name: 'Sin facturas' })).toBeInTheDocument();
  });

  it('sticks the header with logical edges and tabular numbers', () => {
    expect(css).toMatch(/inset-block-start/);
    expect(css).toMatch(/inset-inline-start/);
    expect(css).toMatch(/text-align:\s*end/);
    expect(css).toMatch(/tabular-nums/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).not.toMatch(/margin-left|padding-left|text-align:\s*right/);
  });
});
