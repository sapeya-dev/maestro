import type { ComponentProps } from 'react';
import { useBusyGate } from '../../../hooks/useBusyGate';
import { glyphVar, type Glyph } from '../../../styles/glyphs';
import type { CSSVars, Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Spinner } from '../01.15-Spinner/Spinner';
import './Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'tinted' | 'plain' | 'destructive' | 'glass';

export interface ButtonProps extends ComponentProps<'button'> {
  /** Propósito visual. primary = la acción principal de la pantalla (una sola). */
  variant?: ButtonVariant;
  size?: Size;
  /** Mientras es true: bloquea clics, marca aria-busy y (pasado --delay-spinner) muestra spinner. */
  loading?: boolean;
  /** Icono antes/después del texto, pintado por ::before / ::after. */
  iconStart?: Glyph;
  iconEnd?: Glyph;
  block?: boolean;
}

/**
 * Feedforward (§11): el texto dice lo que va a pasar. "Eliminar 3 archivos", no "Aceptar".
 * Acciones irreversibles → usa variant="destructive" y confirma con poka-yoke (§5).
 */
export function Button({
  variant = 'primary',
  size,
  loading = false,
  iconStart,
  iconEnd,
  block = false,
  type = 'button',
  className,
  style,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const spinning = useBusyGate(loading);
  const vars: CSSVars = { ...style };
  if (iconStart) vars['--icon-start'] = glyphVar(iconStart);
  if (iconEnd) vars['--icon-end'] = glyphVar(iconEnd);

  return (
    <button
      {...rest}
      type={type}
      className={cx(
        'btn',
        `btn-${variant}`,
        iconStart && 'btn-icon-start',
        iconEnd && 'btn-icon-end',
        block && 'btn-block',
        className,
      )}
      data-size={size}
      data-spinning={spinning || undefined}
      aria-busy={loading || undefined}
      style={vars}
      onClick={(event) => {
        if (loading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      {spinning && <Spinner immediate role="presentation" aria-hidden="true" />}
      {children}
    </button>
  );
}
