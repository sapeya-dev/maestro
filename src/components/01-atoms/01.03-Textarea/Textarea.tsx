import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type Ref } from 'react';
import { useFieldFeedback } from '../../../hooks/useFieldFeedback';
import { useFormReset } from '../../../hooks/useFormReset';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { ScrollMeter } from '../01.26-ScrollMeter/ScrollMeter';
import '../../../styles/field.css';
import './Textarea.css';

export interface TextareaProps
  extends Omit<ComponentProps<'textarea'>, 'ref' | 'placeholder' | 'rows' | 'cols'>, Omit<DataApi, 'tone'> {
  /** Floating label (E1). */
  label: string;
  /** Shown as "(opcional)" in the label (C4.7: mark the rarer case; `required` shows "*"). */
  optional?: boolean;
  optionalText?: string;
  invalid?: boolean;
  valid?: boolean;
  /** Shows "n / max" when maxLength is set. */
  showCount?: boolean;
  /** Auto-grow range in text lines (D1: grows with content, no jump). Default 3 → 8, then it scrolls. */
  minRows?: number;
  maxRows?: number;
  /**
   * Fill the height the container gives it (editor panes, split views) instead of growing with
   * the content. The container must give it a height (flex/grid cell).
   */
  fill?: boolean;
  wrapperClassName?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

/**
 * Multi-line field with the same floating label. Never resized by hand (no handle): its width is
 * the container's, its height either grows with the content between minRows and maxRows
 * (CSS field-sizing: content, with a measured JS fallback) or, with `fill`, takes the container's.
 */
export function Textarea({
  label,
  required,
  optional = false,
  optionalText: optionalTextProp,
  size,
  density,
  motion,
  invalid = false,
  valid = false,
  showCount = true,
  minRows = 3,
  maxRows = 8,
  fill = false,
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
  const { t } = useLocale();
  const optionalText = optionalTextProp ?? t('common.optional');
  const autoId = useId();
  const id = idProp ?? autoId;
  const field = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const [length, setLength] = useState(() => String(value ?? defaultValue ?? '').length);
  const shownLength = value !== undefined ? String(value).length : length;
  useFieldFeedback(field, invalid);

  // Fallback for browsers without field-sizing: measure, clamped by the CSS min/max (rows).
  const grow = () => {
    const el = area.current;
    if (!el || fill || typeof CSS === 'undefined' || CSS.supports?.('field-sizing', 'content')) return;
    el.style.blockSize = 'auto';
    el.style.blockSize = `${el.scrollHeight}px`;
  };

  // The browser restores the text on form reset, but not our counter state (#131).
  useFormReset(field, () => {
    if (!area.current) return;
    setLength(area.current.value.length);
    grow();
  });
  useEffect(grow, [value, fill]);

  return (
    <div
      ref={field}
      className={cx('m-field', 'm-textarea', wrapperClassName)}
      {...dataApi({ size, density, motion })}
      data-invalid={invalid || undefined}
      data-valid={(valid && !invalid) || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      data-fill={fill || undefined}
      style={{ '--ta-min-rows': minRows, '--ta-max-rows': maxRows } as CSSProperties}
    >
      <div className="m-field-stack">
        <textarea
          {...rest}
          ref={mergeRefs(ref, area)}
          id={id}
          rows={minRows}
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
          {required && (
            <span className="m-field-required" aria-hidden="true">
              *
            </span>
          )}
          {optional && !required && <span className="m-field-optional"> ({optionalText})</span>}
        </label>
      </div>
      {/* Replaces the native scrollbar (hidden): a thin bar on the field's top edge. */}
      <ScrollMeter target={area} />
      {showCount && maxLength !== undefined && (
        <span className="m-field-count" data-over={shownLength >= maxLength || undefined} aria-hidden="true">
          {shownLength}/{maxLength}
        </span>
      )}
    </div>
  );
}
