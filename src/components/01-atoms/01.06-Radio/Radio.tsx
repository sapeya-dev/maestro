import type { ComponentProps, ReactNode } from 'react';
import type { Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import '../../../styles/choice.css';
import './Radio.css';

export interface RadioProps extends Omit<ComponentProps<'input'>, 'type' | 'size'> {
  label?: ReactNode;
  size?: Size;
}

/** Agrupa varios con el mismo `name`. Recognition (§15): muestra todas las opciones, no las escondas. */
export function Radio({ label, size, className, ...rest }: RadioProps) {
  const input = (
    <input {...rest} type="radio" className={cx('radio', className)} data-size={label ? undefined : size} />
  );
  if (!label) return input;
  return (
    <label className="choice" data-size={size}>
      {input}
      <span className="choice-label">{label}</span>
    </label>
  );
}
