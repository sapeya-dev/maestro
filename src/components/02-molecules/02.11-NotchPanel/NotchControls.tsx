import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { isRtl } from '../../../utils/direction';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';

function decimalsOf(n: number): number {
  const text = String(n);
  const exp = text.indexOf('e-');
  if (exp >= 0) return Number(text.slice(exp + 2)) + (text.slice(0, exp).split('.')[1] ?? '').length;
  return (text.split('.')[1] ?? '').length;
}

export interface NotchSliderProps {
  /** Accessible name ("Volumen"). */
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Icon on the fill. */
  icon?: IconSource;
  /** Icon that follows the value (mute at 0, low, high). Wins over `icon`. */
  iconFor?: (value: number) => IconSource;
  format?: (value: number) => string;
  orientation?: 'vertical' | 'horizontal';
}

/**
 * Level slider for a NotchPanel (iPhone volume). role="slider", aria-orientation; ↑/→ raise,
 * ↓/← lower (no flip: up is more), PageUp/PageDown ×10, Home/End. Drag maps 1:1 (U4).
 */
export function NotchSlider({
  label,
  value,
  defaultValue = 50,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  icon = 'volume',
  iconFor,
  format = (v) => `${Math.round(v)} %`,
  orientation = 'vertical',
}: NotchSliderProps) {
  const [v, setV] = useControllableState(value, defaultValue, onValueChange);
  const el = useRef<HTMLDivElement>(null);
  const clamp = (n: number) => {
    // Snap to the step grid that starts at min, not at 0 (#179).
    const snapped = Math.min(max, Math.max(min, Math.round((n - min) / step) * step + min));
    // Drop binary floating-point noise from decimal steps (0.30000000000000004 -> 0.3) (#179).
    return Number(snapped.toFixed(Math.min(100, Math.max(decimalsOf(step), decimalsOf(min)))));
  };
  const pct = ((v - min) / (max - min)) * 100;

  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = orientation === 'vertical' ? (r.bottom - e.clientY) / r.height : (e.clientX - r.left) / r.width;
    setV(clamp(min + Math.min(1, Math.max(0, t)) * (max - min)));
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = step * 10;
    const next = {
      ArrowUp: v + step,
      ArrowRight: v + step,
      ArrowDown: v - step,
      ArrowLeft: v - step,
      PageUp: v + big,
      PageDown: v - big,
      Home: min,
      End: max,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setV(clamp(next));
  };
  const glyph = iconFor ? iconFor(v) : icon;

  return (
    <div
      ref={el}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation={orientation}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={v}
      aria-valuetext={format(v)}
      className="m-notch-slider"
      data-orientation={orientation}
      style={{ '--level': `${pct}%` } as CSSProperties}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        e.currentTarget.setAttribute('data-dragging', '');
        fromPointer(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture?.(e.pointerId) && fromPointer(e)}
      onPointerUp={(e) => e.currentTarget.removeAttribute('data-dragging')}
    >
      <Icon name={glyph} size="md" className="m-notch-slider-icon" />
    </div>
  );
}

export interface NotchMode {
  value: string;
  label: string;
  icon: IconSource;
  tone?: 'danger';
}

export interface NotchModesProps {
  label: string;
  modes: NotchMode[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

/** Mode list for a NotchPanel (focus modes, ring/silent): a radiogroup of icon buttons, roving focus, ↑ ↓ ← → Home End. */
export function NotchModes({ label, modes, value, defaultValue, onValueChange }: NotchModesProps) {
  const [v, setV] = useControllableState(value, defaultValue ?? modes[0]?.value ?? '', onValueChange);
  const list = useRef<HTMLDivElement>(null);
  // When the value matches no mode, the first mode is the tab stop so the group stays reachable (#180).
  const checked = modes.findIndex((m) => m.value === v);
  const tabStop = checked >= 0 ? checked : 0;
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(list.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const rtl = isRtl(e.currentTarget);
    const step = { ArrowDown: 1, ArrowRight: rtl ? -1 : 1, ArrowUp: -1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    const next = step
      ? (at + step + items.length) % items.length
      : e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? items.length - 1
          : -1;
    if (next < 0) return;
    e.preventDefault();
    items[next].focus();
    setV(modes[next].value);
  };
  return (
    <div ref={list} role="radiogroup" aria-label={label} className="m-notch-modes" onKeyDown={onKey}>
      {modes.map((m) => (
        <button
          key={m.value}
          type="button"
          role="radio"
          aria-checked={m.value === v}
          aria-label={m.label}
          tabIndex={modes.indexOf(m) === tabStop ? 0 : -1}
          data-tone={m.tone}
          className="m-notch-mode"
          onClick={() => setV(m.value)}
        >
          <Icon name={m.icon} size="md" />
        </button>
      ))}
    </div>
  );
}
