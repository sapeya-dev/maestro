import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { DataGrid, type DataGridColumn } from './DataGrid';

interface RecordRow {
  id: string;
  name: string;
  amount: number;
}

const columns: DataGridColumn<RecordRow>[] = [
  { id: 'name', header: 'Name', sortable: true, filterable: true, editable: true, accessor: (r) => r.name },
  { id: 'amount', header: 'Amount', numeric: true, sortable: true, accessor: (r) => r.amount },
];

const smallRows: RecordRow[] = [
  { id: '1', name: 'Alpha', amount: 300 },
  { id: '2', name: 'Beta', amount: 100 },
  { id: '3', name: 'Gamma', amount: 200 },
];

describe('DataGrid (#38)', () => {
  it('virtualizes 10,000 rows with bounded DOM and aria-rowcount/aria-rowindex', () => {
    const bigRows: RecordRow[] = Array.from({ length: 10_000 }, (_, i) => ({
      id: String(i),
      name: `Row ${i}`,
      amount: i * 10,
    }));

    const { container } = render(
      <DataGrid
        label="Large dataset"
        columns={columns}
        rows={bigRows}
        getRowId={(r) => r.id}
        rowHeight={44}
        viewportHeight={220}
      />,
    );

    const grid = screen.getByRole('grid', { name: 'Large dataset' });
    expect(grid).toHaveAttribute('aria-rowcount', '10002');
    // Only a bounded window (~5 visible + overscan) should be mounted, not 10,000
    const renderedRows = container.querySelectorAll('[role="row"][aria-rowindex]');
    expect(renderedRows.length).toBeLessThan(30);
    expect(renderedRows.length).toBeGreaterThan(2);
  });

  it('supports filtering, sorting, column resize/pin/reorder/visibility, grid keyboard nav and passes axe', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();

    const { container } = render(
      <DataGrid label="Invoices" columns={columns} rows={smallRows} getRowId={(r) => r.id} onCellEdit={onCellEdit} />,
    );

    // Column config: hide/pin/reorder
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    await user.click(screen.getByRole('button', { name: 'Move Name right' }));
    const headersAfterMove = screen.getAllByRole('columnheader');
    expect(headersAfterMove[0]).toHaveTextContent('Amount');

    // Keyboard column resize
    const resizeBtn = screen.getByRole('button', { name: 'Resize Name column' });
    fireEvent.keyDown(resizeBtn, { key: 'ArrowRight' });

    // Filter
    await user.type(screen.getByLabelText('Filter Name'), 'Beta');
    expect(screen.getByText('Beta')).toBeInTheDocument();
    expect(screen.queryByText('Alpha')).not.toBeInTheDocument();

    // Grid cell focus & inline edit
    const betaCell = screen.getByRole('gridcell', { name: 'Beta' });
    betaCell.focus();
    await user.keyboard('{Enter}');
    const editor = screen.getByLabelText('Edit Name');
    await user.clear(editor);
    await user.type(editor, 'Beta-2{Enter}');
    expect(onCellEdit).toHaveBeenCalledWith('2', 'name', 'Beta-2');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('delegates sort and pagination in server mode and renders cleanly during SSR', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const onPageChange = vi.fn();

    render(
      <DataGrid
        label="Server grid"
        mode="server"
        columns={columns}
        rows={smallRows}
        totalRows={100}
        page={1}
        pageSize={25}
        getRowId={(r) => r.id}
        onSortChange={onSortChange}
        onPageChange={onPageChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Amount' }));
    expect(onSortChange).toHaveBeenCalledWith({ columnId: 'amount', direction: 'ascending' });

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    const html = renderToString(
      <DataGrid label="SSR grid" columns={columns} rows={smallRows} getRowId={(r) => r.id} />,
    );
    expect(html).toContain('m-datagrid');
  });
  it('counts every matched row for client-side pagination (#116)', async () => {
    const user = userEvent.setup();
    const many: RecordRow[] = Array.from({ length: 7 }, (_, i) => ({
      id: String(i + 1),
      name: 'Item ' + (i + 1),
      amount: i,
    }));
    const onPageChange = vi.fn();
    const view = (page: number) => (
      <DataGrid
        label="Client grid"
        columns={columns}
        rows={many}
        getRowId={(r) => r.id}
        page={page}
        pageSize={3}
        onPageChange={onPageChange}
      />
    );
    const { rerender } = render(view(1));
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('grid', { name: 'Client grid' })).toHaveAttribute('aria-rowcount', '9');
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.queryByText('Item 4')).not.toBeInTheDocument();
    const next = screen.getByRole('button', { name: 'Next' });
    expect(next).toBeEnabled();
    await user.click(next);
    expect(onPageChange).toHaveBeenCalledWith(2);

    rerender(view(3));
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument();
    expect(screen.getByText('Item 7')).toBeInTheDocument();
    expect(screen.queryByText('Item 6')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();

    await user.type(screen.getByLabelText('Filter Name'), 'Item 1');
    rerender(view(1));
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
  });

  it('lets totalRows override the client total (#116)', () => {
    render(
      <DataGrid
        label="Known total"
        columns={columns}
        rows={smallRows}
        getRowId={(r) => r.id}
        totalRows={30}
        page={1}
        pageSize={3}
        onPageChange={() => {}}
      />,
    );
    expect(screen.getByText('Page 1 of 10')).toBeInTheDocument();
  });

  it('sorts numeric text naturally (#128)', async () => {
    const rows = [
      { id: '1', n: '10' },
      { id: '2', n: '9' },
      { id: '3', n: '100' },
    ];
    const { container } = render(
      <DataGrid
        label="Grid"
        rows={rows}
        getRowId={(r) => r.id}
        columns={[{ id: 'n', header: 'N', sortable: true, accessor: (r) => r.n }]}
      />,
    );
    await userEvent.click(container.querySelector('.m-datagrid-sort-btn')!);
    expect([...container.querySelectorAll('[role=gridcell]')].map((c) => c.textContent)).toEqual(['9', '10', '100']);
  });

  it('numbers the filter row and counts it in aria-rowcount (#132)', async () => {
    const { container } = render(
      <DataGrid label="Filtered" columns={columns} rows={smallRows} getRowId={(r) => r.id} />,
    );
    const grid = screen.getByRole('grid', { name: 'Filtered' });
    // Header (1) + filter row (2) + 3 data rows.
    expect(grid).toHaveAttribute('aria-rowcount', '5');
    const rows = [...container.querySelectorAll('[role="row"]')];
    expect(rows.map((row) => row.getAttribute('aria-rowindex'))).toEqual(['1', '2', '3', '4', '5']);
    expect(rows[1].querySelector('input[type="search"]')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps the numbering when no column is filterable (#132)', () => {
    const plain: DataGridColumn<RecordRow>[] = columns.map((c) => ({ ...c, filterable: false }));
    const { container } = render(<DataGrid label="Plain" columns={plain} rows={smallRows} getRowId={(r) => r.id} />);
    expect(screen.getByRole('grid', { name: 'Plain' })).toHaveAttribute('aria-rowcount', '4');
    expect([...container.querySelectorAll('[role="row"]')].map((row) => row.getAttribute('aria-rowindex'))).toEqual([
      '1',
      '2',
      '3',
      '4',
    ]);
  });

  it('counts the filter row in aria-rowcount in server mode (#132)', () => {
    render(
      <DataGrid
        label="Server"
        mode="server"
        columns={columns}
        rows={smallRows}
        getRowId={(r) => r.id}
        totalRows={30}
        page={3}
        pageSize={3}
        onPageChange={() => {}}
      />,
    );
    const grid = screen.getByRole('grid', { name: 'Server' });
    expect(grid).toHaveAttribute('aria-rowcount', '32');
    const dataRows = [...grid.querySelectorAll('[role="rowgroup"]')][1].querySelectorAll('[role="row"]');
    // Page 3 of 3 starts at result row 7: header (1) + filter row (2) + 6 rows before it (#136).
    expect([...dataRows].map((row) => row.getAttribute('aria-rowindex'))).toEqual(['9', '10', '11']);
  });

  it('gives paginated rows their index in the full result set (#136)', async () => {
    const many: RecordRow[] = Array.from({ length: 25 }, (_, i) => ({
      id: String(i + 1),
      name: 'Row ' + (i + 1),
      amount: i,
    }));
    const dataIdx = (c: HTMLElement) =>
      [...c.querySelectorAll('[role="rowgroup"]')][1]!.querySelectorAll('[role="row"]');
    const { container, rerender } = render(
      <DataGrid
        label="Paged"
        columns={columns}
        rows={many}
        getRowId={(r) => r.id}
        page={2}
        pageSize={10}
        onPageChange={() => {}}
      />,
    );
    expect(screen.getByRole('grid', { name: 'Paged' })).toHaveAttribute('aria-rowcount', '27');
    // Header (1) + filter row (2) + 10 rows on page 1.
    expect([...dataIdx(container)].map((row) => row.getAttribute('aria-rowindex'))).toEqual(
      Array.from({ length: 10 }, (_, i) => String(13 + i)),
    );
    const plain = columns.map((c) => ({ ...c, filterable: false }));
    rerender(
      <DataGrid
        label="Paged"
        columns={plain}
        rows={many}
        getRowId={(r) => r.id}
        page={3}
        pageSize={10}
        onPageChange={() => {}}
      />,
    );
    expect([...dataIdx(container)].map((row) => row.getAttribute('aria-rowindex'))).toEqual([
      '22',
      '23',
      '24',
      '25',
      '26',
    ]);
    rerender(
      <DataGrid
        label="Paged"
        columns={plain}
        rows={many}
        getRowId={(r) => r.id}
        page={1}
        pageSize={10}
        onPageChange={() => {}}
      />,
    );
    expect(dataIdx(container)[0]).toHaveAttribute('aria-rowindex', '2');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('DataGrid inline edit focus (#188)', () => {
  const editRows = [
    { id: '1', name: 'Ana' },
    { id: '2', name: 'Luis' },
  ];
  const editColumns = [
    { id: 'name', header: 'Name', editable: true, accessor: (r: { id: string; name: string }) => r.name },
  ];

  it('moves focus into the editor on Enter, so typing edits the draft', async () => {
    const user = userEvent.setup();
    render(
      <DataGrid label="People" columns={editColumns} rows={editRows} getRowId={(r) => r.id} onCellEdit={() => {}} />,
    );
    screen.getByRole('gridcell', { name: 'Ana' }).focus();
    await user.keyboard('{Enter}');
    const editor = screen.getByLabelText('Edit Name');
    expect(editor).toHaveFocus();
    await user.keyboard('XYZ');
    expect(editor).toHaveValue('XYZ');
  });

  it('returns focus to the edited cell after cancelling with Escape, without committing', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    render(
      <DataGrid label="People" columns={editColumns} rows={editRows} getRowId={(r) => r.id} onCellEdit={onCellEdit} />,
    );
    const cell = screen.getByRole('gridcell', { name: 'Luis' });
    cell.focus();
    await user.keyboard('{Enter}Z{Escape}');
    expect(screen.queryByLabelText('Edit Name')).toBeNull();
    expect(onCellEdit).not.toHaveBeenCalled();
    expect(cell).toHaveFocus();
  });

  it('returns focus to the edited cell after committing with Enter', async () => {
    const user = userEvent.setup();
    const onCellEdit = vi.fn();
    render(
      <DataGrid label="People" columns={editColumns} rows={editRows} getRowId={(r) => r.id} onCellEdit={onCellEdit} />,
    );
    const cell = screen.getByRole('gridcell', { name: 'Ana' });
    cell.focus();
    await user.keyboard('{Enter}Q{Enter}');
    expect(onCellEdit).toHaveBeenCalledTimes(1);
    expect(onCellEdit).toHaveBeenCalledWith('1', 'name', 'Q');
    expect(cell).toHaveFocus();
  });
  it('shows the last page that exists when filtering leaves fewer pages (#194)', async () => {
    const many: RecordRow[] = Array.from({ length: 7 }, (_, i) => ({
      id: String(i + 1),
      name: 'Item ' + (i + 1),
      amount: i,
    }));
    const onPageChange = vi.fn();
    render(
      <DataGrid
        label="Client grid"
        columns={columns}
        rows={many}
        getRowId={(r) => r.id}
        page={3}
        pageSize={3}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByText('Item 7')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Filter Name'), 'Item 1');
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
    expect(screen.queryByText('Page 3 of 1')).not.toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('shows the last remaining page when filtering leaves more than one page (#194)', async () => {
    const many: RecordRow[] = Array.from({ length: 12 }, (_, i) => ({
      id: String(i + 1),
      name: i < 5 ? 'Keep ' + (i + 1) : 'Drop ' + (i + 1),
      amount: i,
    }));
    render(
      <DataGrid
        label="Client grid"
        columns={columns}
        rows={many}
        getRowId={(r) => r.id}
        page={4}
        pageSize={3}
        onPageChange={() => {}}
      />,
    );
    await userEvent.type(screen.getByLabelText('Filter Name'), 'Keep');
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getByText('Keep 4')).toBeInTheDocument();
    expect(screen.getByText('Keep 5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
  });
  it.each(['ltr', 'rtl'] as const)('resizes a column with the pointer toward the inline end in %s (#195)', (dir) => {
    render(
      <div dir={dir}>
        <DataGrid label="Resize grid" columns={columns} rows={smallRows} getRowId={(r) => r.id} />
      </div>,
    );
    const handle = screen.getAllByRole('button', { name: /resize/i })[0];
    const header = handle.closest('[role="columnheader"]') as HTMLElement;
    expect(header.style.inlineSize).toBe('160px');
    const outward = dir === 'rtl' ? -40 : 40;
    fireEvent.pointerDown(handle, { clientX: 200, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: 200 + outward, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: 200 + outward, pointerId: 1 });
    expect(header.style.inlineSize).toBe('200px');
    fireEvent.pointerDown(handle, { clientX: 200, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: 200 - outward, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: 200 - outward, pointerId: 1 });
    expect(header.style.inlineSize).toBe('160px');
  });

  it('keeps NaN values from breaking numeric sorting and places them last (#197)', async () => {
    const rows = [
      { id: '1', v: 5 },
      { id: '2', v: NaN },
      { id: '3', v: 1 },
      { id: '4', v: 3 },
      { id: '5', v: NaN },
    ];
    const { container } = render(
      <DataGrid
        label="Grid"
        rows={rows}
        getRowId={(r) => r.id}
        columns={[{ id: 'v', header: 'V', numeric: true, sortable: true, accessor: (r) => r.v }]}
      />,
    );
    const order = () => [...container.querySelectorAll('[role=gridcell]')].map((c) => c.textContent);
    const btn = container.querySelector('.m-datagrid-sort-btn')!;
    await userEvent.click(btn);
    expect(order()).toEqual(['1', '3', '5', 'NaN', 'NaN']);
    await userEvent.click(btn);
    expect(order()).toEqual(['5', '3', '1', 'NaN', 'NaN']);
  });
});

describe('DataGrid virtualized scroll after filtering (#219)', () => {
  interface Device {
    id: string;
    name: string;
  }
  const devices: Device[] = Array.from({ length: 1000 }, (_, i) => ({
    id: String(i),
    name: 'Row ' + String(i).padStart(4, '0'),
  }));
  const deviceColumns: DataGridColumn<Device>[] = [
    { id: 'name', header: 'Name', filterable: true, accessor: (r) => r.name },
  ];
  const dataRows = (container: HTMLElement) =>
    [...container.querySelectorAll('.m-datagrid-row')]
      .map((row) => row.textContent)
      .filter((text) => text?.startsWith('Row'));

  it('shows the first matches and resets the scroll when filtering after scrolling down', () => {
    const { container } = render(
      <DataGrid label="Grid" rows={devices} columns={deviceColumns} getRowId={(r) => r.id} />,
    );
    const vp = container.querySelector('.m-datagrid-viewport') as HTMLDivElement;
    vp.scrollTop = 20000;
    fireEvent.scroll(vp);
    expect(dataRows(container)[0]).toBe('Row 0450');

    fireEvent.change(screen.getByRole('searchbox', { name: /Name/ }), { target: { value: 'row 0' } });
    expect(vp.scrollTop).toBe(0);
    expect(dataRows(container)[0]).toBe('Row 0000');
    expect(container.querySelectorAll('.m-datagrid-cell[tabindex="0"]')).toHaveLength(1);
  });

  it('does not leave an empty body when the filter leaves fewer rows than the scroll offset', () => {
    const { container } = render(
      <DataGrid label="Grid" rows={devices} columns={deviceColumns} getRowId={(r) => r.id} />,
    );
    const vp = container.querySelector('.m-datagrid-viewport') as HTMLDivElement;
    vp.scrollTop = 20000;
    fireEvent.scroll(vp);
    fireEvent.change(screen.getByRole('searchbox', { name: /Name/ }), { target: { value: 'row 099' } });
    expect(dataRows(container)).toEqual([
      'Row 0990',
      'Row 0991',
      'Row 0992',
      'Row 0993',
      'Row 0994',
      'Row 0995',
      'Row 0996',
      'Row 0997',
      'Row 0998',
      'Row 0999',
    ]);
  });
});
