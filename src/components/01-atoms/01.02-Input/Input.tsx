import { useId, useRef, useState, type ChangeEvent, type ComponentProps, type CSSProperties, type Ref } from 'react';
import { useFieldFeedback } from '../../../hooks/useFieldFeedback';
import { useFormReset } from '../../../hooks/useFormReset';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi, type Shape } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { X } from 'lucide-react';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import '../../../styles/field.css';
import './Input.css';

type InputMode = ComponentProps<'input'>['inputMode'];

/** C4.2: the type picks the right mobile keyboard and autocomplete hint. */
const inputModeByType: Partial<Record<string, InputMode>> = {
  email: 'email',
  tel: 'tel',
  url: 'url',
  number: 'decimal',
  search: 'search',
};

export interface InputProps
  extends Omit<ComponentProps<'input'>, 'size' | 'ref' | 'placeholder'>, Omit<DataApi, 'tone'> {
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
  /** Clear button once there is text: the words dissolve one by one while the value empties. */
  clearable?: boolean;
  clearLabel?: string;
  /** Hint for the virtual keyboard action key (C4.2: e.g. 'enter', 'done', 'next', 'search', 'send'). */
  enterKeyHint?: ComponentProps<'input'>['enterKeyHint'];
  /** Browser autofill token (C4.2: e.g. 'email', 'given-name', 'postal-code', 'one-time-code'). */
  autoComplete?: ComponentProps<'input'>['autoComplete'];
  wrapperClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label,
  required,
  optional = false,
  optionalText: optionalTextProp,
  shape,
  size,
  density,
  motion,
  invalid = false,
  valid = false,
  iconStart,
  iconEnd,
  showCount = true,
  clearable = false,
  clearLabel: clearLabelProp,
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
  const { t } = useLocale();
  const optionalText = optionalTextProp ?? t('common.optional');
  const clearLabel = clearLabelProp ?? t('common.clear');
  const autoId = useId();
  const id = idProp ?? autoId;
  const field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [length, setLength] = useState(() => String(value ?? defaultValue ?? '').length);
  const shownLength = value !== undefined ? String(value).length : length;
  useFieldFeedback(field, invalid);
  // The browser restores the text on form reset, but not our counter state (#131).
  useFormReset(field, () => {
    if (input.current) setLength(input.current.value.length);
  });

  const [ghost, setGhost] = useState<string[] | null>(null);
  const canClear = clearable && shownLength > 0 && !disabled && !readOnly;
  const clear = () => {
    const el = input.current;
    if (!el) return;
    setGhost(el.value.split(/(\s+)/).filter(Boolean));
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(el, '');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  };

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
        {ghost && (
          <span className="m-field-ghost" aria-hidden="true">
            {ghost.map((w, i) => (
              <span
                key={i}
                className="m-field-ghost-word"
                style={{ '--i': i } as CSSProperties}
                onAnimationEnd={i === ghost.length - 1 ? () => setGhost(null) : undefined}
              >
                {w}
              </span>
            ))}
          </span>
        )}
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
      {counting && (
        <span className="m-field-count" data-over={shownLength >= (maxLength ?? 0) || undefined} aria-hidden="true">
          {shownLength}/{maxLength}
        </span>
      )}
      {canClear && (
        <button type="button" className="m-field-clear" aria-label={clearLabel} onClick={clear}>
          <Icon name={X} size="sm" />
        </button>
      )}
      {statusIcon && <Icon name={statusIcon} size="sm" className="m-field-icon m-field-status" />}
      {iconEnd && <Icon name={iconEnd} className="m-field-icon" />}
    </div>
  );
}
