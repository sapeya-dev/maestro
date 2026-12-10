import { useState } from 'react';
import type { ComponentProps } from 'react';
import type { CSSVars, Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Slider.css';

export interface SliderProps
  extends Omit<ComponentProps<'input'>, 'type' | 'size' | 'value' | 'defaultValue' | 'onChange'> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Cómo se muestra el valor en la burbuja: (v) => `${v} %`. */
  format?: (value: number) => string;
  size?: Size;
  showValue?: boolean;
}

/**
 * Feedforward (§11): la burbuja enseña el valor en vivo mientras arrastras,
 * antes de soltar. Recuerda darle aria-label (o un <Label htmlFor>).
 */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  format = String,
  size,
  showValue = true,
  className,
  style,
  ...rest
}: SliderProps) {
  const [inner, setInner] = useState(defaultValue ?? min);
  const current = value ?? inner;
  const progress = max === min ? 0 : (current - min) / (max - min);
  const vars: CSSVars = { ...style, '--p': progress };

  return (
    <span className={cx('slider', className)} data-size={size} style={vars}>
      <input
        {...rest}
        type="range"
        className="slider-input"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(event) => {
          const next = event.currentTarget.valueAsNumber;
          setInner(next);
          onValueChange?.(next);
        }}
      />
      {showValue && (
        <output className="slider-value" aria-hidden="true">
          {format(current)}
        </output>
      )}
    </span>
  );
}
