import { useState, type ComponentProps, type ReactNode, type Ref, type TransitionEvent } from 'react';
import type { IconName } from '../../../icons/registry';
import { useControllableState } from '../../../hooks/useControllableState';
import { dataApi, type DataApi, type Motion, type Tone } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { rememberDismissed, wasDismissed } from './dismissed';
import './Alert.css';

export type AlertVariant = 'inline' | 'banner';

const TONE_ICON: Record<Tone, IconName> = {
  neutral: 'info',
  accent: 'sparkles',
  success: 'circle-check',
  warning: 'warning',
  danger: 'circle-x',
  info: 'info',
};

const liveRole = (tone: Tone): 'alert' | 'status' => (tone === 'danger' || tone === 'warning' ? 'alert' : 'status');

export interface AlertProps
  extends Omit<ComponentProps<'div'>, 'ref' | 'title'>, Pick<DataApi, 'tone' | 'density' | 'motion'> {
  variant?: AlertVariant;
  /** Banner only: stays at the top of the scroll parent. */
  sticky?: boolean;
  title?: ReactNode;
  /** One action. Not a second close. */
  action?: ReactNode;
  dismissible?: boolean;
  dismissed?: boolean;
  defaultDismissed?: boolean;
  onDismissedChange?: (dismissed: boolean) => void;
  /** Uncontrolled: starts dismissed when this key is already stored, and stores it on close. */
  storageKey?: string;
  closeLabel?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Alert (D2, C14, B6). Tone icon plus text, optional action, optional close.
 * Danger and warning use role="alert"; the rest use role="status". Paint is steps 2, 6 and 11.
 * Use for inline status, a form summary or a notice people can dismiss. Do not use for a toast
 * (that queue is separate) or for an empty view. Motion is subtle (fade). `none` skips it.
 * Dismissal can be controlled, or remembered with `storageKey` / `wasDismissed`.
 */
export function Alert({
  tone = 'neutral',
  variant = 'inline',
  sticky = false,
  title,
  action,
  children,
  dismissible = false,
  dismissed: dismissedProp,
  defaultDismissed = false,
  onDismissedChange,
  storageKey,
  closeLabel: closeLabelProp,
  density,
  motion = 'subtle',
  className,
  ref,
  ...rest
}: AlertProps) {
  const { t } = useLocale();
  const closeLabel = closeLabelProp ?? t('common.close');
  const dismiss = useAlertDismiss({
    dismissed: dismissedProp,
    defaultDismissed,
    onDismissedChange,
    storageKey,
    motion,
  });
  if (dismiss.hidden) return null;
  const canClose = dismissible || storageKey != null || onDismissedChange != null;
  return (
    <div
      {...rest}
      ref={ref}
      role={liveRole(tone)}
      className={cx('m-alert', className)}
      data-variant={variant}
      data-sticky={sticky || undefined}
      data-leaving={dismiss.leaving || undefined}
      onTransitionEnd={dismiss.done}
      {...dataApi({ tone, density, motion })}
    >
      <Icon name={TONE_ICON[tone]} />
      <div className="m-alert-copy">
        {title != null && <p className="m-alert-title">{title}</p>}
        <div className="m-alert-text">{children}</div>
      </div>
      {action}
      {canClose && (
        <IconButton icon="x" label={closeLabel} tooltip={false} variant="ghost" size="sm" onClick={dismiss.close} />
      )}
    </div>
  );
}

function useAlertDismiss({
  dismissed: dismissedProp,
  defaultDismissed,
  onDismissedChange,
  storageKey,
  motion,
}: {
  dismissed?: boolean;
  defaultDismissed: boolean;
  onDismissedChange?: (dismissed: boolean) => void;
  storageKey?: string;
  motion: Motion;
}) {
  const [dismissed, setDismissed] = useControllableState(
    dismissedProp,
    defaultDismissed || (storageKey ? wasDismissed(storageKey) : false),
    onDismissedChange,
  );
  const [leaving, setLeaving] = useState(false);
  const close = () => {
    rememberDismissed(storageKey);
    if (motion === 'none') setDismissed(true);
    else setLeaving(true);
  };
  const done = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName !== 'opacity' || !leaving) return;
    setLeaving(false);
    setDismissed(true);
  };
  return { hidden: dismissed, leaving, close, done };
}
