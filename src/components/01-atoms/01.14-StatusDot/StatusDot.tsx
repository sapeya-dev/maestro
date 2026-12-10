import type { ComponentProps } from 'react';
import type { Size, Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './StatusDot.css';

export interface StatusDotProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Obligatorio: el color nunca va solo (daltonismo, lectores de pantalla). */
  label: string;
  tone?: Tone;
  /** Latido para estados "en vivo". Con movimiento reducido se queda quieto. */
  pulse?: boolean;
  hideLabel?: boolean;
  size?: Size;
}

export function StatusDot({
  label,
  tone = 'neutral',
  pulse = false,
  hideLabel = false,
  size,
  className,
  ...rest
}: StatusDotProps) {
  return (
    <span
      {...rest}
      className={cx('status-dot', className)}
      data-tone={tone}
      data-size={size}
      data-pulse={pulse || undefined}
    >
      <span className="status-dot-mark" aria-hidden="true" />
      <span className={hideLabel ? 'sr-only' : undefined}>{label}</span>
    </span>
  );
}
