import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useBusyGate } from '../../../hooks/useBusyGate';
import { useHold } from '../../../hooks/useHold';
import { useLocale } from '../../../i18n';
import { ms, px, sec } from '../../../motion/register';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi, type Shape, type Status } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Slot } from '../../../utils/slot';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import { Spinner } from '../01.15-Spinner/Spinner';
import { HoldTrash } from './HoldTrash';
import './Button.css';

export type ButtonVariant = 'solid' | 'soft' | 'outline' | 'ghost';

export interface ButtonProps extends Omit<ComponentProps<'button'>, 'ref'>, DataApi {
  variant?: ButtonVariant;
  shape?: Shape;
  iconStart?: IconSource | ReactNode;
  iconEnd?: IconSource | ReactNode;
  /** Busy: blocks double submit, sets aria-busy and (after --delay-spinner) shows the spinner. */
  loading?: boolean;
  /** Result of the work: the spinner morphs into a check or an x, then the button returns (U11). */
  status?: Status;
  onStatusEnd?: () => void;
  successLabel?: string;
  errorLabel?: string;
  /** E4: hold-to-action for irreversible actions. Fires onConfirm only after a full hold. */
  importantAction?: boolean;
  onConfirm?: () => void;
  /** B6: released early (or a short click). Open the non-hold route here, e.g. a confirm dialog. */
  onHoldFallback?: () => void;
  holdHint?: string;
  confirmedLabel?: string;
  /** Toggle buttons: sets aria-pressed and the selected state. */
  pressed?: boolean;
  block?: boolean;
  /** Render the child element (e.g. a router link) with the button styles. */
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

const isSource = (v: unknown): v is IconSource =>
  typeof v === 'string' || (typeof v === 'object' && v !== null && '$$typeof' in v && 'render' in (v as object));

function renderIcon(icon: IconSource | ReactNode, side: 'start' | 'end', hold: boolean) {
  if (icon == null || icon === false) return null;
  if (hold && icon === 'trash') return <HoldTrash />;
  if (isSource(icon)) return <Icon name={icon} className={`m-btn-icon m-btn-icon-${side}`} />;
  return (
    <span className={`m-btn-icon m-btn-icon-${side}`} aria-hidden="true">
      {icon}
    </span>
  );
}

export function Button({
  variant = 'solid',
  shape = 'pill',
  tone,
  size,
  density,
  motion,
  iconStart,
  iconEnd,
  loading = false,
  status = 'idle',
  onStatusEnd,
  successLabel: successLabelProp,
  errorLabel: errorLabelProp,
  importantAction = false,
  onConfirm,
  onHoldFallback,
  holdHint: holdHintProp,
  confirmedLabel: confirmedLabelProp,
  pressed,
  block = false,
  asChild = false,
  type = 'button',
  className,
  children,
  onClick,
  onKeyDown,
  onKeyUp,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  disabled,
  ref,
  ...rest
}: ButtonProps) {
  const { t } = useLocale();
  const successLabel = successLabelProp ?? t('common.done');
  const errorLabel = errorLabelProp ?? t('button.error');
  const holdHint = holdHintProp ?? t('button.holdHint');
  const confirmedLabel = confirmedLabelProp ?? t('button.confirmed');
  const self = useRef<HTMLButtonElement>(null);
  const hintId = useId();
  const spinning = useBusyGate(loading);
  const [result, setResult] = useState<Status>('idle');
  const [announce, setAnnounce] = useState('');
  const [seenStatus, setSeenStatus] = useState(status);

  // A new finished status is picked up while rendering (no effect → no extra paint)…
  if (status !== seenStatus) {
    setSeenStatus(status);
    if (status !== 'idle') {
      setResult(status);
      setAnnounce(status === 'success' ? successLabel : errorLabel);
    }
  }
  // …and shows for --dur-success-hold, then the button returns to its label.
  useEffect(() => {
    if (result === 'idle') return;
    const t = window.setTimeout(
      () => {
        setResult('idle');
        onStatusEnd?.();
      },
      ms('--dur-success-hold', self.current),
    );
    return () => window.clearTimeout(t);
  }, [result]); // eslint-disable-line react-hooks/exhaustive-deps

  // Errors are exaggerated (E3, M9): a short shake; reduced motion flashes the border instead.
  useMotion(
    self,
    ({ reduce, gsap }) => {
      if (result !== 'error' || !self.current) return;
      if (reduce) return;
      const d = px('--shake-distance', self.current);
      gsap.to(self.current, {
        keyframes: [{ x: -d }, { x: d }, { x: -d * 0.6 }, { x: d * 0.6 }, { x: 0 }],
        duration: sec('--dur-slow', self.current),
        ease: 'm-out',
      });
    },
    [result],
  );

  const hold = useHold(self, {
    onConfirm: () => {
      setAnnounce(confirmedLabel);
      onConfirm?.();
    },
    onEarlyRelease: () => {
      setAnnounce(holdHint);
      onHoldFallback?.();
    },
  });

  const overlay: Status | 'spin' | null = result !== 'idle' ? result : spinning ? 'spin' : null;
  const busy = loading || overlay !== null;
  const inert = disabled || loading;

  const dataProps = {
    ...dataApi({ tone, size, density, motion }, shape),
    'data-variant': variant,
    'data-block': block || undefined,
    'data-busy': overlay ? true : undefined,
    'data-result': result !== 'idle' ? result : undefined,
    'data-selected': pressed || undefined,
    'data-hold': importantAction ? hold.phase : undefined,
    'data-icon-start': iconStart != null || undefined,
    'data-icon-end': iconEnd != null || undefined,
    'data-icon-only': (children == null && (iconStart != null || iconEnd != null)) || undefined,
  };

  if (asChild) {
    return (
      <Slot {...rest} {...dataProps} ref={mergeRefs(ref, self) as Ref<HTMLElement>} className={cx('m-btn', className)}>
        {children}
      </Slot>
    );
  }

  const holdKeys = (e: KeyboardEvent<HTMLButtonElement>) => e.key === 'Enter' || e.key === ' ';

  return (
    <>
      <button
        {...rest}
        {...dataProps}
        ref={mergeRefs(ref, self)}
        type={type}
        className={cx('m-btn', 'm-focus', className)}
        disabled={disabled}
        aria-busy={busy || undefined}
        aria-pressed={pressed}
        aria-describedby={cx(rest['aria-describedby'], importantAction && hintId) || undefined}
        onClick={(e) => {
          if (inert || importantAction) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (importantAction && !inert && holdKeys(e)) {
            e.preventDefault();
            if (!e.repeat) hold.start();
          }
        }}
        onKeyUp={(e) => {
          onKeyUp?.(e);
          if (importantAction && holdKeys(e)) {
            e.preventDefault();
            hold.cancel();
          }
        }}
        onPointerDown={(e) => {
          onPointerDown?.(e);
          if (importantAction && !inert && e.button === 0) hold.start();
        }}
        onPointerUp={(e) => {
          onPointerUp?.(e);
          if (importantAction) hold.cancel();
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e);
          if (importantAction) hold.cancel();
        }}
        onPointerCancel={(e) => {
          onPointerCancel?.(e);
          if (importantAction) hold.cancel();
        }}
      >
        <span className="m-btn-content">
          {renderIcon(iconStart, 'start', importantAction)}
          {children != null && <span className="m-btn-label">{children}</span>}
          {renderIcon(iconEnd, 'end', importantAction)}
        </span>
        {overlay && (
          <span className="m-btn-overlay" aria-hidden="true">
            <Spinner decorative immediate status={overlay === 'spin' ? 'idle' : overlay} />
          </span>
        )}
        {importantAction && (
          <span id={hintId} className="m-sr-only">
            {holdHint}
          </span>
        )}
      </button>
      <span className="m-sr-only" aria-live="polite">
        {announce}
      </span>
    </>
  );
}
