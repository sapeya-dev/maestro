import { useEffect, useRef, useState, type ReactNode } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Spinner } from '../../01-atoms/01.15-Spinner/Spinner';
import { EmptyState, type EmptyVariant } from '../03.04-EmptyState/EmptyState';
import { SkeletonPreset, type SkeletonPresetName } from './presets';
import './StateBoundary.css';

const DEFAULT_TITLE = {
  empty: 'stateBoundary.empty',
  error: 'stateBoundary.error',
  offline: 'stateBoundary.offline',
  'no-permission': 'stateBoundary.noPermission',
} as const;

const SHOW_AFTER = 300;
const HOLD_FOR = 500;

export type ViewStatus = 'ready' | 'loading' | 'empty' | 'error' | 'offline' | 'no-permission' | 'partial';

export interface StateBoundaryProps extends Pick<DataApi, 'density' | 'motion'> {
  status: ViewStatus;
  /** What to draw while the first load has nothing to keep on screen. */
  preset?: SkeletonPresetName;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/**
 * State boundary (B5). Loading waits 300ms, then holds at least 500ms, and keeps the
 * previous children in place. Empty, error, offline and no-permission use EmptyState.
 * Use it around a list, card, table or form. Do not use it for a button's own spinner.
 */
export function StateBoundary({
  status,
  preset = 'list',
  title,
  description,
  children,
  density,
  motion = 'subtle',
  className,
}: StateBoundaryProps) {
  const { t } = useLocale();
  const busy = useDelayedFlag(status === 'loading', SHOW_AFTER, HOLD_FOR);
  const blocked = status === 'empty' || status === 'error' || status === 'offline' || status === 'no-permission';
  return (
    <div
      className={cx('m-state', className)}
      data-busy={busy || undefined}
      aria-busy={busy || undefined}
      {...dataApi({ density, motion })}
    >
      {blocked ? (
        <EmptyState
          variant={status as EmptyVariant}
          title={title ?? t(DEFAULT_TITLE[status as keyof typeof DEFAULT_TITLE] ?? 'stateBoundary.empty')}
          description={description}
        />
      ) : null}
      {!blocked && busy && !children ? <SkeletonPreset preset={preset} /> : null}
      {!blocked && children}
      {busy && children ? <Spinner label={t('common.loading')} immediate decorative /> : null}
      {status === 'partial' ? (
        <p className="m-state-partial" role="status">
          {t('stateBoundary.partial')}
        </p>
      ) : null}
    </div>
  );
}

function useDelayedFlag(active: boolean, delay: number, hold: number) {
  const [on, setOn] = useState(false);
  const since = useRef<number | null>(null);
  useEffect(() => {
    if (active) {
      const id = window.setTimeout(() => {
        since.current = Date.now();
        setOn(true);
      }, delay);
      return () => window.clearTimeout(id);
    }
    if (since.current == null) return;
    const wait = Math.max(0, hold - (Date.now() - since.current));
    const id = window.setTimeout(() => {
      since.current = null;
      setOn(false);
    }, wait);
    return () => window.clearTimeout(id);
  }, [active, delay, hold]);
  return on;
}
