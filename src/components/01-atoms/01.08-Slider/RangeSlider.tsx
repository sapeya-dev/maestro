import { useCallback, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useFormReset } from '../../../hooks/useFormReset';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { isRtl } from '../../../utils/direction';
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

const EPS = 1e-9;

function onGrid(v: number, min: number, step: number): boolean {
  const k = (v - min) / step;
  return Math.abs(k - Math.round(k)) < EPS;
}

/**
 * Nearest allowed value: a point of the step grid min + k * step, or max itself. A native range
 * input never lands on a max that is off the grid, so the inputs use step="any" and snap here (#202).
 */
function snap(raw: number, min: number, max: number, step: number): number {
  if (!(step > 0) || !Number.isFinite(raw)) return clamp(raw, min, max);
  if (raw >= max) return max;
  const grid = clamp(min + Math.round((raw - min) / step) * step, min, max);
  if (max - grid > EPS && Math.abs(raw - max) < Math.abs(raw - grid)) return max;
  return grid;
}

/** Largest grid point strictly below max when max is off the grid, otherwise max. */
function lastGrid(min: number, max: number, step: number): number {
  if (!(step > 0) || onGrid(max, min, step)) return max;
  return Math.max(min, min + Math.floor((max - min) / step + EPS) * step);
}

/** Arrow step: one grid point in the given direction; from an off-grid value, the next grid point. */
function arrow(v: number, sign: number, min: number, max: number, step: number): number {
  if (!(step > 0)) return clamp(v + sign * step, min, max);
  if (sign > 0 && v >= lastGrid(min, max, step) - EPS && v < max - EPS) return max;
  const k = (v - min) / step;
  const target = onGrid(v, min, step) ? Math.round(k) + sign : sign > 0 ? Math.ceil(k - EPS) : Math.floor(k + EPS);
  const next = min + target * step;
  if (sign > 0 && next > max + EPS) return max;
  return clamp(next, min, max);
}

/** Page step, as native range inputs do: add max(step, range / 10) and snap to the nearest value. */
function page(v: number, sign: number, min: number, max: number, step: number): number {
  const delta = Math.max(step, (max - min) / 10);
  if (sign > 0 && v >= lastGrid(min, max, step) - EPS) return max;
  if (sign < 0 && v > lastGrid(min, max, step) + EPS && delta <= step + EPS) return lastGrid(min, max, step);
  const next = snap(v + sign * delta, min, max, step);
  if (sign < 0 && next >= v - EPS) return arrow(v, -1, min, max, step);
  if (sign > 0 && next <= v + EPS) return arrow(v, 1, min, max, step);
  return next;
}

/**
 * Two-thumb RangeSlider atom (#6):
 * - Enforces minGap between low and high thumbs.
 * - Native keyboard stepping (Arrow/PageUp/Home/End) per thumb without requiring drag.
 * - Supports marks, orientation="vertical", RTL logical layout, live readable values, and onCommit.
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

  const clean = (n: number) => precise(n, step, min, minGap);

  const handleLow = (raw: number) => {
    const nextLow = clean(clamp(offGridMax ? snap(raw, min, max, step) : raw, min, high - minGap));
    update([nextLow, high]);
  };

  const handleHigh = (raw: number) => {
    const nextHigh = clean(clamp(offGridMax ? snap(raw, min, max, step) : raw, low + minGap, max));
    update([low, nextHigh]);
  };

  const onKey = (which: 'low' | 'high') => (e: KeyboardEvent<HTMLInputElement>) => {
    if (disabled || e.altKey || e.ctrlKey || e.metaKey) return;
    const v = which === 'low' ? low : high;
    const rtl = orientation === 'horizontal' && isRtl(e.currentTarget);
    const horizontal = orientation === 'horizontal';
    let sign = 0;
    let isPage = false;
    let next: number | undefined;
    switch (e.key) {
      case 'ArrowUp':
        sign = 1;
        break;
      case 'ArrowDown':
        sign = -1;
        break;
      case 'ArrowRight':
        sign = horizontal && rtl ? -1 : 1;
        break;
      case 'ArrowLeft':
        sign = horizontal && rtl ? 1 : -1;
        break;
      case 'PageUp':
        sign = 1;
        isPage = true;
        break;
      case 'PageDown':
        sign = -1;
        isPage = true;
        break;
      case 'Home':
        next = min;
        break;
      case 'End':
        next = max;
        break;
    }
    if (next === undefined && sign !== 0)
      next = isPage ? page(v, sign, min, max, step) : arrow(v, sign, min, max, step);
    if (next === undefined) return;
    e.preventDefault();
    next = clean(next);
    if (which === 'low') next = clean(clamp(next, min, high - minGap));
    else next = clean(clamp(next, low + minGap, max));
    if (which === 'low') update([next, high]);
    else update([low, next]);
  };

  // When max is off the step grid, step="any" lets a thumb sit on max and the handlers snap to the
  // grid (or to max). Otherwise the native step is kept, so native keyboard behaviour is untouched (#202).
  const offGridMax = step > 0 && !onGrid(max, min, step);
  const inputStep = offGridMax ? 'any' : step;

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
          step={inputStep}
          value={low}
          disabled={disabled}
          onChange={(e) => handleLow(Number(e.currentTarget.value))}
          onKeyDown={offGridMax ? onKey('low') : undefined}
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
          step={inputStep}
          value={high}
          disabled={disabled}
          onChange={(e) => handleHigh(Number(e.currentTarget.value))}
          onKeyDown={offGridMax ? onKey('high') : undefined}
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
