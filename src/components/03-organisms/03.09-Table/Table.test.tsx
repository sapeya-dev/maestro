import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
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

  it('sorts numeric text naturally and ignores accents (#128)', async () => {
    const rows = [
      { id: '1', n: '10', s: 'beta' },
      { id: '2', n: '9', s: 'Ávila' },
      { id: '3', n: '100', s: 'Alba' },
    ];
    const { container } = render(
      <Table
        label="Facturas"
        rows={rows}
        getRowId={(r) => r.id}
        columns={[
          { id: 'n', header: 'Número', sortable: true, sortValue: (r) => r.n, cell: (r) => r.n },
          { id: 's', header: 'Cliente', sortable: true, sortValue: (r) => r.s, cell: (r) => r.s },
        ]}
      />,
    );
    const order = () => [...container.querySelectorAll('tbody tr')].map((tr) => tr.querySelector('td')?.textContent);
    const buttons = container.querySelectorAll('.m-table-sort');
    await userEvent.click(buttons[0]!);
    expect(order()).toEqual(['9', '10', '100']);
    await userEvent.click(buttons[1]!);
    const names = [...container.querySelectorAll('tbody tr')].map((tr) => tr.querySelectorAll('td')[1]?.textContent);
    expect(names).toEqual(['Alba', 'Ávila', 'beta']);
  });

  it('shift-click selects the displayed range after sorting (#129)', async () => {
    const rows = [
      { id: 'a', n: 3 },
      { id: 'b', n: 1 },
      { id: 'c', n: 2 },
    ];
    let sel: string[] = [];
    const { container } = render(
      <Table
        label="Filas"
        rows={rows}
        getRowId={(r) => r.id}
        onSelectedChange={(next) => {
          sel = next;
        }}
        columns={[{ id: 'n', header: 'N', sortable: true, sortValue: (r) => r.n, cell: (r) => r.n }]}
      />,
    );
    await userEvent.click(container.querySelector('.m-table-sort')!);
    expect([...container.querySelectorAll('tbody tr td')].map((td) => td.textContent)).toEqual(['1', '2', '3']);
    const boxes = container.querySelectorAll('tbody input[type="checkbox"]');
    await userEvent.click(boxes[0]!);
    fireEvent.click(boxes[2]!, { shiftKey: true });
    expect(sel).toEqual(['b', 'c', 'a']);
  });

  it('unchecking "select all" keeps rows selected on other pages (#133)', async () => {
    const user = userEvent.setup();
    const cols = [{ id: 'name', header: 'Name', cell: (r: { id: string; name: string }) => r.name }];
    function Demo() {
      const [sel, setSel] = useState<string[]>(['p1-a']);
      const [page, setPage] = useState(1);
      const rows =
        page === 1
          ? [
              { id: 'p1-a', name: 'A' },
              { id: 'p1-b', name: 'B' },
            ]
          : [
              { id: 'p2-a', name: 'C' },
              { id: 'p2-b', name: 'D' },
            ];
      return (
        <>
          <button onClick={() => setPage(2)}>page 2</button>
          <output data-testid="sel">{sel.join(',')}</output>
          <Table
            label="Paged"
            columns={cols}
            rows={rows}
            getRowId={(r) => r.id}
            selected={sel}
            onSelectedChange={setSel}
          />
        </>
      );
    }
    render(<Demo />);
    const sel = () => screen.getByTestId('sel').textContent;
    await user.click(screen.getByRole('button', { name: 'page 2' }));
    const all = screen.getByRole('checkbox', { name: /select all/i });
    await user.click(all);
    expect(sel()).toBe('p1-a,p2-a,p2-b');
    await user.click(all);
    expect(sel()).toBe('p1-a');
    // Single page: unchecking still clears every visible row.
    await user.click(all);
    await user.click(all);
    expect(sel()).toBe('p1-a');
  });

  it('keeps NaN values from breaking numeric sorting and places them last (#197)', async () => {
    const rows = [
      { id: '1', v: 5 },
      { id: '2', v: NaN },
      { id: '3', v: 1 },
      { id: '4', v: 3 },
    ];
    const { container } = render(
      <Table
        label="Valores"
        rows={rows}
        getRowId={(r) => r.id}
        columns={[
          { id: 'v', header: 'V', numeric: true, sortable: true, sortValue: (r) => r.v, cell: (r) => String(r.v) },
        ]}
      />,
    );
    const order = () => [...container.querySelectorAll('tbody tr')].map((tr) => tr.querySelector('td')?.textContent);
    const btn = container.querySelector('.m-table-sort')!;
    await userEvent.click(btn);
    expect(order()).toEqual(['1', '3', '5', 'NaN']);
    await userEvent.click(btn);
    expect(order()).toEqual(['5', '3', '1', 'NaN']);
  });
});
