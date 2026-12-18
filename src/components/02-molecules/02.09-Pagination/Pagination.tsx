import type { ComponentProps, Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { pageSlots } from './pageSlots';
import './Pagination.css';

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'ref' | 'onChange'>, Pick<DataApi, 'size' | 'density'> {
  /** Total number of pages (≥ 1). */
  count: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Pages shown on each side of the current one. */
  siblings?: number;
  /** Name of the landmark. */
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
  pageLabel?: (page: number) => string;
  ref?: Ref<HTMLElement>;
}

/**
 * Pagination (D2): a nav landmark; the current page is marked with aria-current and weight +
 * fill (not colour alone); previous/next are always there (disabled at the ends, never
 * removed, so nothing shifts). Logical chevrons flip in RTL.
 */
export function Pagination({
  count, page, defaultPage = 1, onPageChange, siblings = 1, label: labelProp,
  previousLabel: previousLabelProp, nextLabel: nextLabelProp, pageLabel: pageLabelProp,
  size, density, className, ref, ...rest
}: PaginationProps) {
  const { t } = useLocale();
  const label = labelProp ?? t('pagination.label');
  const previousLabel = previousLabelProp ?? t('pagination.previous');
  const nextLabel = nextLabelProp ?? t('pagination.next');
  const pageLabel = pageLabelProp ?? ((p: number) => t('pagination.page', { page: p }));
  const [current, setCurrent] = useControllableState(page, defaultPage, onPageChange);
  const go = (p: number) => p !== current && setCurrent(Math.min(count, Math.max(1, p)));
  return (
    <nav {...rest} ref={ref} aria-label={label} className={cx('m-pagination', className)} {...dataApi({ size, density })}>
      <ul className="m-pagination-list">
        <li>
          <button type="button" className="m-pagination-item m-pagination-step m-focus" aria-label={previousLabel} disabled={current <= 1} onClick={() => go(current - 1)}>
            <Icon name="chevron-left" size="sm" className="m-pagination-chevron" />
          </button>
        </li>
        {pageSlots(count, current, siblings).map((s) =>
          typeof s === 'number' ? (
            <li key={s}>
              <button
                type="button"
                className="m-pagination-item m-focus"
                aria-label={pageLabel(s)}
                aria-current={s === current ? 'page' : undefined}
                onClick={() => go(s)}
              >
                {s}
              </button>
            </li>
          ) : (
            <li key={s} className="m-pagination-gap" aria-hidden="true">…</li>
          ),
        )}
        <li>
          <button type="button" className="m-pagination-item m-pagination-step m-focus" aria-label={nextLabel} disabled={current >= count} onClick={() => go(current + 1)}>
            <Icon name="chevron-right" size="sm" className="m-pagination-chevron" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
