import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type Ref,
} from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useLocale } from '../../../i18n';
import { formatNumber } from '../../../intl';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { pageSlots } from './pageSlots';
import { useRememberedPageSize, type PageSizeStorage } from './useRememberedPageSize';
import './Pagination.css';

export interface PaginationProps
  extends Omit<ComponentProps<'nav'>, 'ref' | 'onChange'>, Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** Total number of pages (≥ 1). */
  count: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Pages shown on each side of the current one. */
  siblings?: number;
  /** Optional total item count to render an Intl-formatted range summary ("1–20 of 140"). */
  totalItems?: number;
  /** Controlled page size. */
  pageSize?: number;
  /** Initial page size when uncontrolled (used with `pageSizes` / `storageKey`). */
  defaultPageSize?: number;
  /** Available page size options; when provided, renders a page-size selector. */
  pageSizes?: readonly number[];
  /** Called when the user selects a new page size. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Optional storage key to remember the chosen page size (D2). */
  storageKey?: string;
  /** Optional custom storage adapter (defaults to localStorage in browsers). */
  storage?: PageSizeStorage;
  /** Renders a numeric jump-to-page input. */
  showJumpTo?: boolean;
  /** Name of the landmark. */
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
  pageLabel?: (page: number) => string;
  pageSizeLabel?: string;
  jumpToLabel?: string;
  ref?: Ref<HTMLElement>;
}

/**
 * Pagination (D2): a nav landmark; the current page is marked with aria-current and weight +
 * fill (not colour alone); previous/next are always there (disabled at the ends, never
 * removed, so nothing shifts). Supports optional remembered page size, jump-to-page input,
 * and Intl range summary. Logical chevrons flip in RTL.
 */
export function Pagination({
  count,
  page,
  defaultPage = 1,
  onPageChange,
  siblings = 1,
  totalItems,
  pageSize: pageSizeProp,
  defaultPageSize = 20,
  pageSizes,
  onPageSizeChange,
  storageKey,
  storage,
  showJumpTo = false,
  label: labelProp,
  previousLabel: previousLabelProp,
  nextLabel: nextLabelProp,
  pageLabel: pageLabelProp,
  pageSizeLabel: pageSizeLabelProp,
  jumpToLabel: jumpToLabelProp,
  size,
  density,
  motion = 'subtle',
  className,
  ref,
  ...rest
}: PaginationProps) {
  const { locale, t } = useLocale();
  const baseId = useId();
  const label = labelProp ?? t('pagination.label');
  const previousLabel = previousLabelProp ?? t('pagination.previous');
  const nextLabel = nextLabelProp ?? t('pagination.next');
  const pageLabel = pageLabelProp ?? ((p: number) => t('pagination.page', { page: p }));
  const pageSizeLabel = pageSizeLabelProp ?? t('pagination.pageSize');
  const jumpToLabel = jumpToLabelProp ?? t('pagination.jumpTo');

  const [current, setCurrent] = useControllableState(page, defaultPage, onPageChange);
  const [rememberedSize, setRememberedSize] = useRememberedPageSize(storageKey, defaultPageSize, storage);
  const activePageSize = pageSizeProp ?? rememberedSize;
  const [jumpText, setJumpText] = useState('');
  const navRef = useRef<HTMLElement>(null);
  // Which step button holds focus, so it can be handed on when that button becomes disabled (#213).
  const focusedStep = useRef<'previous' | 'next' | null>(null);

  // When the page count shrinks (filtering, bigger page size) the current page can fall past
  // the end: show the last page instead of an impossible range, and tell the parent (#155).
  const lastPage = Math.max(1, count);
  const active = Math.min(Math.max(1, current), lastPage);
  useEffect(() => {
    if (active !== current) setCurrent(active);
  }, [active, current, setCurrent]);

  // A disabled button cannot keep focus: when previous/next becomes disabled at an end while it
  // had focus, move focus to the current page button instead of letting it fall to <body> (#213).
  const atStart = active <= 1;
  const atEnd = active >= count;
  useLayoutEffect(() => {
    const step = focusedStep.current;
    if (!step) return;
    if ((step === 'previous' && !atStart) || (step === 'next' && !atEnd)) return;
    focusedStep.current = null;
    const current = document.activeElement;
    // Browsers blur a button when it becomes disabled (focus goes to <body>); jsdom keeps it focused.
    const onDisabledStep =
      current instanceof HTMLButtonElement && current.disabled && navRef.current?.contains(current);
    if (current && current !== document.body && !onDisabledStep) return;
    navRef.current?.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus();
  }, [atStart, atEnd]);

  const go = (p: number) => {
    const clamped = Math.min(count, Math.max(1, p));
    if (clamped !== active) setCurrent(clamped);
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (pageSizeProp === undefined) setRememberedSize(nextSize);
    onPageSizeChange?.(nextSize);
  };

  const handleJump = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Submit bubbles through React: do not submit a surrounding form (#154).
    event.stopPropagation();
    // Only a whole number counts: parseInt would read "2abc", "1.5" or "1e1" as a page (#217).
    const text = jumpText.trim();
    if (!/^\d+$/.test(text)) return;
    go(Number(text));
    setJumpText('');
  };

  const hasRange = totalItems !== undefined && totalItems > 0;
  const rangeStart = hasRange ? (active - 1) * activePageSize + 1 : 0;
  const rangeEnd = hasRange ? Math.min(totalItems, active * activePageSize) : 0;

  return (
    <nav
      {...rest}
      ref={mergeRefs(ref, navRef)}
      aria-label={label}
      className={cx('m-pagination', className)}
      {...dataApi({ size, density, motion })}
    >
      <div className="m-pagination-bar">
        {hasRange && (
          <p className="m-pagination-summary">
            {t('pagination.range', {
              start: formatNumber(rangeStart, locale),
              end: formatNumber(rangeEnd, locale),
              total: formatNumber(totalItems, locale),
            })}
          </p>
        )}
        <ul className="m-pagination-list">
          <li>
            <button
              type="button"
              className="m-pagination-item m-pagination-step m-focus"
              aria-label={previousLabel}
              disabled={atStart}
              onFocus={() => {
                focusedStep.current = 'previous';
              }}
              onBlur={() => {
                if (focusedStep.current === 'previous' && !atStart) focusedStep.current = null;
              }}
              onClick={() => go(active - 1)}
            >
              <Icon name="chevron-left" size="sm" className="m-pagination-chevron" />
            </button>
          </li>
          {pageSlots(count, active, siblings).map((s) =>
            typeof s === 'number' ? (
              <li key={s}>
                <button
                  type="button"
                  className="m-pagination-item m-focus"
                  aria-label={pageLabel(s)}
                  aria-current={s === active ? 'page' : undefined}
                  onClick={() => go(s)}
                >
                  {formatNumber(s, locale)}
                </button>
              </li>
            ) : (
              <li key={s} className="m-pagination-gap" aria-hidden="true">
                …
              </li>
            ),
          )}
          <li>
            <button
              type="button"
              className="m-pagination-item m-pagination-step m-focus"
              aria-label={nextLabel}
              disabled={atEnd}
              onFocus={() => {
                focusedStep.current = 'next';
              }}
              onBlur={() => {
                if (focusedStep.current === 'next' && !atEnd) focusedStep.current = null;
              }}
              onClick={() => go(active + 1)}
            >
              <Icon name="chevron-right" size="sm" className="m-pagination-chevron" />
            </button>
          </li>
        </ul>

        {pageSizes && pageSizes.length > 0 && (
          <label className="m-pagination-control" htmlFor={`${baseId}-size`}>
            <span className="m-pagination-control-label">{pageSizeLabel}</span>
            <select
              id={`${baseId}-size`}
              className="m-pagination-select m-focus"
              value={activePageSize}
              onChange={(event) => handlePageSizeChange(Number(event.target.value))}
            >
              {pageSizes.map((opt) => (
                <option key={opt} value={opt}>
                  {formatNumber(opt, locale)}
                </option>
              ))}
            </select>
          </label>
        )}

        {showJumpTo && (
          <form className="m-pagination-control" onSubmit={handleJump}>
            <label className="m-pagination-control-label" htmlFor={`${baseId}-jump`}>
              {jumpToLabel}
            </label>
            <input
              id={`${baseId}-jump`}
              type="text"
              inputMode="numeric"
              className="m-pagination-jump m-focus"
              value={jumpText}
              placeholder={String(active)}
              onChange={(event) => setJumpText(event.target.value)}
            />
          </form>
        )}
      </div>
    </nav>
  );
}
