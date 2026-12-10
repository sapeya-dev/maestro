import type { ComponentProps, FocusEvent } from 'react';
import type { Glyph } from '../../../styles/glyphs';
import type { Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { setNativeValue } from '../../../utils/setNativeValue';
import { Icon } from '../01.22-Icon/Icon';
import '../../../styles/field.css';
import './Input.css';

type InputMode = ComponentProps<'input'>['inputMode'];

/** Poka-yoke (§5): el tipo elige el teclado correcto en móvil. */
const inputModeByType: Record<string, InputMode> = {
  email: 'email',
  tel: 'tel',
  url: 'url',
  number: 'decimal',
  search: 'search',
};

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  size?: Size;
  invalid?: boolean;
  iconStart?: Glyph;
  iconEnd?: Glyph;
  /**
   * Postel (§18): acepta cualquier formato al escribir y, al salir del campo,
   * lo devuelve en uno solo. Ver utils/normalize.ts (phone, email, collapseSpaces…).
   */
  normalize?: (raw: string) => string;
  wrapperClassName?: string;
}

export function Input({
  size,
  invalid,
  iconStart,
  iconEnd,
  normalize,
  type = 'text',
  inputMode,
  onBlur,
  className,
  wrapperClassName,
  ...rest
}: InputProps) {
  const strict = type === 'email' || type === 'url';

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    if (normalize) {
      const el = event.currentTarget;
      const next = normalize(el.value);
      if (next !== el.value) setNativeValue(el, next);
    }
    onBlur?.(event);
  };

  return (
    <span className={cx('input-wrap', wrapperClassName)} data-size={size}>
      {iconStart && <Icon name={iconStart} className="input-icon input-icon-start" />}
      <input
        autoCapitalize={strict ? 'none' : undefined}
        spellCheck={strict ? false : undefined}
        {...rest}
        type={type}
        inputMode={inputMode ?? inputModeByType[type]}
        aria-invalid={invalid || undefined}
        className={cx('field-surface', 'input', iconStart && 'input-with-start', iconEnd && 'input-with-end', className)}
        onBlur={handleBlur}
      />
      {iconEnd && <Icon name={iconEnd} className="input-icon input-icon-end" />}
    </span>
  );
}
