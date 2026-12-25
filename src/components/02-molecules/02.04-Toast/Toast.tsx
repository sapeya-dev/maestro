import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type Ref,
} from 'react';
import type { IconName } from '../../../icons/registry';
import { ms, px } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale, type LocaleContextValue } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { Spinner } from '../../01-atoms/01.15-Spinner/Spinner';
import { defaultToaster, type ToastPosition, type ToastRecord, type Toaster as ToasterStore } from './store';
import './Toast.css';

export interface ToasterProps extends Omit<ComponentProps<'section'>, 'ref'>, Pick<DataApi, 'density' | 'motion'> {
  /** Queue to render. Default: the shared one behind `toast()`. */
  toaster?: ToasterStore;
  /** U19: at most 3 visible. */
  visible?: number;
  /** Logical viewport position (RTL-aware). Defaults to bottom-end. */
  position?: ToastPosition;
  /** Name of the landmark. The hotkey is added to it. */
  label?: string;
  /** Focuses the region (Sonner's Alt+T). */
  hotkey?: { altKey?: boolean; key: string };
  closeLabel?: string;
  ref?: Ref<HTMLElement>;
}

const iconFor: Record<string, IconName> = {
  success: 'circle-check',
  danger: 'circle-x',
  warning: 'warning',
  info: 'info',
  neutral: 'bell',
};

/**
 * Toaster (U19, C6, B3.4). Newest in front; older ones 14px up and 5% smaller each, text
 * hidden; the stack opens on hover or focus with 14px gaps and every timer pauses while it is
 * open (or the tab is hidden). One polite live region; toasts never steal focus.
 * Enter with --dur-base ease-out, leave with --dur-fast ease-in (M18).
 * Reduced motion: no travel, only a short fade (tokens collapse the durations).
 */
export function Toaster({
  toaster = defaultToaster,
  visible = 3,
  position = 'bottom-end',
  label: labelProp,
  hotkey = { altKey: true, key: 't' },
  closeLabel: closeLabelProp,
  density,
  motion,
  className,
  style,
  ref,
  ...rest
}: ToasterProps) {
  const { t } = useLocale();
  const translate = t;
  const label = labelProp ?? t('toast.region');
  const closeLabel = closeLabelProp ?? t('toast.close');
  const items = useSyncExternalStore(toaster.subscribe, toaster.getSnapshot, toaster.getSnapshot);
  const storePaused = useSyncExternalStore(toaster.subscribe, toaster.isPaused, toaster.isPaused);
  const region = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  // Focus recovery when the focused toast is dismissed (#206).
  const insideFocus = useRef<HTMLElement | null>(null);
  const beforeFocus = useRef<HTMLElement | null>(null);
  const toastOrder = useRef<string[]>([]);
  const liveIds = items.filter((t) => !t.leaving).map((t) => t.id);
  useLayoutEffect(() => {
    const regionEl = region.current;
    const last = insideFocus.current;
    const previousOrder = toastOrder.current;
    toastOrder.current = liveIds;
    if (!regionEl || !last) return;
    const active = document.activeElement;
    const lost = !active || active === document.body || active === last;
    const gone = !last.isConnected || Boolean(last.closest('[data-leaving]')) || Boolean(last.closest('[inert]'));
    if (!lost || !gone) return;
    insideFocus.current = null;
    const closes = [...regionEl.querySelectorAll<HTMLElement>('.m-toast:not([data-leaving]) .m-toast-close')].filter(
      (btn) => !btn.closest('[data-hidden]'),
    );
    let target: HTMLElement | null = null;
    if (closes.length > 0) {
      const goneId = last.closest<HTMLElement>('.m-toast')?.dataset.toastId;
      const at = goneId ? previousOrder.indexOf(goneId) : -1;
      const after =
        at < 0 ? undefined : previousOrder.slice(at + 1).find((id) => closes.some((c) => toastIdOf(c) === id));
      const before =
        at < 0
          ? undefined
          : previousOrder
              .slice(0, at)
              .reverse()
              .find((id) => closes.some((c) => toastIdOf(c) === id));
      const pick = after ?? before;
      target = (pick && closes.find((c) => toastIdOf(c) === pick)) || closes[0];
    } else {
      const back = beforeFocus.current;
      if (back && back.isConnected && !back.closest('[inert]')) target = back;
    }
    if (target) {
      target.focus();
      if (regionEl.contains(target)) insideFocus.current = target;
    }
  });
  const expanded = hovered || focused;
  const paused = expanded || hidden || storePaused;

  useEffect(() => {
    const onVis = () => setHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === hotkey.key.toLowerCase() && !!e.altKey === !!hotkey.altKey) {
        e.preventDefault();
        region.current?.querySelector<HTMLElement>('.m-toast button')?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [hotkey.key, hotkey.altKey]);

  // Geometry of the stack: collapsed height = front toast; expanded = visible toasts + gaps.
  const live = items.filter((t) => !t.leaving);
  const front = live[0] ? (heights[live[0].id] ?? 0) : 0;
  const gapPx = px('--toast-gap') || 14;
  const total =
    live.slice(0, visible).reduce((sum, t) => sum + (heights[t.id] ?? 0), 0) +
    gapPx * Math.max(0, Math.min(visible, live.length) - 1);

  const hotkeyText = `${hotkey.altKey ? 'Alt+' : ''}${hotkey.key.toUpperCase()}`;

  return (
    <section
      {...rest}
      ref={mergeRefs(ref, region)}
      aria-label={`${label} (${hotkeyText})`}
      tabIndex={-1}
      className={cx('m-toaster', className)}
      {...dataApi({ density, motion })}
      data-position={position}
      data-expanded={expanded || undefined}
      style={{ ...style, '--toaster-front': `${front}px`, '--toaster-total': `${total}px` } as CSSProperties}
      onPointerEnter={(e) => e.pointerType !== 'touch' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => {
        setFocused(true);
        const from = e.relatedTarget as HTMLElement | null;
        if (!from || !e.currentTarget.contains(from)) beforeFocus.current = from;
        insideFocus.current = e.target as HTMLElement;
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setFocused(false);
        // Focus left on purpose (not because the focused toast disappeared).
        if (e.relatedTarget) insideFocus.current = null;
      }}
    >
      <ol className="m-toaster-list" aria-live="polite" aria-relevant="additions text">
        {items.map((t) => {
          const index = live.indexOf(t);
          const order = index < 0 ? 0 : index;
          return (
            <ToastItem
              key={t.id}
              toast={t}
              index={order}
              hidden={index >= visible}
              offset={sumBefore(live, heights, order, gapPx)}
              paused={paused}
              closeLabel={closeLabel}
              closeLabelProp={closeLabelProp}
              translate={translate}
              toaster={toaster}
              onHeight={(h) => setHeights((prev) => (prev[t.id] === h ? prev : { ...prev, [t.id]: h }))}
            />
          );
        })}
      </ol>
    </section>
  );
}

function toastIdOf(el: HTMLElement) {
  return el.closest<HTMLElement>('.m-toast')?.dataset.toastId;
}

function sumBefore(live: ToastRecord[], heights: Record<string, number>, order: number, gap: number) {
  let s = 0;
  for (let k = 0; k < order; k++) s += (heights[live[k].id] ?? 0) + gap;
  return s;
}

/** Close buttons include the toast title so repeated toasts are told apart (#205). */
function closeLabelFor(
  title: unknown,
  closeLabel: string,
  custom: string | undefined,
  translate: LocaleContextValue['t'],
) {
  if (custom || typeof title !== 'string' || !title) return closeLabel;
  return translate('toast.closeItem', { title });
}

interface ItemProps {
  toast: ToastRecord;
  index: number;
  hidden: boolean;
  offset: number;
  paused: boolean;
  closeLabel: string;
  closeLabelProp?: string;
  translate: LocaleContextValue['t'];
  toaster: ToasterStore;
  onHeight: (h: number) => void;
}

function ToastItem({
  toast: t,
  index,
  hidden,
  offset,
  paused,
  closeLabel,
  closeLabelProp,
  translate,
  toaster,
  onHeight,
}: ItemProps) {
  const el = useRef<HTMLLIElement>(null);
  const remaining = useRef<number | null>(null);
  const onHeightRef = useRef(onHeight);
  useLayoutEffect(() => {
    onHeightRef.current = onHeight;
  });

  // Measure the natural height (the stack and the expanded offsets depend on it).
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    const measure = () =>
      onHeightRef.current(node.querySelector<HTMLElement>('.m-toast-body')?.offsetHeight ?? node.offsetHeight);
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(node);
    return () => ro?.disconnect();
  }, []);

  // Auto-dismiss with a pausable clock: the remaining time survives pauses.
  useEffect(() => {
    if (t.leaving || paused || t.loading || t.persistent) return;
    const total = t.duration ?? ms('--dur-toast');
    if (!Number.isFinite(total)) return;
    remaining.current ??= total;
    const start = performance.now();
    const timer = window.setTimeout(() => toaster.dismiss(t.id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, (remaining.current ?? total) - (performance.now() - start));
    };
  }, [paused, t.leaving, t.loading, t.persistent, t.duration, t.id, toaster]);

  // Exit (M18): fast, then removed from the queue.
  useEffect(() => {
    if (!t.leaving) return;
    const timer = window.setTimeout(() => toaster.remove(t.id), ms('--dur-collapse', el.current));
    return () => window.clearTimeout(timer);
  }, [t.leaving, t.id, toaster]);

  const tone = t.tone ?? 'neutral';
  return (
    <li
      ref={el}
      data-toast-id={t.id}
      className="m-toast"
      data-tone={tone}
      data-front={index === 0 || undefined}
      data-hidden={hidden || undefined}
      data-leaving={t.leaving || undefined}
      aria-hidden={hidden || undefined}
      inert={hidden || t.leaving || undefined}
      style={{ '--i': index, '--toast-y': `${offset}px` } as CSSProperties}
    >
      <div className="m-toast-body">
        {t.loading ? (
          <Spinner size="sm" immediate decorative className="m-toast-icon" />
        ) : (
          <Icon name={iconFor[tone]} size="sm" className="m-toast-icon" />
        )}
        <div className="m-toast-text">
          <p className="m-toast-title">{t.title}</p>
          {t.description != null && <p className="m-toast-description">{t.description}</p>}
        </div>
        {t.action && (
          <Button
            size="sm"
            variant="soft"
            className="m-toast-action"
            onClick={() => {
              t.action!.onClick();
              toaster.dismiss(t.id);
            }}
          >
            {t.action.label}
          </Button>
        )}
        <IconButton
          icon="x"
          label={closeLabelFor(t.title, closeLabel, closeLabelProp, translate)}
          size="sm"
          variant="ghost"
          tooltip={false}
          className="m-toast-close"
          onClick={() => toaster.dismiss(t.id)}
        />
      </div>
    </li>
  );
}
