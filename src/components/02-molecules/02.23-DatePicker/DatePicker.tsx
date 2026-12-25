import { useEffect, useId, useRef, useState, type ReactNode, type Ref } from 'react';
import {
  FloatingFocusManager,
  FloatingOverlay,
  FloatingPortal,
  useDismiss,
  useFloating,
  useInteractions,
} from '@floating-ui/react';
import { portalRootKey, usePortalRoot } from '../../../provider/portalContext';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { useFormReset } from '../../../hooks/useFormReset';
import { useInitialFocusGuard } from '../../../hooks/useInitialFocusGuard';
import { Input } from '../../01-atoms/01.02-Input/Input';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { Calendar, type CalendarDay, type CalendarRange } from '../../03-organisms/03.05-Calendar/Calendar';
import { Popover } from '../02.06-Popover/Popover';
import { echoDate, formatInput, isoDate, lastDays, outside, parseDate } from './parse';
import './DatePicker.css';

export interface DatePickerProps extends Pick<DataApi, 'size' | 'density' | 'motion'> {
  label: string;
  mode?: 'single' | 'range';
  value?: CalendarDay | CalendarRange;
  defaultValue?: CalendarDay | CalendarRange;
  onValueChange?: (value: CalendarDay | CalendarRange | undefined) => void;
  name?: string;
  locale?: string;
  min?: CalendarDay;
  max?: CalendarDay;
  error?: string;
  /** Forces the bottom sheet. Otherwise a narrow viewport does. */
  sheet?: boolean;
  today?: CalendarDay;
  /** Disables typing and the calendar button (#114). */
  disabled?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Date field (D2, C4.6, E5). Type a day or open the calendar. No native date input.
 * Several formats are accepted and the interpreted day is shown back. A range previews
 * in the calendar. On a narrow screen the calendar sits in a modal bottom sheet. Motion follows the calendar: a fade, not a slide.
 */
export function DatePicker(props: DatePickerProps) {
  if (props.mode === 'range') return <RangePicker {...props} />;
  return <SinglePicker {...props} />;
}

export function DateRangePicker(props: Omit<DatePickerProps, 'mode'>) {
  return <DatePicker {...props} mode="range" />;
}

function SinglePicker({
  label,
  value,
  defaultValue,
  onValueChange,
  name,
  locale: localeProp,
  min,
  max,
  error,
  sheet,
  today,
  disabled = false,
  size,
  density,
  motion = 'subtle',
  className,
  ref,
}: DatePickerProps) {
  const { locale: ctxLocale, t } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const day = (value ?? defaultValue) as CalendarDay | undefined;
  const [text, setText] = useState(day ? formatInput(day) : '');
  // Controlled: follow later changes of the value (reset, prefill, presets) unless the typed
  // text already means that day, so partial input is kept while editing (#123).
  const valueKey = value === undefined ? '' : isoDate(value as CalendarDay);
  const [seenKey, setSeenKey] = useState(valueKey);
  if (valueKey !== seenKey) {
    setSeenKey(valueKey);
    const typed = parseDate(text);
    const typedKey = typed ? isoDate(typed) : '';
    if (typedKey !== valueKey) setText(value ? formatInput(value as CalendarDay) : '');
  }
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // Native form reset returns to defaultValue when uncontrolled, or to the controlled day (#131).
  useFormReset(root, () => {
    const initial = (value !== undefined ? value : defaultValue) as CalendarDay | undefined;
    setText(initial ? formatInput(initial) : '');
    setOpen(false);
  });
  const parsed = parseDate(text);
  const finished = /^(?:\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{4}|\d{1,2}\s+\S+\s+\d{4})$/.test(text.trim());
  const bad = finished && !parsed;
  const blocked = !!parsed && outside(parsed, min, max);
  const message = error ?? (blocked ? t('datePicker.outOfRange') : bad ? t('datePicker.invalid') : undefined);
  const commit = (next: CalendarDay) => {
    if (disabled) return;
    setText(formatInput(next));
    onValueChange?.(next);
    setOpen(false);
    input.current?.focus();
  };
  return (
    <div
      ref={mergeRefs(ref, root)}
      className={cx('m-date', className)}
      data-disabled={disabled || undefined}
      {...dataApi({ size, density, motion })}
    >
      <div className="m-date-row">
        <Input
          ref={input}
          label={label}
          value={text}
          disabled={disabled}
          invalid={!!message}
          autoComplete="off"
          onChange={(event) => {
            setText(event.target.value);
            onValueChange?.(parseDate(event.target.value));
          }}
          onKeyDown={(event) => {
            if (event.altKey && event.key === 'ArrowDown') {
              event.preventDefault();
              setOpen(true);
            }
          }}
        />
        <IconButton
          icon="calendar"
          label={t('datePicker.choose', { label })}
          tooltip={false}
          variant="outline"
          disabled={disabled}
          onClick={() => setOpen(true)}
        />
      </div>
      <p className="m-date-echo">{parsed && !blocked ? echoDate(parsed, locale) : ''}</p>
      {message && (
        <p className="m-date-error" role="alert">
          {message}
        </p>
      )}
      {name && (
        <input type="hidden" name={name} value={parsed && !blocked ? isoDate(parsed) : ''} disabled={disabled} />
      )}
      <PickerFrame
        disabled={disabled}
        open={open && !disabled}
        onOpenChange={setOpen}
        sheet={sheet}
        label={label}
        onClose={() => input.current?.focus()}
      >
        <Calendar
          locale={locale}
          min={min}
          max={max}
          today={today}
          value={parsed}
          onValueChange={(next) => commit(next as CalendarDay)}
        />
      </PickerFrame>
    </div>
  );
}

function RangePicker({
  label,
  value,
  defaultValue,
  onValueChange,
  name,
  locale: localeProp,
  min,
  max,
  error,
  sheet,
  today,
  disabled = false,
  size,
  density,
  motion = 'subtle',
  className,
  ref,
}: DatePickerProps) {
  const { locale: ctxLocale, t } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const clock = today ?? localToday();
  const [inner, setInner] = useState(defaultValue as CalendarRange | undefined);
  const range = (value !== undefined ? value : inner) as CalendarRange | undefined;
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // Native form reset returns to defaultValue when uncontrolled (#131).
  useFormReset(root, () => {
    if (value === undefined) setInner(defaultValue as CalendarRange | undefined);
    setOpen(false);
  });
  const text = range?.start ? `${formatInput(range.start)}${range.end ? ` – ${formatInput(range.end)}` : ''}` : '';
  // Presets must respect min/max like the calendar days do (#147).
  const presetBlocked = (preset: CalendarRange) =>
    (!!preset.start && outside(preset.start, min, max)) || (!!preset.end && outside(preset.end, min, max));
  const todayPreset: CalendarRange = { start: clock, end: clock };
  const lastWeekPreset = lastDays(clock, 7);
  const apply = (next: CalendarRange) => {
    if (disabled || presetBlocked(next)) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    if (next.end) {
      setOpen(false);
      input.current?.focus();
    }
  };
  return (
    <div
      ref={mergeRefs(ref, root)}
      className={cx('m-date', className)}
      data-disabled={disabled || undefined}
      {...dataApi({ size, density, motion })}
    >
      <div className="m-date-row">
        <Input
          ref={input}
          label={label}
          value={text}
          readOnly
          disabled={disabled}
          invalid={!!error}
          onKeyDown={(event) => {
            if (event.altKey && event.key === 'ArrowDown') {
              event.preventDefault();
              setOpen(true);
            }
          }}
        />
        <IconButton
          icon="calendar"
          label={t('datePicker.choose', { label })}
          tooltip={false}
          variant="outline"
          disabled={disabled}
          onClick={() => setOpen(true)}
        />
      </div>
      <p className="m-date-echo">
        {range?.start && range.end ? `${echoDate(range.start, locale)} – ${echoDate(range.end, locale)}` : ''}
      </p>
      {error && (
        <p className="m-date-error" role="alert">
          {error}
        </p>
      )}
      {name && <input type="hidden" name={name} value={range?.start ? isoDate(range.start) : ''} disabled={disabled} />}
      {name && (
        <input type="hidden" name={`${name}-end`} value={range?.end ? isoDate(range.end) : ''} disabled={disabled} />
      )}
      <PickerFrame
        disabled={disabled}
        open={open && !disabled}
        onOpenChange={setOpen}
        sheet={sheet}
        label={label}
        onClose={() => input.current?.focus()}
      >
        <div className="m-date-presets">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={presetBlocked(todayPreset)}
            onClick={() => apply(todayPreset)}
          >
            {t('datePicker.today')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={presetBlocked(lastWeekPreset)}
            onClick={() => apply(lastWeekPreset)}
          >
            {t('datePicker.last7Days')}
          </Button>
        </div>
        <Calendar
          mode="range"
          locale={locale}
          min={min}
          max={max}
          today={clock}
          value={range}
          onValueChange={(next) => apply(next as CalendarRange)}
        />
      </PickerFrame>
    </div>
  );
}

function localToday(): CalendarDay {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

function PickerFrame({
  open,
  onOpenChange,
  sheet,
  label,
  onClose,
  disabled = false,
  children,
}: {
  open: boolean;
  disabled?: boolean;
  onOpenChange: (open: boolean) => void;
  sheet?: boolean;
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useLocale();
  const narrow = useNarrow();
  const titleId = useId();
  const portalRoot = usePortalRoot(undefined);
  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) onClose();
  };
  const asSheet = sheet || narrow;
  // Do not let the delayed initial focus pull focus off a control that already has it (#189).
  const focusGuard = useInitialFocusGuard<HTMLDivElement>();
  // The bottom sheet is modal like Dialog and Sheet: focus moves in, stays inside,
  // Escape closes it and focus returns to the date input (#120).
  const {
    refs: { setFloating },
    context,
  } = useFloating({
    open: open && asSheet,
    onOpenChange: (next) => {
      if (!next) close(false);
    },
  });
  const { getFloatingProps } = useInteractions([useDismiss(context, { outsidePress: true })]);
  if (asSheet) {
    if (!open) return null;
    return (
      <FloatingPortal key={portalRootKey(portalRoot)} root={portalRoot}>
        <FloatingOverlay lockScroll className="m-sheet-scrim">
          <FloatingFocusManager context={context} modal outsideElementsInert>
            <div
              ref={mergeRefs(setFloating, focusGuard)}
              className="m-date-sheet"
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              {...getFloatingProps()}
            >
              <div className="m-date-sheet-bar">
                <h2 id={titleId} className="m-date-sheet-title">
                  {label}
                </h2>
                <IconButton icon="x" label={t('common.close')} tooltip={false} onClick={() => close(false)} />
              </div>
              {children}
            </div>
          </FloatingFocusManager>
        </FloatingOverlay>
      </FloatingPortal>
    );
  }
  return (
    <Popover
      open={open}
      onOpenChange={close}
      label={label}
      trigger={
        // Only a positioning anchor: keep it out of the accessibility tree so it is not a
        // second button named like the field (#218).
        <button type="button" className="m-date-anchor" tabIndex={-1} aria-hidden="true" disabled={disabled} />
      }
    >
      {children}
    </Popover>
  );
}

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const query = matchMedia('(max-width: 40rem)');
    const apply = () => setNarrow(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);
  return narrow;
}
