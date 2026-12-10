import { useEffect, useId, useRef, useState, type ComponentProps, type Ref } from 'react';
import { useFieldFeedback } from '../../../hooks/useFieldFeedback';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import '../../../styles/field.css';
import './Textarea.css';

export interface TextareaProps extends Omit<ComponentProps<'textarea'>, 'ref' | 'placeholder'>, Omit<DataApi, 'tone'> {
  /** Floating label (E1). */
  label: string;
  /** Shown as "(opcional)" in the label (C4.7: mark the rarer case; `required` shows "*"). */
  optional?: boolean;
  optionalText?: string;
  invalid?: boolean;
  valid?: boolean;
  /** Shows "n / max" when maxLength is set. */
  showCount?: boolean;
  wrapperClassName?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

/**
 * Multi-line field with the same floating label. Grows with its content without jumping
 * (CSS field-sizing, with a measured fallback where it is not supported).
 */
export function Textarea({
  label, required, optional = false, optionalText = 'opcional',
  size,
  density,
  motion,
  invalid = false,
  valid = false,
  showCount = true,
  rows = 3,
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
}: TextareaProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const field = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const [length, setLength] = useState(() => String(value ?? defaultValue ?? '').length);
  const shownLength = value !== undefined ? String(value).length : length;
  useFieldFeedback(field, invalid);

  const grow = () => {
    const el = area.current;
    if (!el || typeof CSS === 'undefined' || CSS.supports?.('field-sizing', 'content')) return;
    el.style.blockSize = 'auto';
    el.style.blockSize = `${el.scrollHeight}px`;
  };
  useEffect(grow, [value]);

  return (
    <div
      ref={field}
      className={cx('m-field', 'm-textarea', wrapperClassName)}
      {...dataApi({ size, density, motion })}
      data-invalid={invalid || undefined}
      data-valid={(valid && !invalid) || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
    >
      <div className="m-field-stack">
        <textarea
          {...rest}
          ref={mergeRefs(ref, area)}
          id={id}
          rows={rows}
          className={cx('m-field-control', className)}
          placeholder=" "
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={invalid || undefined}
          onChange={(e) => {
            setLength(e.target.value.length);
            grow();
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
      {showCount && maxLength !== undefined && (
        <span className="m-field-count" data-over={shownLength >= maxLength || undefined} aria-hidden="true">
          {shownLength}/{maxLength}
        </span>
      )}
    </div>
  );
}
