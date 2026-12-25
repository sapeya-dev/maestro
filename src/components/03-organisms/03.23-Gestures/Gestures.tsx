import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Button } from '../../01-atoms';
import './Gestures.css';

const EDGE_GUARD_PX = 20;

export interface SwipeRowProps extends Pick<DataApi, 'density' | 'motion'> {
  children: ReactNode;
  /** Accessible label for the primary swipe action (also exposed as a visible button alternative). */
  actionLabel: string;
  onAction: () => void;
  /** Optional Undo callback triggered after completing the action. */
  onUndo?: () => void;
  /** Horizontal distance (px) required to trigger the swipe action. Default 96. */
  thresholdPx?: number;
  className?: string;
}

/**
 * SwipeRow organism (#52):
 * - Ignores gestures starting within 20px of the viewport edge (OS back-gesture guard).
 * - Always exposes an explicit button alternative so keyboard and non-touch users never depend on swiping.
 * - Supports optional inline Undo action.
 */
export function SwipeRow({
  children,
  actionLabel,
  onAction,
  onUndo,
  thresholdPx = 96,
  density,
  motion,
  className,
}: SwipeRowProps) {
  const { t } = useLocale();
  const startX = useRef<number | null>(null);
  const [offset, setOffset] = useState(0);
  const [completed, setCompleted] = useState(false);

  const triggerAction = () => {
    setOffset(0);
    setCompleted(true);
    onAction();
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
    if (e.clientX < EDGE_GUARD_PX || e.clientX > vw - EDGE_GUARD_PX) return;
    startX.current = e.clientX;
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;
    const dx = Math.min(0, e.clientX - startX.current);
    setOffset(Math.max(-thresholdPx * 1.25, dx));
  };

  const handlePointerUp = () => {
    if (startX.current === null) return;
    startX.current = null;
    if (Math.abs(offset) >= thresholdPx) {
      triggerAction();
    } else {
      setOffset(0);
    }
  };

  return (
    <div
      className={cx('m-swipe-row', className)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startX.current = null;
        setOffset(0);
      }}
      {...dataApi({ density, motion })}
    >
      <div className="m-swipe-row-content" style={{ transform: `translateX(${offset}px)` }}>
        {children}
      </div>
      <div className="m-swipe-row-actions">
        {completed && onUndo ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCompleted(false);
              onUndo();
            }}
          >
            {t('swipeRow.undo')}
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={triggerAction}>
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

export interface PullToRefreshProps extends Pick<DataApi, 'density' | 'motion'> {
  onRefresh: () => void | Promise<void>;
  refreshing?: boolean;
  /** Vertical pull threshold in px. Default 64. */
  thresholdPx?: number;
  children: ReactNode;
  className?: string;
}

/**
 * PullToRefresh organism (#52):
 * - Visible pull threshold + rubber-band resistance.
 * - Always provides an accessible Refresh button alternative.
 */
export function PullToRefresh({
  onRefresh,
  refreshing = false,
  thresholdPx = 64,
  children,
  density,
  motion,
  className,
}: PullToRefreshProps) {
  const { t } = useLocale();
  const startY = useRef<number | null>(null);
  const [pull, setPull] = useState(0);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.clientY < EDGE_GUARD_PX) return;
    startY.current = e.clientY;
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (startY.current === null) return;
    const dy = Math.max(0, e.clientY - startY.current);
    // Rubber-band resistance
    setPull(Math.min(thresholdPx * 1.5, Math.round(dy * 0.5)));
  };

  const handlePointerUp = () => {
    if (startY.current === null) return;
    startY.current = null;
    if (pull >= thresholdPx && !refreshing) {
      void onRefresh();
    }
    setPull(0);
  };

  return (
    <div
      className={cx('m-pull-refresh', className)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startY.current = null;
        setPull(0);
      }}
      {...dataApi({ density, motion })}
    >
      <div className="m-pull-refresh-bar">
        <span role="status" aria-live="polite">
          {refreshing
            ? t('pullToRefresh.refreshing')
            : pull >= thresholdPx
              ? t('pullToRefresh.release')
              : t('pullToRefresh.pull')}
        </span>
        <Button variant="ghost" size="sm" disabled={refreshing} onClick={() => void onRefresh()}>
          {t('pullToRefresh.refresh')}
        </Button>
      </div>
      <div>{children}</div>
    </div>
  );
}
