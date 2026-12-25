import {
  useId,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFormReset } from '../../../hooks/useFormReset';
import { dataApi, type CSSVars, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import './Slider.css';

function decimalsOf(n: number): number {
  const text = String(n);
  const exp = text.indexOf('e-');
  if (exp >= 0) return Number(text.slice(exp + 2)) + (text.slice(0, exp).split('.')[1] ?? '').length;
  return (text.split('.')[1] ?? '').length;
}

export interface SliderProps extends Omit<ComponentProps<'div'>, 'ref' | 'defaultValue' | 'onChange'>, DataApi {
  /** Visible label; also the slider's accessible name. */
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Fires once when the user lets go (commit). */
  onValueCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Bigger jump for PageUp / PageDown. Default 10 steps. */
  pageStep?: number;
  /** How the value is read: (v) => `${v} %`. */
  format?: (value: number) => string;
  disabled?: boolean;
  name?: string;
  /** Magnetic stops: on release the thumb flies to the nearest one with a spring; arrows jump stop to stop. */
  stops?: number[];
  ref?: Ref<HTMLDivElement>;
}

/**
 * Own slider (E5): role="slider" with keyboard steps (arrows, PageUp/Down, Home/End),
 * direct manipulation 1:1 under the pointer (U4) and a live value (V11) that is also
 * readable without dragging.
 */
export function Slider({
  label,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  pageStep,
  format = String,
  disabled = false,
  name,
  stops,
  tone,
  size,
  density,
  motion,
  className,
  style,
  ref,
  ...rest
}: SliderProps) {
  const labelId = useId();
  const [value, setValue] = useControllableState(valueProp, defaultValue ?? min, onValueChange);
  const [dragging, setDragging] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // Native form reset returns to the initial value when uncontrolled (#131).
  useFormReset(root, () => {
    if (valueProp === undefined) setValue(defaultValue ?? min);
  });
  const clamp = (v: number) => {
    const snapped = Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min));
    // Drop binary floating-point noise from decimal steps (0.30000000000000004 → 0.3) (#138).
    return Number(snapped.toFixed(Math.max(decimalsOf(step), decimalsOf(min))));
  };
  const precision = Math.max(decimalsOf(step), decimalsOf(min));
  // Moves by whole steps along the grid min + k * step. From a value off the grid (such as a max
  // that is not a multiple of step), it goes to the next grid point in that direction instead of
  // snapping past it (#200).
  const stepFrom = (v: number, sign: number, count: number) => {
    if (!(step > 0) || !Number.isFinite(v)) return clamp(v + sign * count * step);
    const k = (v - min) / step;
    const nearest = Math.round(k);
    const onGrid = Math.abs(k - nearest) < 1e-9;
    const target = onGrid
      ? nearest + sign * count
      : sign > 0
        ? Math.ceil(k) + (count - 1)
        : Math.floor(k) - (count - 1);
    const snapped = Math.min(max, Math.max(min, min + target * step));
    return Number(snapped.toFixed(precision));
  };
  const sorted = stops && stops.length ? [...stops].sort((a, b) => a - b) : undefined;
  const nearest = (v: number) =>
    sorted ? sorted.reduce((best, s) => (Math.abs(s - v) < Math.abs(best - v) ? s : best), sorted[0]) : v;
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;

  const fromPointer = (clientX: number) => {
    const el = track.current;
    if (!el) return value;
    const r = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === 'rtl';
    const ratio = r.width ? (clientX - r.left) / r.width : 0;
    return clamp(min + (rtl ? 1 - ratio : ratio) * (max - min));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const big = pageStep ?? step * 10;
    const keys: Record<string, number> = {
      ArrowRight: rtl ? -step : step,
      ArrowUp: step,
      ArrowLeft: rtl ? step : -step,
      ArrowDown: -step,
      PageUp: big,
      PageDown: -big,
    };
    let next: number | undefined;
    if (sorted) {
      const here = sorted.indexOf(nearest(value));
      const dir = e.key in keys ? Math.sign(keys[e.key]) : 0;
      if (dir) next = sorted[Math.min(sorted.length - 1, Math.max(0, here + dir))];
      else if (e.key === 'Home') next = sorted[0];
      else if (e.key === 'End') next = sorted[sorted.length - 1];
    } else if (e.key in keys) {
      const delta = keys[e.key];
      next = stepFrom(value, Math.sign(delta), Math.abs(delta) / step);
    } else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    if (next === undefined) return;
    e.preventDefault();
    if (next !== value) setValue(next);
    onValueCommit?.(next);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragging(true);
    const next = fromPointer(e.clientX);
    if (next !== value) setValue(next);
    (e.currentTarget.querySelector('[role="slider"]') as HTMLElement | null)?.focus();
  };

  const vars: CSSVars = { ...style, '--p': pct / 100 };

  return (
    <div
      {...rest}
      ref={mergeRefs(ref, root)}
      className={cx('m-slider', className)}
      {...dataApi({ tone, size, density, motion })}
      data-dragging={dragging || undefined}
      data-magnetic={sorted ? '' : undefined}
      data-disabled={disabled || undefined}
      style={vars}
    >
      <div className="m-slider-head">
        <span id={labelId} className="m-slider-label">
          {label}
        </span>
        <output className="m-slider-value" aria-hidden="true">
          {format(value)}
        </output>
      </div>
      <div
        ref={track}
        className="m-slider-track"
        onPointerDown={onPointerDown}
        onPointerMove={(e) => {
          if (!dragging) return;
          const next = fromPointer(e.clientX);
          if (next !== value) setValue(next);
        }}
        onPointerUp={() => {
          if (!dragging) return;
          setDragging(false);
          const end = nearest(value);
          if (end !== value) setValue(end);
          onValueCommit?.(end);
        }}
        onPointerCancel={() => setDragging(false)}
      >
        <span className="m-slider-fill" aria-hidden="true" />
        {sorted?.map((st) => (
          <span
            key={st}
            className="m-slider-stop"
            aria-hidden="true"
            style={{ '--s': max === min ? 0 : (st - min) / (max - min) } as CSSProperties}
          />
        ))}
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          className="m-slider-thumb"
          aria-labelledby={labelId}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={format(value)}
          aria-disabled={disabled || undefined}
          aria-orientation="horizontal"
          onKeyDown={onKeyDown}
        >
          <span className="m-slider-bubble" aria-hidden="true">
            {format(value)}
          </span>
        </div>
      </div>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </div>
  );
}
