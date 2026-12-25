import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFieldFeedback } from '../../../hooks/useFieldFeedback';
import { useFormReset } from '../../../hooks/useFormReset';
import { useLocale } from '../../../i18n';
import { formatCurrency, formatNumber, formatPercent, parseLocaleNumber } from '../../../intl';
import { dataApi, type DataApi, type Shape } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import { Spinner } from '../01.15-Spinner/Spinner';
import '../../../styles/field.css';
import './NumberInput.css';

export type NumberInputVariant = 'decimal' | 'currency' | 'percent';

export interface NumberInputProps
  extends
    Omit<
      ComponentProps<'input'>,
      'size' | 'ref' | 'placeholder' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
    >,
    Omit<DataApi, 'tone'> {
  /** Floating label (E1). Required: a placeholder is never the only label. */
  label: string;
  /** Controlled numeric value (or null when empty). */
  value?: number | null;
  /** Initial value when uncontrolled. */
  defaultValue?: number | null;
  /** Called with the parsed number (or null when cleared). */
  onValueChange?: (value: number | null) => void;
  /** Formatting variant: plain decimal, currency, or percent (0..100 displayed as %). */
  variant?: NumberInputVariant;
  /** ISO 4217 currency code used when `variant="currency"` (e.g. "EUR", "USD"). */
  currency?: string;
  /** Optional unit suffix shown beside the value (e.g. "kg", "ms", "px"). */
  unit?: string;
  /** Locale override; defaults to the active `LocaleProvider` locale. */
  locale?: string;
  min?: number;
  max?: number;
  step?: number;
  /** Maximum fraction digits when formatting on blur. */
  precision?: number;
  /** Show increment/decrement stepper buttons. Defaults to true. */
  showSteppers?: boolean;
  /** Accessible name for the increment stepper button. */
  incrementLabel?: string;
  /** Accessible name for the decrement stepper button. */
  decrementLabel?: string;
  optional?: boolean;
  optionalText?: string;
  shape?: Shape;
  invalid?: boolean;
  valid?: boolean;
  loading?: boolean;
  iconStart?: IconSource;
  wrapperClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

function clampValue(value: number, min?: number, max?: number): number {
  let next = value;
  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;
  return next;
}

function decimalsOf(n: number): number {
  const text = String(n);
  const exp = text.indexOf('e-');
  if (exp >= 0) return Number(text.slice(exp + 2)) + (text.slice(0, exp).split('.')[1] ?? '').length;
  return (text.split('.')[1] ?? '').length;
}

/**
 * Moves by whole steps along the grid that starts at min (or at 0 without min), like a native
 * number input. From a value off the grid it goes to the next grid point in that direction, and
 * the result keeps the decimals of the grid instead of rounding to the decimals of step (#201).
 */
function stepFrom(value: number, sign: number, count: number, step: number, min?: number, max?: number): number {
  if (!(step > 0) || !Number.isFinite(value)) return clampValue(value + sign * count * step, min, max);
  const base = min ?? 0;
  const k = (value - base) / step;
  const nearest = Math.round(k);
  const onGrid = Math.abs(k - nearest) < 1e-9;
  const target = onGrid ? nearest + sign * count : sign > 0 ? Math.ceil(k) + (count - 1) : Math.floor(k) - (count - 1);
  const snapped = clampValue(base + target * step, min, max);
  const precision = Math.max(decimalsOf(step), decimalsOf(base), max !== undefined ? decimalsOf(max) : 0);
  return Number(snapped.toFixed(Math.min(precision, 100)));
}

function formatDisplay(
  value: number | null,
  variant: NumberInputVariant,
  locale: string,
  currency: string,
  precision?: number,
): string {
  if (value === null || !Number.isFinite(value)) return '';
  const frac = precision !== undefined ? { maximumFractionDigits: precision } : undefined;
  if (variant === 'currency') return formatCurrency(value, currency, locale, frac);
  if (variant === 'percent') return formatPercent(value / 100, locale, frac);
  return formatNumber(value, locale, frac);
}

/**
 * Editable text for a value: no grouping, the locale decimal separator and Latin digits,
 * so parseLocaleNumber(editText(v, locale), locale) returns v (#121).
 */
function editText(value: number | null, locale: string): string {
  if (value === null || !Number.isFinite(value)) return '';
  return new Intl.NumberFormat(locale, {
    useGrouping: false,
    maximumFractionDigits: 20,
    numberingSystem: 'latn',
  }).format(value);
}

/**
 * Locale-aware number, currency and percent input (C4.2, C10.5, D1).
 *
 * Uses `type="text"` with `inputMode="decimal" | "numeric"` so mouse-wheel scrolling
 * never alters the value accidentally. Formats with `Intl.NumberFormat` on blur,
 * displays tabular figures, and supports keyboard arrows and labelled stepper buttons.
 */
export function NumberInput({
  label,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  variant = 'decimal',
  currency = 'EUR',
  unit,
  locale: localeProp,
  min,
  max,
  step = 1,
  precision,
  showSteppers = true,
  incrementLabel: incrementLabelProp,
  decrementLabel: decrementLabelProp,
  required,
  optional = false,
  optionalText: optionalTextProp,
  shape,
  size,
  density,
  motion = 'subtle',
  invalid = false,
  valid = false,
  loading = false,
  iconStart,
  inputMode,
  id: idProp,
  disabled,
  readOnly,
  className,
  wrapperClassName,
  onFocus,
  onBlur,
  onKeyDown,
  name,
  ref,
  ...rest
}: NumberInputProps) {
  const { locale: ctxLocale, t } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const optionalText = optionalTextProp ?? t('common.optional');
  const incrementLabel = incrementLabelProp ?? t('numberInput.increment');
  const decrementLabel = decrementLabelProp ?? t('numberInput.decrement');

  const autoId = useId();
  const id = idProp ?? autoId;
  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [numeric, setNumeric] = useControllableState<number | null>(valueProp, defaultValue, onValueChange);
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState('');

  useFieldFeedback(fieldRef, invalid);
  // Native form reset returns to the initial value when uncontrolled (#131).
  useFormReset(fieldRef, () => {
    if (valueProp !== undefined) return;
    setNumeric(defaultValue);
    setDraft('');
  });

  const isIntegerStep = Number.isInteger(step) && precision === 0;
  const resolvedInputMode = inputMode ?? (isIntegerStep ? 'numeric' : 'decimal');
  const displayText = focused ? draft : formatDisplay(numeric, variant, locale, currency, precision);
  const statusIcon = invalid ? 'warning' : valid ? 'check' : undefined;

  const commitNumber = (next: number | null) => {
    if (next === null) {
      setNumeric(null);
      return;
    }
    const rounded = precision !== undefined ? Number(next.toFixed(precision)) : next;
    const clamped = clampValue(rounded, min, max);
    setNumeric(clamped);
    if (focused) setDraft(editText(clamped, locale));
  };

  const stepBy = (delta: number) => {
    if (disabled || readOnly) return;
    const base = numeric ?? (min !== undefined && min > 0 ? min : 0);
    const count = Math.abs(delta) / step;
    commitNumber(stepFrom(base, Math.sign(delta), count, step, min, max));
  };

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(true);
    setDraft(editText(numeric, locale));
    onFocus?.(event);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setFocused(false);
    const parsed = parseLocaleNumber(draft, locale);
    commitNumber(parsed);
    onBlur?.(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    setDraft(raw);
    if (raw.trim() === '') {
      setNumeric(null);
      return;
    }
    const parsed = parseLocaleNumber(raw, locale);
    if (parsed !== null) setNumeric(parsed);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      stepBy(step);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      stepBy(-step);
    } else if (event.key === 'PageUp') {
      event.preventDefault();
      stepBy(step * 10);
    } else if (event.key === 'PageDown') {
      event.preventDefault();
      stepBy(-step * 10);
    } else if (event.key === 'Home' && min !== undefined) {
      event.preventDefault();
      commitNumber(min);
    } else if (event.key === 'End' && max !== undefined) {
      event.preventDefault();
      commitNumber(max);
    }
    onKeyDown?.(event);
  };

  const atMin = min !== undefined && numeric !== null && numeric <= min;
  const atMax = max !== undefined && numeric !== null && numeric >= max;

  return (
    <div
      ref={fieldRef}
      className={cx('m-field', 'm-input', 'm-num', wrapperClassName)}
      {...dataApi({ size, density, motion }, shape)}
      data-invalid={invalid || undefined}
      data-valid={(valid && !invalid) || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      data-busy={loading || undefined}
      data-filled={displayText.length > 0 || undefined}
      onPointerDown={(e) => {
        if (e.target === fieldRef.current) {
          e.preventDefault();
          inputRef.current?.focus();
        }
      }}
    >
      {iconStart && <Icon name={iconStart} className="m-field-icon" />}
      <div className="m-field-stack">
        <input
          {...rest}
          ref={mergeRefs(ref, inputRef)}
          id={id}
          type="text"
          role="spinbutton"
          inputMode={resolvedInputMode}
          aria-valuenow={numeric ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-invalid={invalid || undefined}
          aria-busy={loading || undefined}
          className={cx('m-field-control', className)}
          placeholder=" "
          value={displayText}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        <label htmlFor={id} className="m-field-label">
          {label}
          {required && (
            <span className="m-field-required" aria-hidden="true">
              *
            </span>
          )}
          {optional && !required && <span className="m-field-optional"> ({optionalText})</span>}
        </label>
      </div>
      {/* A native form submits the raw number (dot decimal), not the locale-formatted text (#130). */}
      {name && (
        <input
          type="hidden"
          name={name}
          value={numeric === null || !Number.isFinite(numeric) ? '' : String(numeric)}
          disabled={disabled}
        />
      )}
      {unit && (
        <span className="m-num-unit" aria-hidden="true">
          {unit}
        </span>
      )}
      {loading && <Spinner size="sm" decorative />}
      {!loading && statusIcon && <Icon name={statusIcon} size="sm" className="m-field-icon m-field-status" />}
      {showSteppers && (
        <div className="m-num-steppers">
          <button
            type="button"
            className="m-num-step"
            aria-label={decrementLabel}
            disabled={disabled || readOnly || atMin}
            tabIndex={-1}
            onClick={() => stepBy(-step)}
          >
            <Icon name="minus" size="sm" />
          </button>
          <button
            type="button"
            className="m-num-step"
            aria-label={incrementLabel}
            disabled={disabled || readOnly || atMax}
            tabIndex={-1}
            onClick={() => stepBy(step)}
          >
            <Icon name="plus" size="sm" />
          </button>
        </div>
      )}
    </div>
  );
}
