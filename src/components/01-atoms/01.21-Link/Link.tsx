import type { ComponentProps } from 'react';
import { cx } from '../../../utils/cx';
import './Link.css';

export interface LinkProps extends ComponentProps<'a'> {
  /** Abre en pestaña nueva con rel seguro y muestra el signifier de "sale de aquí". */
  external?: boolean;
  /** Hereda el color del texto que lo rodea (el subrayado sigue marcando que es enlace). */
  subtle?: boolean;
}

export function Link({ external = false, subtle = false, className, ...rest }: LinkProps) {
  return (
    <a
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : null)}
      {...rest}
      className={cx('link', subtle && 'link-subtle', external && 'link-external', className)}
    />
  );
}
