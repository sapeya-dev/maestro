import { useState } from 'react';
import type { ComponentProps } from 'react';
import type { CSSVars, Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Avatar.css';

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Obligatorio: es el alt de la imagen y la fuente de las iniciales y del color. */
  name: string;
  src?: string;
  size?: Size;
  /** Anillo en degradado (p. ej. "tiene novedades"). */
  ring?: boolean;
}

const initialsOf = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

/** Mismo nombre → mismo color, siempre. */
const hueOf = (name: string): number => {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
};

export function Avatar({ name, src, size, ring = false, className, style, ...rest }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>();
  const showImage = Boolean(src) && src !== failedSrc;
  const vars: CSSVars = { ...style, '--avatar-hue': hueOf(name) };

  return (
    <span {...rest} className={cx('avatar', className)} data-size={size} data-ring={ring || undefined} style={vars}>
      {showImage ? (
        <img className="avatar-face" src={src} alt={name} onError={() => setFailedSrc(src)} />
      ) : (
        <span className="avatar-face avatar-initials" role="img" aria-label={name}>
          {initialsOf(name)}
        </span>
      )}
    </span>
  );
}
