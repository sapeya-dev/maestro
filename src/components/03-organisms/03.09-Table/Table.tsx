import { useState, type ReactNode } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { createCollator } from '../../../intl';
import { cx } from '../../../utils/cx';
import { Checkbox } from '../../01-atoms/01.05-Checkbox/Checkbox';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { ScrollMeter } from '../../01-atoms/01.26-ScrollMeter/ScrollMeter';
import { BulkBar, type BulkAction } from '../../02-molecules/02.29-BulkBar/BulkBar';
import { useSelection } from '../../02-molecules/02.29-BulkBar/selection';
import { StateBoundary, type ViewStatus } from '../03.08-StateBoundary/StateBoundary';
import './Table.css';

export interface TableColumn<T> {
  id: string;
  header: string;
  /** Unit in the header, e.g. "€". */
  unit?: string;
  numeric?: boolean;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  cell: (row: T) => ReactNode;
}

export interface TableSort {
  id: string;
  direction: 'ascending' | 'descending';
}

export interface TableProps<T> extends Pick<DataApi, 'density' | 'motion'> {
  /** Names the table. */
  label: string;
  columns: Array<TableColumn<T>>;
  rows: T[];
  getRowId: (row: T) => string;
  status?: ViewStatus;
  title?: ReactNode;
  sort?: TableSort | null;
  defaultSort?: TableSort | null;
  onSortChange?: (sort: TableSort) => void;
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Shown on the bulk bar. A danger action is held. */
  bulkActions?: BulkAction[];
  /** Shown on the row when it is hovered or focused. */
  actions?: (row: T) => ReactNode;
  className?: string;
}

/**
 * Table (D3). Text starts at the inline start, numbers end at the inline end.
 * The header and the first column stick. Sort from the header. Shift-click selects a range.
 * Use it for a set of records. Do not use it for a short definition list.
 */
export function Table<T>({
  label,
  columns,
  rows,
  getRowId,
  status = 'ready',
  title,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  selected,
  onSelectedChange,
  bulkActions = [],
  actions,
  density,
  motion = 'subtle',
  className,
}: TableProps<T>) {
  const { t, locale } = useLocale();
  const [sort, setSort] = useState(defaultSort);
  const current = sortProp !== undefined ? sortProp : sort;
  const ordered = applySort(rows, columns, current, locale);
  // Shift-click ranges follow the rows as displayed, after sorting (#129).
  const ids = ordered.map(getRowId);
  const selection = useSelection({ ids, value: selected, onValueChange: onSelectedChange });
  if (status !== 'ready' && status !== 'partial') {
    return <StateBoundary status={status} preset="table-row" title={title} />;
  }
  const allOn = ids.length > 0 && ids.every((id) => selection.isSelected(id));
  const some = ids.some((id) => selection.isSelected(id));
  const pick = (id: string) => {
    const next = nextSort(current, id);
    if (sortProp === undefined) setSort(next);
    onSortChange?.(next);
  };
  return (
    <div className={cx('m-table', className)} {...dataApi({ density, motion })}>
      <div className="m-table-scroll">
        <ScrollMeter axis="x" />
        <table aria-label={label}>
          <thead>
            <tr>
              <th>
                <Checkbox
                  aria-label={t('table.selectAll')}
                  checked={allOn}
                  indeterminate={some && !allOn}
                  onChange={() => (allOn ? selection.deselectAll() : selection.selectAll())}
                />
              </th>
              {columns.map((column) => (
                <th
                  key={column.id}
                  aria-sort={column.sortable ? (current?.id === column.id ? current.direction : 'none') : undefined}
                  data-numeric={column.numeric || undefined}
                >
                  {column.sortable ? (
                    <button type="button" className="m-table-sort m-focus" onClick={() => pick(column.id)}>
                      {heading(column)}
                      {current?.id === column.id && (
                        <Icon name={current.direction === 'ascending' ? 'chevron-up' : 'chevron-down'} />
                      )}
                    </button>
                  ) : (
                    heading(column)
                  )}
                </th>
              ))}
              {actions && (
                <th>
                  <span className="m-sr-only">{t('table.actions')}</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {ordered.map((row) => {
              const id = getRowId(row);
              return (
                <tr key={id} data-selected={selection.isSelected(id) || undefined}>
                  <th scope="row">
                    <Checkbox
                      aria-label={t('table.selectRow', { label: labelOf(row, columns) ?? t('table.row') })}
                      checked={selection.isSelected(id)}
                      onChange={(event) =>
                        selection.toggle(id, event.nativeEvent instanceof MouseEvent && event.nativeEvent.shiftKey)
                      }
                    />
                  </th>
                  {columns.map((column) => (
                    <td key={column.id} data-numeric={column.numeric || undefined}>
                      {column.cell(row)}
                    </td>
                  ))}
                  {actions && <td className="m-table-actions">{actions(row)}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <BulkBar count={selection.selected.length} actions={bulkActions} onClear={selection.clear} />
    </div>
  );
}

function heading<T>(column: TableColumn<T>) {
  return (
    <>
      {column.header}
      {column.unit ? <span className="m-table-unit"> {column.unit}</span> : null}
    </>
  );
}

function labelOf<T>(row: T, columns: Array<TableColumn<T>>) {
  const text = columns[0]?.cell(row);
  return typeof text === 'string' || typeof text === 'number' ? String(text) : undefined;
}

function nextSort(current: TableSort | null, id: string): TableSort {
  if (current?.id !== id || current.direction === 'descending') return { id, direction: 'ascending' };
  return { id, direction: 'descending' };
}

function applySort<T>(rows: T[], columns: Array<TableColumn<T>>, sort: TableSort | null, locale: string) {
  if (!sort) return rows;
  const column = columns.find((item) => item.id === sort.id);
  if (!column?.sortValue) return rows;
  const dir = sort.direction === 'ascending' ? 1 : -1;
  const value = column.sortValue;
  // Numeric collation in the active locale: "9" < "10", accents and case ignored (#128).
  const collator = createCollator(locale);
  return [...rows].sort((a, b) => {
    const av = value(a);
    const bv = value(b);
    // NaN would make the comparator return NaN and leave the order broken; NaN rows go last (#197).
    if (typeof av === 'number' && typeof bv === 'number' && (Number.isNaN(av) || Number.isNaN(bv))) {
      return Number.isNaN(av) && Number.isNaN(bv) ? 0 : Number.isNaN(av) ? 1 : -1;
    }
    return compare(av, bv, collator) * dir;
  });
}

function compare(a: string | number, b: string | number, collator: Intl.Collator) {
  if (typeof a === 'number' && typeof b === 'number') return a < b ? -1 : a > b ? 1 : 0;
  return collator.compare(String(a ?? ''), String(b ?? ''));
}
