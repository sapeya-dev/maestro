import type { ComponentProps, Ref } from 'react';
import type { IconName } from '../../../icons/registry';
import { dataApi, type DataApi, type Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon } from '../01.22-Icon/Icon';
import './StatusDot.css';

export type StatusKind = 'active' | 'pending' | 'error' | 'paused' | 'offline' | 'warning';

export interface StatusDotProps extends Omit<ComponentProps<'span'>, 'ref'>, Pick<DataApi, 'size' | 'motion'> {
  status: StatusKind;
  /** Required text (E10): shown, or kept for screen readers with hideLabel. */
  label: string;
  hideLabel?: boolean;
  /** Breathing ring for live states; stops under reduced motion. */
  pulse?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

const map: Record<StatusKind, { icon: IconName; tone: Tone }> = {
  active: { icon: 'check', tone: 'success' },
  pending: { icon: 'tilde', tone: 'warning' },
  error: { icon: 'x', tone: 'danger' },
  warning: { icon: 'warning', tone: 'warning' },
  paused: { icon: 'minus', tone: 'neutral' },
  offline: { icon: 'moon', tone: 'neutral' },
};

/**
 * Status indicator (E10): an icon inside the dot carries the meaning (check = active,
 * ~ = pending…), the label names it, colour only reinforces. Never colour alone.
 */
export function StatusDot({
  status,
  label,
  hideLabel = false,
  pulse = false,
  size,
  motion,
  className,
  ref,
  ...rest
}: StatusDotProps) {
  const { icon, tone } = map[status];
  return (
    <span
      {...rest}
      ref={ref}
      className={cx('m-status', className)}
      {...dataApi({ tone, size, motion })}
      data-status={status}
      data-pulse={pulse || undefined}
      title={hideLabel ? label : rest.title}
    >
      <span className="m-status-dot" aria-hidden="true">
        <Icon name={icon} />
      </span>
      <span className={hideLabel ? 'm-sr-only' : 'm-status-label'}>{label}</span>
    </span>
  );
}
