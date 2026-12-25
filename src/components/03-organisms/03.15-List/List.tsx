import { useCallback, useRef, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Checkbox } from '../../01-atoms/01.05-Checkbox/Checkbox';
import { Skeleton } from '../../01-atoms/01.17-Skeleton/Skeleton';
import { Text } from '../../01-atoms/01.24-Text/Text';
import './List.css';

export interface ListSection<T> {
  readonly id: string;
  readonly title: string;
  readonly items: ReadonlyArray<T>;
}

export interface ListProps<T> extends Pick<DataApi, 'density' | 'motion'> {
  /** Accessible name for the list/feed. */
  label: string;
  /** Flat items (use either `items` or `sections`). */
  items?: ReadonlyArray<T>;
  /** Grouped sections rendered with sticky headers. */
  sections?: ReadonlyArray<ListSection<T>>;
  getItemId: (item: T) => string;
  getItemLabel?: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Shows layout-matched skeleton rows when true. */
  loading?: boolean;
  skeletonCount?: number;
  empty?: ReactNode;
  /** Optional controlled selection set; supports shift-click range selection. */
  selectedIds?: ReadonlySet<string>;
  onSelectionChange?: (next: Set<string>) => void;
  className?: string;
}

/**
 * List / feed organism (D3 / V10):
 * - Sticky section headers for grouped feeds.
 * - `content-visibility: auto` on rows for fast rendering of long lists.
 * - Matching skeleton rows while loading.
 * - Optional checkbox selection with shift-click range support.
 */
export function List<T>({
  label,
  items,
  sections,
  getItemId,
  getItemLabel = (item) => getItemId(item),
  renderItem,
  loading = false,
  skeletonCount = 4,
  empty: emptyProp,
  selectedIds,
  onSelectionChange,
  density,
  motion,
  className,
}: ListProps<T>) {
  const { t } = useLocale();
  const empty = emptyProp ?? t('list.empty');
  const lastClickedRef = useRef<number | null>(null);

  const normalizedSections: ReadonlyArray<ListSection<T>> = sections
    ? sections
    : [{ id: '__default', title: '', items: items ?? [] }];

  const flatIds = normalizedSections.flatMap((s) => s.items.map(getItemId));
  const selectable = selectedIds !== undefined && onSelectionChange !== undefined;

  const toggleIndex = useCallback(
    (flatIndex: number, shiftKey: boolean) => {
      if (!selectedIds || !onSelectionChange) return;
      const next = new Set(selectedIds);
      const id = flatIds[flatIndex];
      if (!id) return;

      if (shiftKey && lastClickedRef.current !== null) {
        const [start, end] = [lastClickedRef.current, flatIndex].sort((a, b) => a - b);
        const shouldSelect = !selectedIds.has(id);
        for (let i = start; i <= end; i += 1) {
          const rangeId = flatIds[i];
          if (shouldSelect) next.add(rangeId);
          else next.delete(rangeId);
        }
      } else if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      lastClickedRef.current = flatIndex;
      onSelectionChange(next);
    },
    [selectedIds, onSelectionChange, flatIds],
  );

  if (loading) {
    return (
      <div className={cx('m-list', className)} aria-busy="true" aria-label={label} {...dataApi({ density, motion })}>
        <ul className="m-list-rows">
          {Array.from({ length: skeletonCount }, (_, i) => (
            <li key={i} className="m-list-row">
              <div className="m-list-row-body">
                <Skeleton style={{ inlineSize: '60%' }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (flatIds.length === 0) {
    return (
      <div className={cx('m-list', className)} aria-label={label} {...dataApi({ density, motion })}>
        <div className="m-list-empty">
          <Text variant="body-sm" color="secondary">
            {empty}
          </Text>
        </div>
      </div>
    );
  }

  let runningIndex = 0;

  return (
    <div className={cx('m-list', className)} role="region" aria-label={label} {...dataApi({ density, motion })}>
      {normalizedSections.map((section) => (
        <div key={section.id} className="m-list-group">
          {section.title && (
            <div className="m-list-header">
              <Text variant="overline">{section.title}</Text>
            </div>
          )}
          <ul className="m-list-rows">
            {section.items.map((item) => {
              const id = getItemId(item);
              const idx = runningIndex++;
              const selected = selectedIds?.has(id) ?? false;
              return (
                <li key={id} className="m-list-row" data-selected={selected || undefined}>
                  {selectable && (
                    <Checkbox
                      label={t('list.select', { label: getItemLabel(item) })}
                      checked={selected}
                      onChange={() => undefined}
                      onClick={(e) => toggleIndex(idx, e.shiftKey)}
                    />
                  )}
                  <div className="m-list-row-body">{renderItem(item)}</div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
