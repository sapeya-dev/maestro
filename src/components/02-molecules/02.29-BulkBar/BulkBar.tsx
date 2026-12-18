import { useEffect } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms/01.01-Button/Button';
import './BulkBar.css';

export interface BulkAction {
  id: string;
  /** Name the action ("Eliminar 3"), never "OK". */
  label: string;
  /** Irreversible. Rendered last and held, after the reversible ones. */
  tone?: 'danger';
  onSelect: () => void;
}

export interface BulkBarProps extends Pick<DataApi, 'size' | 'density' | 'motion'> {
  count: number;
  actions: BulkAction[];
  onClear: () => void;
  className?: string;
}

/**
 * Bulk bar (C15). Shows how many rows are selected and the actions.
 * Reversible actions go first. A destructive one is last and must be held.
 * Escape clears. Use it when a list can act on many rows.
 * Do not use it for a single row's menu.
 */
export function BulkBar({ count, actions, onClear, size, density, motion = 'subtle', className }: BulkBarProps) {
  const { t } = useLocale();
  useEffect(() => {
    if (count <= 0) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClear();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [count, onClear]);
  if (count <= 0) return null;
  const ordered = [
    ...actions.filter((action) => action.tone !== 'danger'),
    ...actions.filter((action) => action.tone === 'danger'),
  ];
  const text = t('bulkBar.selected', { count });
  return (
    <div
      className={cx('m-bulk', className)}
      role="region"
      aria-label={t('bulkBar.label')}
      {...dataApi({ size, density, motion })}
    >
      <p className="m-bulk-count" role="status">
        {text}
      </p>
      <div className="m-bulk-actions">
        {ordered.map((action) => (
          <Button
            key={action.id}
            type="button"
            variant={action.tone === 'danger' ? 'outline' : 'solid'}
            tone={action.tone === 'danger' ? 'danger' : 'accent'}
            importantAction={action.tone === 'danger'}
            onClick={action.tone === 'danger' ? undefined : action.onSelect}
            onConfirm={action.tone === 'danger' ? action.onSelect : undefined}
          >
            {action.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
