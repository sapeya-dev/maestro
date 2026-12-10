import type { ComponentProps } from 'react';
import type { Size, Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Spinner.css';

export interface SpinnerProps extends Omit<ComponentProps<'span'>, 'children'> {
  label?: string;
  size?: Size;
  tone?: Tone;
  /**
   * Por defecto el spinner se revela tras --delay-spinner (300 ms): si lo que carga
   * tarda menos, nunca llega a verse. `immediate` lo salta (úsalo si ya lo
   * controla useBusyGate, como hace Button).
   */
  immediate?: boolean;
}

export function Spinner({ label = 'Cargando', size, tone, immediate = false, className, ...rest }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      {...rest}
      className={cx('spinner', !immediate && 'spinner-deferred', className)}
      data-size={size}
      data-tone={tone}
    >
      <span className="spinner-ring" aria-hidden="true" />
    </span>
  );
}
