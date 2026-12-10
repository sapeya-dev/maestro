import type { ComponentProps } from 'react';
import type { Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import '../../../styles/field.css';
import './Select.css';

export interface SelectProps extends Omit<ComponentProps<'select'>, 'size'> {
  size?: Size;
  invalid?: boolean;
  wrapperClassName?: string;
}

/**
 * <select> nativo a propósito: en móvil abre el selector del sistema (Jakob §2)
 * y es accesible sin trabajo extra. El chevron es el signifier (§16) de que se abre.
 */
export function Select({ size, invalid, className, wrapperClassName, children, ...rest }: SelectProps) {
  return (
    <span className={cx('select-wrap', wrapperClassName)} data-size={size}>
      <select {...rest} aria-invalid={invalid || undefined} className={cx('field-surface', 'select', className)}>
        {children}
      </select>
    </span>
  );
}
