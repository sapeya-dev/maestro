import type { ComponentProps, ElementType, Ref } from 'react';
import type { Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Text.css';

export type TextVariant =
  'display' | 'title' | 'heading' | 'body' | 'body-sm' | 'caption' | 'overline' | 'label' | 'code';

const defaultTag: Record<TextVariant, ElementType> = {
  display: 'h1',
  title: 'h2',
  heading: 'h3',
  body: 'p',
  'body-sm': 'p',
  caption: 'span',
  overline: 'span',
  label: 'span',
  code: 'code',
};

export interface TextProps extends Omit<ComponentProps<'p'>, 'ref'> {
  variant?: TextVariant;
  /** Change the tag without changing the look: HTML and visual hierarchy are separate. */
  as?: ElementType;
  tone?: Tone | 'muted' | 'secondary';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  /** Numbers that change: tabular figures so they do not jiggle (U6). */
  tabular?: boolean;
  truncate?: boolean;
  align?: 'start' | 'center' | 'end';
  ref?: Ref<HTMLElement>;
}

/** Typography on the token scale (C7). */
export function Text({
  variant = 'body',
  as,
  tone,
  weight,
  tabular,
  truncate,
  align,
  className,
  ref,
  ...rest
}: TextProps) {
  const Tag = (as ?? defaultTag[variant]) as 'p';
  return (
    <Tag
      {...rest}
      ref={ref as Ref<HTMLParagraphElement>}
      className={cx('m-text', className)}
      data-variant={variant}
      data-tone={tone === 'muted' || tone === 'secondary' ? undefined : tone}
      data-ink={tone === 'muted' || tone === 'secondary' ? tone : undefined}
      data-weight={weight}
      data-tabular={tabular || undefined}
      data-truncate={truncate || undefined}
      data-align={align}
    />
  );
}
