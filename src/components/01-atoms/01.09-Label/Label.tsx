import type { ComponentProps } from 'react';
import type { Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Label.css';

export interface LabelProps extends ComponentProps<'label'> {
  /** required añade un asterisco visual; optional añade "(opcional)". Marca solo UNO de los dos. */
  requirement?: 'required' | 'optional';
  optionalText?: string;
  size?: Size;
}

/**
 * Proximidad (§17): la etiqueta pega con SU campo (--label-gap pequeño) y se separa
 * del campo anterior con el espacio del grupo (lo decide el contenedor, no el atom).
 */
export function Label({ requirement, optionalText = 'opcional', size, className, children, ...rest }: LabelProps) {
  return (
    <label {...rest} className={cx('label', className)} data-size={size}>
      {children}
      {requirement === 'required' && (
        <span className="label-mark" aria-hidden="true">
          *
        </span>
      )}
      {requirement === 'optional' && <span className="label-note">{optionalText}</span>}
    </label>
  );
}
