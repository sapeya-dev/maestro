import type { ComponentProps, ReactNode } from 'react';
import type { Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import '../../../styles/choice.css';
import './Switch.css';

export interface SwitchProps extends Omit<ComponentProps<'input'>, 'type' | 'size' | 'role'> {
  label?: ReactNode;
  size?: Size;
}

/** Para ajustes que se aplican al instante. Si hace falta "Guardar", usa un Checkbox. */
export function Switch({ label, size, className, ...rest }: SwitchProps) {
  const input = (
    <input
      {...rest}
      type="checkbox"
      role="switch"
      className={cx('switch', className)}
      data-size={label ? undefined : size}
    />
  );
  if (!label) return input;
  return (
    <label className="choice" data-size={size}>
      {input}
      <span className="choice-label">{label}</span>
    </label>
  );
}
