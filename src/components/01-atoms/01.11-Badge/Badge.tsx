import type { ComponentProps } from 'react';
import type { Size, Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Badge.css';

export interface BadgeProps extends ComponentProps<'span'> {
  tone?: Tone;
  /** soft = fondo tintado · solid = degradado lleno (úsalo para lo que debe verse primero). */
  emphasis?: 'soft' | 'solid';
  size?: Size;
}

export function Badge({ tone = 'neutral', emphasis = 'soft', size, className, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      className={cx('badge', `badge-${emphasis}`, className)}
      data-tone={tone}
      data-size={size}
    />
  );
}
