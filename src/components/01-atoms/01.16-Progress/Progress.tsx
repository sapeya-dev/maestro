import type { ComponentProps } from 'react';
import type { CSSVars, Size, Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Progress.css';

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: string;
  /** Sin value → barra indeterminada. */
  value?: number;
  max?: number;
  /** percent: "60 %" · steps: "3 de 5 · faltan 2". */
  unit?: 'percent' | 'steps';
  showValue?: boolean;
  tone?: Tone;
  size?: Size;
}

/**
 * Goal gradient (§7): cuenta como hechos los pasos que la persona ya dio
 * (cuenta creada, email verificado) para que la barra no empiece vacía,
 * y muestra qué falta con unit="steps".
 */
export function Progress({
  label,
  value,
  max = 100,
  unit = 'percent',
  showValue = true,
  tone = 'accent',
  size,
  className,
  style,
  ...rest
}: ProgressProps) {
  const determinate = value !== undefined;
  const clamped = determinate ? Math.min(Math.max(value, 0), max) : 0;
  const ratio = max > 0 ? clamped / max : 0;

  let text: string | undefined;
  if (determinate) {
    if (clamped >= max) text = 'Completado';
    else if (unit === 'steps') text = `${clamped} de ${max} · faltan ${max - clamped}`;
    else text = `${Math.round(ratio * 100)} %`;
  }

  const vars: CSSVars = { ...style, '--p': ratio };

  return (
    <div
      {...rest}
      className={cx('progress', className)}
      data-tone={tone}
      data-size={size}
      data-indeterminate={determinate ? undefined : true}
      data-complete={determinate && clamped >= max ? true : undefined}
      style={vars}
    >
      <div className="progress-header">
        <span className="progress-label">{label}</span>
        {showValue && text && <span className="progress-value">{text}</span>}
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={determinate ? clamped : undefined}
        aria-valuetext={text}
      >
        <div className="progress-fill" />
      </div>
    </div>
  );
}
