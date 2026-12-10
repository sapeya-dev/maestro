import type { ComponentProps, ElementType } from 'react';
import type { Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Text.css';

export type TextVariant = 'display' | 'title' | 'heading' | 'body' | 'caption' | 'overline';

const defaultTag: Record<TextVariant, ElementType> = {
  display: 'h1',
  title: 'h2',
  heading: 'h3',
  body: 'p',
  caption: 'span',
  overline: 'span',
};

export interface TextProps extends ComponentProps<'p'> {
  variant?: TextVariant;
  /** Cambia la etiqueta sin cambiar el aspecto (la jerarquía HTML y la visual son cosas distintas). */
  as?: ElementType;
  muted?: boolean;
  tone?: Tone;
  /** Texto en degradado de acento. Solo para un titular por pantalla. */
  gradient?: boolean;
}

export function Text({ variant = 'body', as, muted = false, tone, gradient = false, className, ...rest }: TextProps) {
  const Tag: ElementType = as ?? defaultTag[variant];
  return (
    <Tag
      {...rest}
      className={cx('text', `text-${variant}`, muted && 'text-muted', gradient && 'text-gradient', className)}
      data-tone={tone}
    />
  );
}
