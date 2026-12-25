import { useCallback, useId, useRef, useState } from 'react';
import { useFormReset } from '../../../hooks/useFormReset';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { useLocale } from '../../../i18n';
import './RangeSlider.css';

export interface RangeMark {
  readonly value: number;
  readonly label: string;
}

export interface RangeSliderProps extends Pick<DataApi, 'density' | 'motion'> {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** Minimum gap enforced between low and high thumbs. */
  minGap?: number;
  value?: readonly [number, number];
  defaultValue?: readonly [number, number];
  onChange?: (next: readonly [number, number]) => void;
  /** Fired on pointer/keyboard commit. */
  onCommit?: (next: readonly [number, number]) => void;
  marks?: ReadonlyArray<RangeMark>;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  className?: string;
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function decimalsOf(n: number): number {
  const text = String(n);
  const exp = text.indexOf('e-');
  if (exp >= 0) return Number(text.slice(exp + 2)) + (text.slice(0, exp).split('.')[1] ?? '').length;
  return (text.split('.')[1] ?? '').length;
}

/** Drop binary floating-point noise from decimal steps and minGap clamping (#145). */
function precise(n: number, step: number, min: number, minGap: number): number {
  return Number(n.toFixed(Math.max(decimalsOf(step), decimalsOf(min), decimalsOf(minGap))));
}

/**
 * Two-thumb RangeSlider atom (#6):
 * - Enforces `minGap` between low and high thumbs.
 * - Native keyboard stepping (Arrow/PageUp/Home/End) per thumb without requiring drag.
 * - Supports `marks`, `orientation="vertical"`, RTL logical layout, live readable values, and `onCommit`.
 */
export function RangeSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  minGap = 0,
  value: controlled,
  defaultValue = [20, 80],
  onChange,
  onCommit,
  marks,
  orientation = 'horizontal',
  disabled = false,
  density,
  motion,
  className,
}: RangeSliderProps) {
  const [uncontrolled, setUncontrolled] = useState<readonly [number, number]>(defaultValue);
  const current = controlled ?? uncontrolled;
  const { t } = useLocale();
  const [low, high] = current;
  const groupId = useId();
  const root = useRef<HTMLDivElement>(null);
  // Native form reset returns to the initial range when uncontrolled (#131).
  useFormReset(root, () => {
    if (controlled === undefined) setUncontrolled(defaultValue);
  });

  const update = useCallback(
    (next: readonly [number, number]) => {
      if (controlled === undefined) setUncontrolled(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );

  const handleLow = (raw: number) => {
    const nextLow = precise(clamp(raw, min, high - minGap), step, min, minGap);
    update([nextLow, high]);
  };

  const handleHigh = (raw: number) => {
    const nextHigh = precise(clamp(raw, low + minGap, max), step, min, minGap);
    update([low, nextHigh]);
  };

  return (
    <div
      ref={root}
      role="group"
      aria-labelledby={groupId}
      data-orientation={orientation}
      className={cx('m-range', className)}
      {...dataApi({ density, motion })}
    >
      <div className="m-range-header">
        <span id={groupId}>{label}</span>
        <output className="m-range-value" aria-live="polite">
          {low} – {high}
        </output>
      </div>

      <div className="m-range-inputs">
        <input
          type="range"
          className="m-range-input"
          aria-label={t('rangeSlider.minimum', { label })}
          aria-orientation={orientation}
          min={min}
          max={max}
          step={step}
          value={low}
          disabled={disabled}
          onChange={(e) => handleLow(Number(e.currentTarget.value))}
          onPointerUp={() => onCommit?.(current)}
          onKeyUp={() => onCommit?.(current)}
        />
        <input
          type="range"
          className="m-range-input"
          aria-label={t('rangeSlider.maximum', { label })}
          aria-orientation={orientation}
          min={min}
          max={max}
          step={step}
          value={high}
          disabled={disabled}
          onChange={(e) => handleHigh(Number(e.currentTarget.value))}
          onPointerUp={() => onCommit?.(current)}
          onKeyUp={() => onCommit?.(current)}
        />
      </div>

      {marks && marks.length > 0 && (
        <div className="m-range-marks">
          {marks.map((m) => (
            <span key={m.value}>{m.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}
