import type { ComponentProps } from 'react';
import { glyphVar, type Glyph } from '../../../styles/glyphs';
import type { CSSVars, Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Icon.css';

export interface IconProps extends Omit<ComponentProps<'span'>, 'children'> {
  name: Glyph;
  /** Si lo pasas, el icono es informativo (role="img"). Sin label es decorativo. */
  label?: string;
  size?: Size;
}

export function Icon({ name, label, size, className, style, ...rest }: IconProps) {
  const vars: CSSVars = { ...style, '--glyph': glyphVar(name) };
  return (
    <span
      {...rest}
      className={cx('icon', className)}
      data-size={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={vars}
    />
  );
}
