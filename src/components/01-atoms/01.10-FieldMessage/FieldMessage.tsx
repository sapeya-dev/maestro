import type { ComponentProps } from 'react';
import type { Size, Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './FieldMessage.css';

export interface FieldMessageProps extends ComponentProps<'p'> {
  tone?: Tone;
  size?: Size;
}

/**
 * Ayuda o error bajo un campo. Une el campo con aria-describedby={id}.
 * El error explica qué pasó y cómo arreglarlo; no se disculpa ni es vago.
 */
export function FieldMessage({ tone = 'neutral', size, className, ...rest }: FieldMessageProps) {
  return (
    <p
      role={tone === 'danger' ? 'alert' : undefined}
      {...rest}
      className={cx('field-message', className)}
      data-tone={tone}
      data-size={size}
    />
  );
}
