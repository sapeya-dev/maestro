import { useState, type ComponentProps, type Ref } from 'react';
import type { IconName } from '../../../icons/registry';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon } from '../01.22-Icon/Icon';
import { Tooltip } from '../01.20-Tooltip/Tooltip';
import './Avatar.css';

export type AvatarStatus = 'online' | 'away' | 'busy' | 'offline';

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'ref'>, Pick<DataApi, 'size'> {
  /** Required: alt text, initials and the accessible name. */
  name: string;
  src?: string;
  /** Presence shown as an icon (E10): check, ~, minus, moon. Never a coloured dot alone. */
  status?: AvatarStatus;
  statusLabels?: Partial<Record<AvatarStatus, string>>;
  shape?: 'circle' | 'rounded';
  ref?: Ref<HTMLSpanElement>;
}

const statusIcon: Record<AvatarStatus, IconName> = { online: 'check', away: 'tilde', busy: 'minus', offline: 'moon' };

const STATUS_KEY = {
  online: 'avatar.status.online',
  away: 'avatar.status.away',
  busy: 'avatar.status.busy',
  offline: 'avatar.status.offline',
} as const;

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');

/**
 * Avatar (D1): image, then initials, then a generic icon. The status badge sits in a notch cut
 * out of the avatar (E11: border-shape where supported, mask fallback elsewhere).
 */
export function Avatar({
  name,
  src,
  status,
  statusLabels,
  shape = 'circle',
  size,
  className,
  ref,
  ...rest
}: AvatarProps) {
  const { t } = useLocale();
  const [failed, setFailed] = useState(false);
  const label = status ? (statusLabels?.[status] ?? t(STATUS_KEY[status])) : undefined;
  const letters = initials(name);
  const face =
    src && !failed ? (
      <img className="m-avatar-img" src={src} alt="" onError={() => setFailed(true)} />
    ) : letters ? (
      <span className="m-avatar-initials" aria-hidden="true">
        {letters}
      </span>
    ) : (
      <Icon name="user" className="m-avatar-fallback" />
    );

  return (
    <span
      {...rest}
      ref={ref}
      className={cx('m-avatar', className)}
      {...dataApi({ size })}
      data-shape={shape}
      data-status={status}
      role="img"
      aria-label={label ? `${name}, ${label}` : name}
    >
      <span className="m-avatar-face">{face}</span>
      {status && (
        <Tooltip content={label} describe={false}>
          <span className="m-avatar-status" data-status={status} aria-hidden="true">
            <Icon name={statusIcon[status]} />
          </span>
        </Tooltip>
      )}
    </span>
  );
}
