import type { ComponentProps } from 'react';
import { cx } from '../../../utils/cx';
import './Surface.css';

export interface SurfaceProps extends ComponentProps<'div'> {
  as?: 'div' | 'section' | 'article' | 'aside' | 'li';
  variant?: 'solid' | 'glass' | 'outline' | 'aurora';
  elevation?: 0 | 1 | 2 | 3;
}

/**
 * Common region (§14): lo que está dentro de la misma caja se lee como un grupo.
 * Regla: padding interno > hueco entre cajas, y como mucho dos niveles de caja.
 * Un Surface dentro de otro se aplana solo; a partir del tercero desaparece.
 */
export function Surface({ as = 'div', variant = 'solid', elevation = 1, className, ...rest }: SurfaceProps) {
  const Tag = as as 'div'; // todas las etiquetas admitidas aceptan los mismos atributos
  return <Tag {...rest} className={cx('surface', `surface-${variant}`, className)} data-elevation={elevation} />;
}
