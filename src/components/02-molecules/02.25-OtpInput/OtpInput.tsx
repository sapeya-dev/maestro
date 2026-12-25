import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFormReset } from '../../../hooks/useFormReset';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { isRtl } from '../../../utils/direction';
import { mergeRefs } from '../../../utils/mergeRefs';
import './OtpInput.css';

export interface OtpInputProps extends Pick<DataApi, 'size' | 'density' | 'motion'> {
  label: string;
  length?: number;
  alphanumeric?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onComplete?: (code: string) => void;
  invalid?: boolean;
  error?: string;
  /** Seconds until resend is allowed. 0 hides the countdown. */
  cooldown?: number;
  onResend?: () => void;
  resendLabel?: string;
  name?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * One-time code (D2, C4.5). One value, drawn as boxes. Paste fills them, a digit moves
 * focus forward, and backspace moves back. Use it for a code sent to the person.
 * Do not use it for a password or a PIN people chose. An error shakes; reduced motion
 * flashes the border instead. Motion is expressive only on that error.
 */
export function OtpInput({
  label,
  length = 6,
  alphanumeric = false,
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  invalid = false,
  error,
  cooldown = 0,
  onResend,
  resendLabel: resendLabelProp,
  name,
  size,
  density,
  motion = 'subtle',
  className,
  ref,
}: OtpInputProps) {
  const { t } = useLocale();
  const resendLabel = resendLabelProp ?? t('otp.resend');
  const [code, setCode] = useControllableState(value, defaultValue, onValueChange);
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  const root = useRef<HTMLDivElement>(null);
  // Native form reset returns to defaultValue when uncontrolled (#131).
  useFormReset(root, () => {
    if (value === undefined) setCode(defaultValue);
  });
  const left = useCooldown(cooldown);
  const chars = Array.from({ length }, (_, i) => code[i] ?? '');
  const write = (next: string) => {
    const clean = sanitize(next, length, alphanumeric);
    setCode(clean);
    if (clean.length === length) onComplete?.(clean);
    return clean;
  };
  return (
    <div
      ref={mergeRefs(ref, root)}
      className={cx('m-otp', className)}
      data-invalid={invalid || undefined}
      {...dataApi({ size, density, motion })}
    >
      <span className="m-otp-label" id={name ? `${name}-label` : undefined}>
        {label}
      </span>
      <div
        className="m-otp-boxes"
        role="group"
        aria-labelledby={name ? `${name}-label` : undefined}
        aria-label={name ? undefined : label}
      >
        {chars.map((char, index) => (
          <input
            key={index}
            ref={(node) => {
              boxes.current[index] = node;
            }}
            className="m-otp-box m-focus"
            inputMode={alphanumeric ? 'text' : 'numeric'}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={t('otp.digit', { label, index: index + 1, length })}
            maxLength={length}
            value={char}
            onChange={(event) => {
              const clean = write(code.slice(0, index) + event.target.value + code.slice(index + 1));
              boxes.current[Math.min(clean.length, length - 1)]?.focus();
            }}
            onKeyDown={(event) => onBoxKey(event, index, boxes.current, length)}
            onPaste={(event) => paste(event, index, write, boxes.current, length)}
          />
        ))}
      </div>
      <p className="m-otp-error" role={error ? 'alert' : undefined}>
        {error}
      </p>
      {name && <input type="hidden" name={name} value={code} />}
      {onResend && (
        <button type="button" className="m-otp-resend m-focus" disabled={left > 0} onClick={onResend}>
          {left > 0 ? t('otp.resendIn', { label: resendLabel, seconds: left }) : resendLabel}
        </button>
      )}
      <p className="m-sr-only" aria-live="polite">
        {left > 0 ? t('otp.resendWait', { seconds: left }) : ''}
      </p>
    </div>
  );
}

function sanitize(value: string, length: number, alphanumeric: boolean) {
  const clean = alphanumeric ? value.replace(/[^a-z0-9]/gi, '') : value.replace(/\D/g, '');
  return clean.slice(0, length);
}

function onBoxKey(
  event: KeyboardEvent<HTMLInputElement>,
  index: number,
  boxes: Array<HTMLInputElement | null>,
  length: number,
) {
  // Arrow keys move between boxes without changing the value; mirrored in RTL (#135).
  const rtl = isRtl(event.currentTarget);
  const previous = rtl ? 'ArrowRight' : 'ArrowLeft';
  const next = rtl ? 'ArrowLeft' : 'ArrowRight';
  let target: number | undefined;
  if (event.key === previous) target = Math.max(0, index - 1);
  else if (event.key === next) target = Math.min(length - 1, index + 1);
  else if (event.key === 'Home') target = 0;
  else if (event.key === 'End') target = length - 1;
  if (target !== undefined) {
    event.preventDefault();
    boxes[target]?.focus();
    boxes[target]?.select();
    return;
  }
  backspace(event, index, boxes);
}

function backspace(event: KeyboardEvent<HTMLInputElement>, index: number, boxes: Array<HTMLInputElement | null>) {
  if (event.key !== 'Backspace' || event.currentTarget.value) return;
  event.preventDefault();
  boxes[Math.max(0, index - 1)]?.focus();
}

function paste(
  event: ClipboardEvent<HTMLInputElement>,
  index: number,
  write: (value: string) => string,
  boxes: Array<HTMLInputElement | null>,
  length: number,
) {
  event.preventDefault();
  const clean = write(event.clipboardData.getData('text'));
  boxes[Math.min(index + clean.length, length - 1)]?.focus();
}

function useCooldown(seconds: number) {
  const [clock, setClock] = useState({ seconds, left: seconds });
  if (clock.seconds !== seconds) setClock({ seconds, left: seconds });
  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setInterval(
      () => setClock((current) => ({ ...current, left: current.left > 0 ? current.left - 1 : 0 })),
      1000,
    );
    return () => clearInterval(timer);
  }, [seconds]);
  return clock.left;
}
