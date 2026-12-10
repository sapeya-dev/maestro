import type { ComponentProps } from 'react';
import type { Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import '../../../styles/field.css';
import './Textarea.css';

export interface TextareaProps extends ComponentProps<'textarea'> {
  size?: Size;
  invalid?: boolean;
}

/** Crece con el contenido (field-sizing) y nunca desborda: el usuario no pelea con el scroll interno. */
export function Textarea({ size, invalid, className, ...rest }: TextareaProps) {
  return (
    <textarea
      {...rest}
      data-size={size}
      aria-invalid={invalid || undefined}
      className={cx('field-surface', 'textarea', className)}
    />
  );
}
