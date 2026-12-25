import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from 'react';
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
  const [stored, setCode] = useControllableState(value, defaultValue, onValueChange);
  // Boxes may be left empty before the focused one; those gaps are kept as spaces internally and
  // never exposed through onValueChange or the hidden input (#204).
  const [gaps, setGaps] = useState<string | null>(null);
  const code = gaps !== null && compact(gaps) === stored ? gaps : stored;
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  const root = useRef<HTMLDivElement>(null);
  // Native form reset returns to defaultValue when uncontrolled (#131).
  useFormReset(root, () => {
    if (value === undefined) setCode(defaultValue);
    setGaps(null);
  });
  const left = useCooldown(cooldown);
  const chars = Array.from({ length }, (_, i) => code[i] ?? '');
  const write = (next: string) => {
    const slots = sanitizeSlots(next, length, alphanumeric);
    const clean = compact(slots);
    setGaps(slots.includes(' ') ? slots : null);
    setCode(clean);
    if (clean.length === length && !slots.includes(' ')) onComplete?.(clean);
    return slots;
  };
  // A full code (paste, SMS autofill) replaces everything; a fragment lands at the focused box (#137).
  const fill = (raw: string, index: number) => {
    const incoming = sanitize(raw, length, alphanumeric);
    if (!incoming) return { clean: code, focus: index };
    const from = incoming.length >= length ? 0 : index;
    const merged = code.padEnd(from, ' ').slice(0, from) + incoming + code.slice(from + incoming.length);
    const clean = write(merged);
    return { clean, focus: Math.min(from + incoming.length, length - 1) };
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
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => {
              const typed = sanitize(event.target.value, length, alphanumeric);
              if (!event.target.value) {
                // Cleared box: drop its character (previous behaviour). With a gap after it, only
                // this box is cleared so the following characters keep their boxes (#204).
                const slots = code.padEnd(length, ' ');
                if (slots.slice(index + 1).includes(' ') || slots[index] === ' ')
                  write(slots.slice(0, index) + ' ' + slots.slice(index + 1));
                else write(code.slice(0, index) + code.slice(index + 1));
                return;
              }
              if (!typed) return;
              let entry = typed;
              // Typing into a filled box keeps the old character next to the new one: drop the old one (#137).
              if (char && typed.length > 1 && typed.length < length) {
                entry = typed.startsWith(char)
                  ? typed.slice(char.length)
                  : typed.endsWith(char)
                    ? typed.slice(0, -char.length)
                    : typed.slice(-1);
              }
              if (entry.length === 1 && typed.length < length) {
                const next = code.padEnd(index, ' ').slice(0, index) + entry + code.slice(index + 1);
                write(next);
                boxes.current[Math.min(index + 1, length - 1)]?.focus();
                return;
              }
              // A full code (autofill) replaces everything; a fragment lands at this box.
              const { focus } = fill(entry, index);
              boxes.current[focus]?.focus();
            }}
            onKeyDown={(event) => onBoxKey(event, index, boxes.current, length)}
            onPaste={(event) => {
              event.preventDefault();
              const { focus } = fill(event.clipboardData.getData('text'), index);
              boxes.current[focus]?.focus();
            }}
          />
        ))}
      </div>
      <p className="m-otp-error" role={error ? 'alert' : undefined}>
        {error}
      </p>
      {name && <input type="hidden" name={name} value={compact(code)} />}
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

/** Drops placeholder spaces: the public value is always the compact code. */
function compact(slots: string) {
  return slots.replace(/ /g, '');
}

/** Like sanitize, but keeps interior spaces that stand for empty boxes; trailing ones are dropped. */
function sanitizeSlots(value: string, length: number, alphanumeric: boolean) {
  const clean = alphanumeric ? value.replace(/[^a-z0-9 ]/gi, '') : value.replace(/[^\d ]/g, '');
  return clean.slice(0, length).replace(/ +$/, '');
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
