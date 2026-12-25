import { useLayoutEffect, useRef, type ComponentProps, type Ref } from 'react';
import { useLocale } from '../../../i18n';
import { formatNumber } from '../../../intl';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms/01.01-Button/Button';
import './Pagination.css';

export interface LoadMoreProps
  extends Omit<ComponentProps<'div'>, 'ref'>, Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** Number of items currently shown. */
  loaded: number;
  /** Total number of items available. */
  total: number;
  /** Disables repeated clicks and renders the Button busy state. */
  loading?: boolean;
  /** Called when the user requests the next batch. */
  onLoadMore: () => void;
  /** Custom button label. Defaults to i18n `pagination.loadMore`. */
  buttonLabel?: string;
  /** Custom count summary formatter. Defaults to i18n `pagination.showing`. */
  formatShowing?: (loaded: string, total: string) => string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * LoadMore pagination variant (D2, C5.7): displays a formatted count summary
 * ("Showing 20 of 140") and a busy-safe button to fetch the next batch.
 */
export function LoadMore({
  loaded,
  total,
  loading = false,
  onLoadMore,
  buttonLabel,
  formatShowing,
  size,
  density,
  motion = 'subtle',
  className,
  ref,
  ...rest
}: LoadMoreProps) {
  const { locale, t } = useLocale();
  const safeLoaded = Math.min(loaded, total);
  const formattedLoaded = formatNumber(safeLoaded, locale);
  const formattedTotal = formatNumber(total, locale);
  const summary = formatShowing
    ? formatShowing(formattedLoaded, formattedTotal)
    : t('pagination.showing', { loaded: formattedLoaded, total: formattedTotal });
  const hasMore = safeLoaded < total;
  const summaryRef = useRef<HTMLParagraphElement>(null);
  // Set while the button holds focus; stays set if the button is removed, and is cleared when
  // focus moves elsewhere on purpose.
  const hadFocus = useRef(false);

  // Once everything is loaded the button is removed: if it had focus, move focus to the summary
  // instead of letting it fall to <body> (#214).
  useLayoutEffect(() => {
    if (hasMore || !hadFocus.current) return;
    hadFocus.current = false;
    const active = document.activeElement;
    if (!active || active === document.body) summaryRef.current?.focus();
  }, [hasMore]);

  return (
    <div {...rest} ref={ref} className={cx('m-load-more', className)} {...dataApi({ size, density, motion })}>
      <p ref={summaryRef} tabIndex={-1} className="m-pagination-summary" role="status" aria-live="polite">
        {summary}
      </p>
      {hasMore && (
        <Button
          variant="outline"
          size={size}
          density={density}
          motion={motion}
          loading={loading}
          onFocus={() => {
            hadFocus.current = true;
          }}
          onBlur={(event) => {
            if (event.relatedTarget) hadFocus.current = false;
          }}
          onClick={onLoadMore}
        >
          {buttonLabel ?? t('pagination.loadMore')}
        </Button>
      )}
    </div>
  );
}
