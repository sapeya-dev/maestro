import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { useLocale } from '../../../i18n';
import { createCollator } from '../../../intl';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { isRtl } from '../../../utils/direction';
import { Button } from '../../01-atoms';
import { useVirtualList } from '../03.15-List/useVirtualList';
import './DataGrid.css';

export interface DataGridColumn<T> {
  readonly id: string;
  readonly header: string;
  readonly width?: number;
  readonly minWidth?: number;
  readonly numeric?: boolean;
  readonly sortable?: boolean;
  readonly filterable?: boolean;
  readonly editable?: boolean;
  readonly pinned?: boolean;
  readonly accessor: (row: T) => string | number;
  readonly cell?: (row: T) => ReactNode;
}

export interface DataGridSort {
  readonly columnId: string;
  readonly direction: 'ascending' | 'descending';
}

export interface DataGridProps<T> extends Pick<DataApi, 'density' | 'motion'> {
  /** Accessible name of the grid. */
  label: string;
  columns: ReadonlyArray<DataGridColumn<T>>;
  rows: ReadonlyArray<T>;
  getRowId: (row: T) => string;
  /** Client-side processing or server-side sort/filter/pagination delegation. */
  mode?: 'client' | 'server';
  /** Total row count (used for aria-rowcount and pagination). Defaults to the filtered rows length in client mode. */
  totalRows?: number;
  /** Fixed row height in px for virtualization. Default 44. */
  rowHeight?: number;
  /** Viewport height in px for row virtualization. Default 360. */
  viewportHeight?: number;
  sort?: DataGridSort | null;
  onSortChange?: (next: DataGridSort | null) => void;
  filters?: Record<string, string>;
  onFiltersChange?: (next: Record<string, string>) => void;
  /** Optional pagination contract (1-indexed page). */
  page?: number;
  pageSize?: number;
  onPageChange?: (nextPage: number) => void;
  /** Optional inline cell edit commit callback. */
  onCellEdit?: (rowId: string, columnId: string, nextValue: string) => void;
  className?: string;
}

/**
 * DataGrid organism (#38):
 * - Row virtualization via `useVirtualList` with `aria-rowcount` and `aria-rowindex`.
 * - Column resize (pointer + keyboard), pin to start, reorder (with keyboard buttons), and visibility menu.
 * - Per-column filter row + client/server sort & pagination contract.
 * - Full `role="grid"` keyboard navigation (Arrow keys, Home/End, PageUp/PageDown) and optional inline edit.
 */
export function DataGrid<T>({
  label,
  columns,
  rows,
  getRowId,
  mode = 'client',
  totalRows,
  rowHeight = 44,
  viewportHeight = 360,
  sort: controlledSort,
  onSortChange,
  filters: controlledFilters,
  onFiltersChange,
  page = 1,
  pageSize,
  onPageChange,
  onCellEdit,
  density,
  motion,
  className,
}: DataGridProps<T>) {
  const { t, locale } = useLocale();
  const [colOrder, setColOrder] = useState<string[]>(() => columns.map((c) => c.id));
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(() => new Set());
  const [pinnedCols, setPinnedCols] = useState<Set<string>>(
    () => new Set(columns.filter((c) => c.pinned).map((c) => c.id)),
  );
  const [widths, setWidths] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const c of columns) init[c.id] = c.width ?? 160;
    return init;
  });
  const [menuOpen, setMenuOpen] = useState(false);

  const [internalSort, setInternalSort] = useState<DataGridSort | null>(null);
  const [internalFilters, setInternalFilters] = useState<Record<string, string>>({});
  const sort = controlledSort !== undefined ? controlledSort : internalSort;
  const filters = controlledFilters !== undefined ? controlledFilters : internalFilters;

  const [focusCell, setFocusCell] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [editing, setEditing] = useState<{ rowId: string; colId: string; draft: string } | null>(null);
  const cellRefs = useRef(new Map<string, HTMLDivElement>());
  const editInput = useRef<HTMLInputElement>(null);
  // Set when an edit ends, so focus goes back to the edited cell instead of falling to the body (#188).
  const returnFocus = useRef(false);
  const editingKey = editing ? editing.rowId + ':' + editing.colId : null;

  // The editor takes focus as soon as it opens, so typing right after Enter edits the draft (#188).
  useEffect(() => {
    if (editingKey === null) return;
    const input = editInput.current;
    if (!input) return;
    input.focus();
    input.select();
  }, [editingKey]);

  useEffect(() => {
    if (editing !== null || !returnFocus.current) return;
    returnFocus.current = false;
    cellRefs.current.get(focusCell.row + ':' + focusCell.col)?.focus();
  }, [editing, focusCell]);

  const endEdit = () => {
    returnFocus.current = true;
    setEditing(null);
  };

  const colMap = useMemo(() => new Map(columns.map((c) => [c.id, c])), [columns]);

  const orderedCols = useMemo(() => {
    const known = colOrder.map((id) => colMap.get(id)).filter((c): c is DataGridColumn<T> => Boolean(c));
    const extras = columns.filter((c) => !colOrder.includes(c.id));
    const all = [...known, ...extras];
    // Pinned columns appear first
    return [...all.filter((c) => pinnedCols.has(c.id)), ...all.filter((c) => !pinnedCols.has(c.id))];
  }, [colOrder, colMap, columns, pinnedCols]);

  const visibleCols = useMemo(() => orderedCols.filter((c) => !hiddenCols.has(c.id)), [orderedCols, hiddenCols]);

  const matchedRows = useMemo(() => {
    if (mode === 'server') return rows;
    let list = [...rows];
    for (const [colId, query] of Object.entries(filters)) {
      const q = query.trim().toLowerCase();
      if (!q) continue;
      const col = colMap.get(colId);
      if (!col) continue;
      list = list.filter((r) => String(col.accessor(r)).toLowerCase().includes(q));
    }
    if (sort) {
      const col = colMap.get(sort.columnId);
      if (col) {
        const dir = sort.direction === 'ascending' ? 1 : -1;
        // Numeric collation in the active locale: "9" < "10", accents and case ignored (#128).
        const collator = createCollator(locale);
        list.sort((a, b) => {
          const av = col.accessor(a);
          const bv = col.accessor(b);
          if (typeof av === 'number' && typeof bv === 'number') {
            // NaN would make the comparator return NaN and leave the order broken; NaN rows go last (#197).
            const aNaN = Number.isNaN(av);
            const bNaN = Number.isNaN(bv);
            if (aNaN || bNaN) return aNaN && bNaN ? 0 : aNaN ? 1 : -1;
            return av < bv ? -dir : av > bv ? dir : 0;
          }
          return collator.compare(String(av ?? ''), String(bv ?? '')) * dir;
        });
      }
    }
    return list;
  }, [mode, rows, filters, colMap, sort, locale]);

  const rowCountTotal = totalRows ?? matchedRows.length;
  const totalPages = pageSize && pageSize > 0 ? Math.max(1, Math.ceil(rowCountTotal / pageSize)) : 1;
  // A filter can leave fewer pages than the controlled page; show the last page that exists
  // instead of an empty slice ("Page 3 of 1") (#194). Server mode renders the rows it is given.
  const currentPage = mode === 'server' ? Math.max(1, page) : Math.min(Math.max(1, page), totalPages);

  // Page slice happens after counting, so totals describe every matched row (#116).
  const processedRows = useMemo(() => {
    if (mode === 'server' || !pageSize || pageSize <= 0) return matchedRows;
    const start = (currentPage - 1) * pageSize;
    return matchedRows.slice(start, start + pageSize);
  }, [mode, matchedRows, currentPage, pageSize]);
  const virtual = useVirtualList(processedRows.length, rowHeight, viewportHeight, 4);
  const viewport = useRef<HTMLDivElement>(null);

  // A new filter shows a new result set: go back to its first rows instead of keeping the window
  // for the old scroll offset, which showed later matches or an empty body (#219).
  const filterKey = JSON.stringify(Object.entries(filters).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  const seenFilterKey = useRef(filterKey);
  useLayoutEffect(() => {
    if (seenFilterKey.current === filterKey) return;
    seenFilterKey.current = filterKey;
    if (viewport.current) viewport.current.scrollTop = 0;
    virtual.onScroll(0);
    // The tabbable cell goes back to the first row, which is rendered again after the reset.
    setFocusCell((cell) => (cell.row === 0 ? cell : { ...cell, row: 0 }));
  }, [filterKey, virtual]);
  const windowRows = processedRows.slice(virtual.startIndex, virtual.endIndex);

  const setSort = (colId: string) => {
    const next: DataGridSort =
      sort && sort.columnId === colId && sort.direction === 'ascending'
        ? { columnId: colId, direction: 'descending' }
        : { columnId: colId, direction: 'ascending' };
    if (controlledSort === undefined) setInternalSort(next);
    onSortChange?.(next);
  };

  const setFilter = (colId: string, val: string) => {
    const next = { ...filters, [colId]: val };
    if (controlledFilters === undefined) setInternalFilters(next);
    onFiltersChange?.(next);
  };

  const resizeColumn = useCallback((colId: string, deltaPx: number, minWidth = 80) => {
    setWidths((prev) => ({
      ...prev,
      [colId]: Math.max(minWidth, (prev[colId] ?? 160) + deltaPx),
    }));
  }, []);

  const startPointerResize = (col: DataGridColumn<T>, e: PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // The handle sits on the inline end, so in RTL dragging left widens the column (#195).
    const sign = isRtl(e.currentTarget) ? -1 : 1;
    let lastX = e.clientX;
    const onMove = (ev: globalThis.PointerEvent) => {
      const dx = (ev.clientX - lastX) * sign;
      lastX = ev.clientX;
      resizeColumn(col.id, dx, col.minWidth ?? 80);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const moveColumn = (colId: string, dir: -1 | 1) => {
    setColOrder((prev) => {
      const idx = prev.indexOf(colId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item!);
      return next;
    });
  };

  const togglePin = (colId: string) => {
    setPinnedCols((prev) => {
      const next = new Set(prev);
      if (next.has(colId)) next.delete(colId);
      else next.add(colId);
      return next;
    });
  };

  const toggleVisibility = (colId: string) => {
    setHiddenCols((prev) => {
      const next = new Set(prev);
      if (next.has(colId)) {
        next.delete(colId);
      } else if (visibleCols.length > 1) {
        next.add(colId);
      }
      return next;
    });
  };

  const focusCoords = (rowIdx: number, colIdx: number) => {
    const r = Math.max(0, Math.min(processedRows.length - 1, rowIdx));
    const c = Math.max(0, Math.min(visibleCols.length - 1, colIdx));
    setFocusCell({ row: r, col: c });
    cellRefs.current.get(`${r}:${c}`)?.focus();
  };

  const handleCellKeyDown = (
    rowIdx: number,
    colIdx: number,
    row: T,
    col: DataGridColumn<T>,
    event: KeyboardEvent<HTMLDivElement>,
  ) => {
    if (editing) return;
    const rtl = isRtl(event.currentTarget);
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      event.preventDefault();
      focusCoords(rowIdx, colIdx + 1);
    } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      event.preventDefault();
      focusCoords(rowIdx, colIdx - 1);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusCoords(rowIdx + 1, colIdx);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusCoords(rowIdx - 1, colIdx);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusCoords(event.ctrlKey ? 0 : rowIdx, 0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusCoords(event.ctrlKey ? processedRows.length - 1 : rowIdx, visibleCols.length - 1);
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      focusCoords(rowIdx + Math.max(1, Math.floor(viewportHeight / rowHeight)), colIdx);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      focusCoords(rowIdx - Math.max(1, Math.floor(viewportHeight / rowHeight)), colIdx);
    } else if (event.key === 'Enter' && col.editable && onCellEdit) {
      event.preventDefault();
      setEditing({ rowId: getRowId(row), colId: col.id, draft: String(col.accessor(row)) });
    }
  };

  const hasFilterable = visibleCols.some((c) => c.filterable);
  // Header rows before the data: the column header, plus the filter row when present (#132).
  const headerRows = hasFilterable ? 2 : 1;
  // Paginated rows keep their position in the whole result set, matching aria-rowcount (#136).
  const pageOffset = pageSize && pageSize > 0 ? (currentPage - 1) * pageSize : 0;

  return (
    <section aria-label={label} className={cx('m-datagrid', className)} {...dataApi({ density, motion })}>
      <div className="m-datagrid-toolbar">
        <span className="m-datagrid-meta">
          {t('dataGrid.rowsColumns', {
            rows: rowCountTotal.toLocaleString(),
            visible: visibleCols.length,
            total: columns.length,
          })}
        </span>
        <Button variant="outline" size="sm" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
          {t('dataGrid.columns')}
        </Button>
      </div>

      {menuOpen && (
        <div className="m-datagrid-col-menu" aria-label={t('dataGrid.columnConfig')}>
          {orderedCols.map((col, idx) => (
            <div key={col.id} className="m-datagrid-col-menu-row">
              <label>
                <input
                  type="checkbox"
                  checked={!hiddenCols.has(col.id)}
                  disabled={!hiddenCols.has(col.id) && visibleCols.length <= 1}
                  onChange={() => toggleVisibility(col.id)}
                />
                <span>{col.header}</span>
              </label>
              <div className="m-datagrid-col-menu-actions">
                <Button variant="ghost" size="sm" onClick={() => togglePin(col.id)}>
                  {pinnedCols.has(col.id) ? t('dataGrid.unpin') : t('dataGrid.pin')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={idx === 0}
                  onClick={() => moveColumn(col.id, -1)}
                  aria-label={t('dataGrid.moveLeft', { column: col.header })}
                >
                  ←
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={idx === orderedCols.length - 1}
                  onClick={() => moveColumn(col.id, 1)}
                  aria-label={t('dataGrid.moveRight', { column: col.header })}
                >
                  →
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        ref={viewport}
        className="m-datagrid-viewport"
        style={{ blockSize: viewportHeight }}
        onScroll={(e) => virtual.onScroll(e.currentTarget.scrollTop)}
      >
        <div
          role="grid"
          aria-label={label}
          aria-rowcount={rowCountTotal + headerRows}
          aria-colcount={visibleCols.length}
          className="m-datagrid-grid"
        >
          <div role="rowgroup" className="m-datagrid-header">
            <div role="row" aria-rowindex={1} className="m-datagrid-row">
              {visibleCols.map((col, colIdx) => {
                const isSorted = sort?.columnId === col.id;
                const w = widths[col.id] ?? col.width ?? 160;
                return (
                  <div
                    key={col.id}
                    role="columnheader"
                    aria-colindex={colIdx + 1}
                    aria-sort={col.sortable ? (isSorted ? sort.direction : 'none') : undefined}
                    data-numeric={col.numeric || undefined}
                    data-pinned={pinnedCols.has(col.id) || undefined}
                    className="m-datagrid-th"
                    style={{ inlineSize: w }}
                  >
                    {col.sortable ? (
                      <button type="button" className="m-datagrid-sort-btn" onClick={() => setSort(col.id)}>
                        <span>{col.header}</span>
                        {isSorted && <span aria-hidden="true">{sort.direction === 'ascending' ? '▲' : '▼'}</span>}
                      </button>
                    ) : (
                      <span>{col.header}</span>
                    )}
                    <button
                      type="button"
                      className="m-datagrid-resize"
                      aria-label={t('dataGrid.resize', { column: col.header })}
                      onPointerDown={(e) => startPointerResize(col, e)}
                      onKeyDown={(e) => {
                        const resizeRtl = isRtl(e.currentTarget);
                        if (e.key === (resizeRtl ? 'ArrowLeft' : 'ArrowRight')) {
                          e.preventDefault();
                          resizeColumn(col.id, 16, col.minWidth ?? 80);
                        } else if (e.key === (resizeRtl ? 'ArrowRight' : 'ArrowLeft')) {
                          e.preventDefault();
                          resizeColumn(col.id, -16, col.minWidth ?? 80);
                        }
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {hasFilterable && (
              <div role="row" aria-rowindex={2} className="m-datagrid-row">
                {visibleCols.map((col) => {
                  const w = widths[col.id] ?? col.width ?? 160;
                  return (
                    <div
                      key={col.id}
                      role="gridcell"
                      data-pinned={pinnedCols.has(col.id) || undefined}
                      className="m-datagrid-cell"
                      style={{ inlineSize: w }}
                    >
                      {col.filterable ? (
                        <input
                          type="search"
                          className="m-datagrid-filter-input"
                          aria-label={t('dataGrid.filter', { column: col.header })}
                          placeholder={t('dataGrid.filter', { column: col.header })}
                          value={filters[col.id] ?? ''}
                          onChange={(e) => setFilter(col.id, e.currentTarget.value)}
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div role="rowgroup" style={{ blockSize: virtual.totalHeight, position: 'relative' }}>
            <div style={{ transform: `translateY(${virtual.offsetTop}px)` }}>
              {windowRows.map((row, localIdx) => {
                const absIdx = virtual.startIndex + localIdx;
                const rowId = getRowId(row);
                return (
                  <div
                    key={rowId}
                    role="row"
                    aria-rowindex={pageOffset + absIdx + headerRows + 1}
                    className="m-datagrid-row"
                    style={{ blockSize: rowHeight }}
                  >
                    {visibleCols.map((col, colIdx) => {
                      const w = widths[col.id] ?? col.width ?? 160;
                      const isFocused = focusCell.row === absIdx && focusCell.col === colIdx;
                      const isEditingCell = editing?.rowId === rowId && editing.colId === col.id;

                      return (
                        <div
                          key={col.id}
                          ref={(el) => {
                            const key = `${absIdx}:${colIdx}`;
                            if (el) cellRefs.current.set(key, el);
                            else cellRefs.current.delete(key);
                          }}
                          role="gridcell"
                          aria-colindex={colIdx + 1}
                          tabIndex={isFocused ? 0 : -1}
                          data-numeric={col.numeric || undefined}
                          data-pinned={pinnedCols.has(col.id) || undefined}
                          className="m-datagrid-cell"
                          style={{ inlineSize: w }}
                          onFocus={() => setFocusCell({ row: absIdx, col: colIdx })}
                          onKeyDown={(e) => handleCellKeyDown(absIdx, colIdx, row, col, e)}
                        >
                          {isEditingCell ? (
                            <input
                              type="text"
                              className="m-datagrid-edit-input"
                              aria-label={t('dataGrid.edit', { column: col.header })}
                              value={editing.draft}
                              onChange={(e) => setEditing({ ...editing, draft: e.currentTarget.value })}
                              ref={editInput}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  onCellEdit?.(rowId, col.id, editing.draft);
                                  endEdit();
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  endEdit();
                                }
                              }}
                              onBlur={() => {
                                // Escape or Enter already closed the editor; a removed input must not commit (#188).
                                if (!editing) return;
                                onCellEdit?.(rowId, col.id, editing.draft);
                                endEdit();
                              }}
                            />
                          ) : col.cell ? (
                            col.cell(row)
                          ) : (
                            String(col.accessor(row))
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {pageSize && onPageChange && (
        <div className="m-datagrid-footer">
          <span className="m-datagrid-meta">{t('dataGrid.pageOf', { page: currentPage, total: totalPages })}</span>
          <div className="m-datagrid-pager">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
            >
              {t('dataGrid.previous')}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
            >
              {t('dataGrid.next')}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
