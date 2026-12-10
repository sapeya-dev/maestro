import type { ReactNode } from 'react';
import type { Glyph } from '../../../styles/glyphs';
import type { Size, Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon } from '../01.22-Icon/Icon';
import './Chip.css';

interface ChipBase {
  children: ReactNode;
  iconStart?: Glyph;
  size?: Size;
  tone?: Tone;
  className?: string;
}

export interface ChipToggleProps extends ChipBase {
  /** Con onToggle el chip es un botón-filtro: muestra las opciones, no las escondas (§15). */
  selected: boolean;
  onToggle: () => void;
}

export interface ChipTagProps extends ChipBase {
  /** Con onRemove el chip es una etiqueta con una "x" para quitarla. */
  onRemove?: () => void;
  removeLabel?: string;
}

export function Chip(props: ChipToggleProps | ChipTagProps) {
  const { children, iconStart, size, tone = 'accent', className } = props;
  const icon = iconStart && <Icon name={iconStart} className="chip-icon" />;

  if ('onToggle' in props) {
    return (
      <button
        type="button"
        className={cx('chip', 'chip-toggle', className)}
        data-size={size}
        data-tone={tone}
        aria-pressed={props.selected}
        onClick={props.onToggle}
      >
        {icon}
        {children}
      </button>
    );
  }

  const { onRemove, removeLabel = 'Quitar' } = props;
  return (
    <span className={cx('chip', className)} data-size={size} data-tone={tone}>
      {icon}
      {children}
      {onRemove && (
        <button type="button" className="chip-remove" aria-label={removeLabel} onClick={onRemove}>
          <Icon name="close" />
        </button>
      )}
    </span>
  );
}
