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
import { dataApi, type DataApi, type Shape } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import { Spinner } from '../01.15-Spinner/Spinner';
import '../../../styles/field.css';
import './PasswordInput.css';

/** A single password requirement displayed in the live checklist. */
export interface PasswordRule {
  readonly id: string;
  readonly label: string;
  readonly test: (value: string) => boolean;
}

/** Discrete password strength level (0 = empty, 1 = weak .. 4 = strong). */
export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4;

/** Result returned by a custom strength evaluator. */
export interface PasswordStrength {
  readonly score: PasswordStrengthScore;
  readonly label: string;
}

export interface PasswordInputProps
  extends
    Omit<ComponentProps<'input'>, 'size' | 'ref' | 'placeholder' | 'type' | 'value' | 'defaultValue'>,
    Omit<DataApi, 'tone'> {
  /** Floating label (E1). Required: a placeholder is never the only label. */
  label: string;
  /** Controlled password value. */
  value?: string;
  /** Initial password value when uncontrolled. */
  defaultValue?: string;
  /** Controlled visibility of the password text. */
  revealed?: boolean;
  /** Initial visibility when uncontrolled. Defaults to false (masked). */
  defaultRevealed?: boolean;
  /** Called when the user toggles password visibility. */
  onRevealedChange?: (revealed: boolean) => void;
  /** Shown as "(opcional)" in the label when not required. */
  optional?: boolean;
  optionalText?: string;
  shape?: Shape;
  invalid?: boolean;
  valid?: boolean;
  /** Shows a spinner and sets aria-busy while validating asynchronously. */
  loading?: boolean;
  iconStart?: IconSource;
  /** Requirements shown up front and ticked live as the user types (C4.4). */
  rules?: readonly PasswordRule[];
  /** Optional strength meter paired with a text label (never colour-only). */
  showStrength?: boolean;
  /** Custom strength evaluator overriding the built-in heuristic. */
  evaluateStrength?: (value: string) => PasswordStrength;
  /** Accessible name for the toggle when the password is hidden. */
  showLabel?: string;
  /** Accessible name for the toggle when the password is visible. */
  hideLabel?: string;
  /** Warning shown when Caps Lock is active while typing. */
  capsLockLabel?: string;
  /** Labels for strength levels 1..4 when using the default evaluator. */
  strengthLabels?: readonly [string, string, string, string];
  /** Accessible summary formatter for met rules (announced politely). */
  formatRulesSummary?: (met: number, total: number) => string;
  wrapperClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

function defaultEvaluateStrength(value: string, labels: readonly [string, string, string, string]): PasswordStrength {
  if (value.length === 0) return { score: 0, label: '' };
  let points = 0;
  if (value.length >= 8) points += 1;
  if (value.length >= 12) points += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) points += 1;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) points += 1;
  const scores = [1, 2, 3, 4] as const;
  const idx = Math.max(0, Math.min(3, points - 1));
  return { score: scores[idx], label: labels[idx] };
}

/**
 * Password field (C4.4, C4.3, C12, D1).
 *
 * Includes a real show/hide button with aria-pressed, never blocks paste or password
 * managers, sets autocomplete (current-password or new-password when rules exist),
 * surfaces a Caps Lock hint, and optionally displays a live rules checklist and
 * text-labelled strength meter.
 */
export function PasswordInput({
  label,
  value: valueProp,
  defaultValue = '',
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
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
  rules,
  showStrength = false,
  evaluateStrength,
  showLabel: showLabelProp,
  hideLabel: hideLabelProp,
  capsLockLabel: capsLockLabelProp,
  strengthLabels: strengthLabelsProp,
  formatRulesSummary: formatRulesSummaryProp,
  autoComplete,
  id: idProp,
  disabled,
  readOnly,
  className,
  wrapperClassName,
  onChange,
  onKeyDown,
  onKeyUp,
  onBlur,
  ref,
  'aria-describedby': ariaDescribedBy,
  ...rest
}: PasswordInputProps) {
  const { t } = useLocale();
  const optionalText = optionalTextProp ?? t('common.optional');
  const showLabel = showLabelProp ?? t('password.show');
  const hideLabel = hideLabelProp ?? t('password.hide');
  const capsLockLabel = capsLockLabelProp ?? t('password.capsLock');
  const strengthLabels: readonly [string, string, string, string] = strengthLabelsProp ?? [
    t('password.strengthWeak'),
    t('password.strengthFair'),
    t('password.strengthGood'),
    t('password.strengthStrong'),
  ];
  const formatRulesSummary =
    formatRulesSummaryProp ?? ((met: number, total: number) => t('password.rulesSummary', { met, total }));
  const autoId = useId();
  const id = idProp ?? autoId;
  const rulesId = `${id}-rules`;
  const capsId = `${id}-caps`;
  const strengthId = `${id}-strength`;

  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const currentValue = valueProp ?? innerValue;
  const [revealed, setRevealed] = useControllableState(revealedProp, defaultRevealed, onRevealedChange);
  const [capsLock, setCapsLock] = useState(false);

  useFieldFeedback(fieldRef, invalid);
  // Native form reset returns to defaultValue when uncontrolled (#131).
  useFormReset(fieldRef, () => {
    if (valueProp === undefined) setInnerValue(defaultValue);
  });

  const ruleList = rules ?? [];
  const hasRules = ruleList.length > 0;
  const resolvedAutoComplete = autoComplete ?? (hasRules ? 'new-password' : 'current-password');
  const ruleResults = ruleList.map((rule) => ({ ...rule, met: rule.test(currentValue) }));
  const metCount = ruleResults.filter((r) => r.met).length;
  const strength = showStrength
    ? (evaluateStrength?.(currentValue) ?? defaultEvaluateStrength(currentValue, strengthLabels))
    : null;
  const statusIcon = invalid ? 'warning' : valid ? 'check' : undefined;

  const describedBy =
    [
      ariaDescribedBy,
      capsLock ? capsId : undefined,
      strength && strength.score > 0 ? strengthId : undefined,
      hasRules ? rulesId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  const syncCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === 'function') {
      setCapsLock(event.getModifierState('CapsLock'));
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (valueProp === undefined) setInnerValue(event.target.value);
    onChange?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    syncCapsLock(event);
    onKeyDown?.(event);
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLInputElement>) => {
    syncCapsLock(event);
    onKeyUp?.(event);
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    setCapsLock(false);
    onBlur?.(event);
  };

  return (
    <div className={cx('m-pw', wrapperClassName)} {...dataApi({ size, density, motion })}>
      <div
        ref={fieldRef}
        className="m-field m-input"
        {...dataApi({ size, density, motion }, shape)}
        data-invalid={invalid || undefined}
        data-valid={(valid && !invalid) || undefined}
        data-disabled={disabled || undefined}
        data-readonly={readOnly || undefined}
        data-busy={loading || undefined}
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
            type={revealed ? 'text' : 'password'}
            autoComplete={resolvedAutoComplete}
            autoCapitalize="none"
            spellCheck={false}
            className={cx('m-field-control', className)}
            placeholder=" "
            value={currentValue}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            aria-invalid={invalid || undefined}
            aria-busy={loading || undefined}
            aria-describedby={describedBy}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onBlur={handleBlur}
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
        {loading && <Spinner size="sm" decorative />}
        {!loading && statusIcon && <Icon name={statusIcon} size="sm" className="m-field-icon m-field-status" />}
        <button
          type="button"
          className="m-pw-toggle"
          aria-pressed={revealed}
          aria-label={revealed ? hideLabel : showLabel}
          disabled={disabled}
          onClick={() => setRevealed(!revealed)}
        >
          <Icon name={revealed ? 'eye-off' : 'eye'} size="sm" />
        </button>
      </div>

      {capsLock && (
        <p id={capsId} className="m-pw-caps" role="status" aria-live="polite">
          <Icon name="warning" size="sm" />
          <span>{capsLockLabel}</span>
        </p>
      )}

      {strength && strength.score > 0 && (
        <div id={strengthId} className="m-pw-strength" data-score={strength.score} aria-live="polite">
          <div className="m-pw-bars" aria-hidden="true">
            {[1, 2, 3, 4].map((level) => (
              <span key={level} className="m-pw-bar" data-filled={level <= strength.score || undefined} />
            ))}
          </div>
          <span className="m-pw-strength-label">{strength.label}</span>
        </div>
      )}

      {hasRules && (
        <>
          <ul id={rulesId} className="m-pw-rules">
            {ruleResults.map((rule) => (
              <li key={rule.id} className="m-pw-rule" data-met={rule.met || undefined}>
                <Icon name={rule.met ? 'circle-check' : 'circle-dashed'} size="sm" />
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
          <span className="m-pw-sr-only" aria-live="polite" aria-atomic="true">
            {formatRulesSummary(metCount, ruleResults.length)}
          </span>
        </>
      )}
    </div>
  );
}
