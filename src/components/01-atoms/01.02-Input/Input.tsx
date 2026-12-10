import { useId, useRef, useState, type ChangeEvent, type ComponentProps, type Ref } from 'react';
import { useFieldFeedback } from '../../../hooks/useFieldFeedback';
import { dataApi, type DataApi, type Shape } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import '../../../styles/field.css';
import './Input.css';

type InputMode = ComponentProps<'input'>['inputMode'];

/** C4.2: the type picks the right mobile keyboard and autocomplete hint. */
const inputModeByType: Partial<Record<string, InputMode>> = { email: 'email', tel: 'tel', url: 'url', number: 'decimal', search: 'search' };

export interface InputProps extends Omit<ComponentProps<'input'>, 'size' | 'ref' | 'placeholder'>, Omit<DataApi, 'tone'> {
  /** Floating label (E1). Required: a placeholder is never the only label. */
  label: string;
  /** Shown as "(opcional)" in the label (C4.7: mark the rarer case; `required` shows "*"). */
  optional?: boolean;
  optionalText?: string;
  shape?: Shape;
  invalid?: boolean;
  /** Valid state: green border and a check (E10). */
  valid?: boolean;
  iconStart?: IconSource;
  iconEnd?: IconSource;
  /** Shows "n / max" when maxLength is set (D1: only when a limit exists). */
  showCount?: boolean;
  wrapperClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label, required, optional = false, optionalText = 'opcional',
  shape,
  size,
  density,
  motion,
  invalid = false,
  valid = false,
  iconStart,
  iconEnd,
  showCount = true,
  type = 'text',
  inputMode,
  id: idProp,
  maxLength,
  value,
  defaultValue,
  onChange,
  disabled,
  readOnly,
  className,
  wrapperClassName,
  ref,
  ...rest
}: InputProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [length, setLength] = useState(() => String(value ?? defaultValue ?? '').length);
  const shownLength = value !== undefined ? String(value).length : length;
  useFieldFeedback(field, invalid);

  const strict = type === 'email' || type === 'url';
  const counting = showCount && maxLength !== undefined;
  const statusIcon = invalid ? 'warning' : valid ? 'check' : undefined;

  return (
    <div
      ref={field}
      className={cx('m-field', 'm-input', wrapperClassName)}
      {...dataApi({ size, density, motion }, shape)}
      data-invalid={invalid || undefined}
      data-valid={(valid && !invalid) || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      onPointerDown={(e) => {
        if (e.target === field.current) {
          e.preventDefault();
          input.current?.focus();
        }
      }}
    >
      {iconStart && <Icon name={iconStart} className="m-field-icon" />}
      <div className="m-field-stack">
        <input
          {...rest}
          ref={mergeRefs(ref, input)}
          id={id}
          type={type}
          className={cx('m-field-control', className)}
          placeholder=" "
          inputMode={inputMode ?? inputModeByType[type]}
          autoCapitalize={strict ? 'none' : rest.autoCapitalize}
          spellCheck={strict ? false : rest.spellCheck}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={invalid || undefined}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setLength(e.target.value.length);
            onChange?.(e);
          }}
        />
        <label htmlFor={id} className="m-field-label">
          {label}
          {/* Visible mark; the native `required` already tells assistive tech, so the star is
              hidden from it (no double "obligatorio"). Shape + text, never colour alone. */}
          {required && <span className="m-field-required" aria-hidden="true">*</span>}
          {optional && !required && <span className="m-field-optional"> ({optionalText})</span>}
        </label>
      </div>
      {counting && (
        <span className="m-field-count" data-over={shownLength >= (maxLength ?? 0) || undefined} aria-hidden="true">
          {shownLength}/{maxLength}
        </span>
      )}
      {statusIcon && <Icon name={statusIcon} size="sm" className="m-field-icon m-field-status" />}
      {iconEnd && <Icon name={iconEnd} className="m-field-icon" />}
    </div>
  );
}
