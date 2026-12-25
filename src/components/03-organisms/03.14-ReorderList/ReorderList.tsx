import { useCallback, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import './ReorderList.css';

export interface ReorderItem {
  readonly id: string;
  /** Accessible label announced when moving the item (e.g. "Step 1"). */
  readonly label: string;
}

export interface ReorderListProps<T extends ReorderItem> extends Pick<DataApi, 'density' | 'motion'> {
  /** Accessible name for the reorderable list. */
  label: string;
  items: ReadonlyArray<T>;
  onReorder: (nextItems: T[]) => void;
  renderItem: (item: T, index: number) => ReactNode;
  moveUpLabel?: (item: T) => string;
  moveDownLabel?: (item: T) => string;
  className?: string;
}

function moveItem<T>(list: ReadonlyArray<T>, from: number, to: number): T[] {
  const copy = [...list];
  const [picked] = copy.splice(from, 1);
  copy.splice(to, 0, picked);
  return copy;
}

/**
 * Accessible drag-and-drop and keyboard reorderable list organism (C15 / B6):
 * - Pointer drag-and-drop reordering on items.
 * - Full keyboard alternative (`Alt+ArrowUp` / `Alt+ArrowDown` + move buttons).
 * - Announces every move via `aria-live="polite"` ("Item moved to position X of Y").
 */
export function ReorderList<T extends ReorderItem>({
  label,
  items,
  onReorder,
  renderItem,
  moveUpLabel: moveUpLabelProp,
  moveDownLabel: moveDownLabelProp,
  density,
  motion,
  className,
}: ReorderListProps<T>) {
  const { t } = useLocale();
  const moveUpLabel = moveUpLabelProp ?? ((item: ReorderItem) => t('reorder.moveUp', { label: item.label }));
  const moveDownLabel = moveDownLabelProp ?? ((item: ReorderItem) => t('reorder.moveDown', { label: item.label }));
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const commitMove = useCallback(
    (from: number, to: number) => {
      if (from === to || to < 0 || to >= items.length) return;
      const item = items[from];
      const next = moveItem(items, from, to);
      onReorder(next);
      setAnnouncement(t('reorder.moved', { label: item.label, position: to + 1, count: items.length }));
    },
    [items, onReorder, t],
  );

  const handleKeyDown = useCallback(
    (index: number, event: KeyboardEvent<HTMLLIElement>) => {
      if (!event.altKey) return;
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        commitMove(index, index - 1);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        commitMove(index, index + 1);
      }
    },
    [commitMove],
  );

  return (
    <div {...dataApi({ density, motion })}>
      <ol aria-label={label} className={cx('m-reorder', className)}>
        {items.map((item, index) => (
          // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- drag-and-drop paired with Move up/down buttons
          <li
            key={item.id}
            draggable
            data-dragging={dragIndex === index || undefined}
            className="m-reorder-item"
            onKeyDown={(e) => handleKeyDown(index, e)}
            onDragStart={() => setDragIndex(index)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (dragIndex !== null) commitMove(dragIndex, index);
              setDragIndex(null);
            }}
            onDragEnd={() => setDragIndex(null)}
          >
            <span className="m-reorder-handle" aria-hidden="true">
              <Icon name="menu" size="sm" />
            </span>
            <div className="m-reorder-content">{renderItem(item, index)}</div>
            <div className="m-reorder-controls">
              <IconButton
                size="sm"
                variant="ghost"
                icon="chevron-up"
                label={moveUpLabel(item)}
                disabled={index === 0}
                onClick={() => commitMove(index, index - 1)}
              />
              <IconButton
                size="sm"
                variant="ghost"
                icon="chevron-down"
                label={moveDownLabel(item)}
                disabled={index === items.length - 1}
                onClick={() => commitMove(index, index + 1)}
              />
            </div>
          </li>
        ))}
      </ol>
      <span className="m-reorder-sr" role="status" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
