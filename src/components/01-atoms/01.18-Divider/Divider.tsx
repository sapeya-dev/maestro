import type { ComponentProps } from 'react';
import { cx } from '../../../utils/cx';
import './Divider.css';

export interface DividerProps extends ComponentProps<'div'> {
  orientation?: 'horizontal' | 'vertical';
  /** Extremos que se desvanecen, para separar secciones sin cortar la página. */
  fade?: boolean;
}

/**
 * Úsalo con medida: si el espacio ya separa los grupos (§17), el divisor sobra.
 * Con children es un separador con texto ("o continúa con").
 */
export function Divider({ orientation = 'horizontal', fade = false, className, children, ...rest }: DividerProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      {...rest}
      className={cx('divider', `divider-${orientation}`, fade && 'divider-fade', Boolean(children) && 'divider-labelled', className)}
    >
      {children}
    </div>
  );
}
