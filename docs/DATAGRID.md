# DataGrid (`DataGrid`)

## Overview (#38)

`DataGrid` is Maestro's high-density, virtualized data grid organism built for large datasets (hundreds to 10,000+ rows). Use `Table` for small static/paginated tables; use `DataGrid` when you need row windowing, column management, inline filtering, or full `role="grid"` cell navigation.

## 10,000-Row Performance Budget

- **Windowing:** `DataGrid` uses fixed-height row virtualization (`useVirtualList`, default `rowHeight={44}`, `overscan={4}`).
- **DOM node cap:** For a `360px` viewport and `10,000` rows, at most `ceil(360 / 44) + 8 = 17` data rows are mounted in the DOM at any instant (verified in `DataGrid.test.tsx`).
- **Accessibility invariants:** `aria-rowcount={totalRows + 1}` and 1-indexed `aria-rowindex` / `aria-colindex` keep screen-reader row position accurate despite virtualization.
- **Target frame budget:** Scroll updates only recompute `startIndex`/`endIndex` slices and a single `translateY` offset (< 4 ms per frame at 10k rows on M1-class hardware, well under the 16.6 ms 60 fps budget).

## Keyboard Navigation Map (`role="grid"`)

| Key                                      | Action                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| `ArrowUp` / `ArrowDown`                  | Move cell focus one row up/down                                                            |
| `ArrowLeft` / `ArrowRight`               | Move cell focus one column left/right                                                      |
| `Home` / `End`                           | First / last cell in current row (`Ctrl+Home` / `Ctrl+End` for first/last row)             |
| `PageUp` / `PageDown`                    | Jump by one viewport height of rows                                                        |
| `Enter` (on `editable` cell)             | Start inline edit; `Enter` commits, `Escape` cancels                                       |
| Resize handle `ArrowLeft` / `ArrowRight` | Shrink / widen column by `16px` without pointer drag                                       |
| Columns menu                             | Keyboard-accessible toggle for column visibility, pinning to start, and left/right reorder |

## Client vs. Server Contract

- `mode="client"` (default): `DataGrid` filters, sorts, and slices pages in memory.
- `mode="server"`: `DataGrid` renders `rows` as-is and delegates `onSortChange`, `onFiltersChange`, and `onPageChange` alongside `totalRows` so the server controls querying and pagination.
