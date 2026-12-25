import { useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { isRtl } from '../../../utils/direction';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import {
  addDays,
  addMonths,
  between,
  dayNumber,
  isBlocked,
  isRangeValue,
  monthGrid,
  monthLabel,
  sameDay,
  weekStart,
  weekdayLabels,
  type CalendarDay,
  type CalendarRange,
} from './day';
import './Calendar.css';

export type { CalendarDay, CalendarRange };

export interface CalendarEvent {
  date: CalendarDay;
  label: string;
}

export interface CalendarProps extends Pick<DataApi, 'tone' | 'size' | 'density' | 'motion'> {
  mode?: 'single' | 'range';
  value?: CalendarDay | CalendarRange;
  defaultValue?: CalendarDay | CalendarRange;
  onValueChange?: (value: CalendarDay | CalendarRange) => void;
  locale?: string;
  min?: CalendarDay;
  max?: CalendarDay;
  disabledDates?: CalendarDay[];
  events?: CalendarEvent[];
  label?: string;
  /** Fixed "today" so tests do not depend on the clock. */
  today?: CalendarDay;
  prevLabel?: string;
  nextLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Calendar (D3, C4.6). A month grid: type nothing here, pick a day or a range.
 * Use it inside a date field when people should see the month. Do not use it as a
 * date input by itself when typing would be faster. Today and the selection differ
 * by shape. An event shows its name, not a coloured dot. Changing month fades; it
 * does not slide. Motion is subtle.
 */
export function Calendar({
  mode = 'single',
  value,
  defaultValue,
  onValueChange,
  locale: localeProp,
  min,
  max,
  disabledDates,
  events = [],
  label: labelProp,
  today,
  prevLabel: prevLabelProp,
  nextLabel: nextLabelProp,
  tone = 'accent',
  size,
  density,
  motion = 'subtle',
  className,
  ref,
}: CalendarProps) {
  const { locale: ctxLocale, t } = useLocale();
  const locale = localeProp ?? ctxLocale;
  const label = labelProp ?? t('calendar.label');
  const prevLabel = prevLabelProp ?? t('calendar.previousMonth');
  const nextLabel = nextLabelProp ?? t('calendar.nextMonth');
  const clock = today ?? localToday();
  const start = weekStart(locale);
  const model = useCalendarModel({ mode, value, defaultValue, onValueChange, clock, min, max, disabledDates, start });
  const cells = monthGrid(model.visible, start);
  const weeks = [0, 1, 2, 3, 4, 5].map((week) => cells.slice(week * 7, week * 7 + 7));
  const range = isRangeValue(model.value) ? model.value : undefined;
  const selected = !isRangeValue(model.value) ? model.value : undefined;
  const previewEnd = range?.start && !range.end ? model.hover : undefined;
  return (
    <div ref={ref} className={cx('m-calendar', className)} {...dataApi({ tone, size, density, motion })}>
      <div className="m-calendar-bar">
        <IconButton
          icon="chevron-left"
          label={prevLabel}
          tooltip={false}
          variant="ghost"
          size="sm"
          onClick={() => model.page(-1)}
        />
        <h2 className="m-calendar-title">{monthLabel(model.visible, locale)}</h2>
        <IconButton
          icon="chevron-right"
          label={nextLabel}
          tooltip={false}
          variant="ghost"
          size="sm"
          onClick={() => model.page(1)}
        />
      </div>
      <div
        key={`${model.visible.year}-${model.visible.month}`}
        className="m-calendar-grid"
        role="grid"
        aria-label={label}
        onKeyDown={model.onKey}
      >
        <div role="row" className="m-calendar-week">
          {weekdayLabels(locale, start).map((name, index) => (
            <span key={index} role="columnheader" className="m-calendar-head">
              {name}
            </span>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={dayNumber(week[0])} role="row" className="m-calendar-week">
            {week.map((day) => (
              <DayCell
                key={dayNumber(day)}
                day={day}
                visible={model.visible}
                cursor={model.tabStop}
                clock={clock}
                selected={selected}
                range={range}
                previewEnd={previewEnd}
                events={events}
                blocked={isBlocked(day, min, max, disabledDates)}
                buttonRef={sameDay(day, model.cursor) ? model.cursorRef : undefined}
                onChoose={model.choose}
                onHover={model.setHover}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function localToday(): CalendarDay {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

function useCalendarModel({
  mode,
  value: valueProp,
  defaultValue,
  onValueChange,
  clock,
  min,
  max,
  disabledDates,
  start,
}: {
  mode: 'single' | 'range';
  value?: CalendarDay | CalendarRange;
  defaultValue?: CalendarDay | CalendarRange;
  onValueChange?: (value: CalendarDay | CalendarRange) => void;
  clock: CalendarDay;
  min?: CalendarDay;
  max?: CalendarDay;
  disabledDates?: CalendarDay[];
  start: number;
}) {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const setValue = (next: CalendarDay | CalendarRange) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };
  const anchor = !isRangeValue(value) ? value : value?.start;
  const [visible, setVisible] = useState<CalendarDay>(anchor ?? clock);
  const [cursor, setCursor] = useState<CalendarDay>(anchor ?? clock);
  const [hover, setHover] = useState<CalendarDay>();
  const cursorRef = useRef<HTMLButtonElement>(null);
  // Follow a selected day that changes to another month (e.g. a date typed in DatePicker), so the
  // selection stays visible. Month paging by the user does not change the value (#210).
  const anchorKey = anchor ? dayNumber(anchor) : null;
  const [seenAnchor, setSeenAnchor] = useState(anchorKey);
  if (anchorKey !== seenAnchor) {
    setSeenAnchor(anchorKey);
    if (anchor && (anchor.year !== visible.year || anchor.month !== visible.month)) {
      setVisible({ year: anchor.year, month: anchor.month, day: 1 });
      setCursor(anchor);
    }
  }
  const blocked = (day: CalendarDay) => isBlocked(day, min, max, disabledDates);
  // Disabled days cannot take focus, so the roving tab stop and keyboard moves use the nearest
  // enabled day instead of a disabled cursor (e.g. today before min) (#144).
  const enabledNear = (day: CalendarDay, visibleMonth: CalendarDay) => {
    if (!blocked(day)) return day;
    const candidates = monthGrid(visibleMonth, start).filter((d) => !blocked(d));
    if (candidates.length === 0) return day;
    const target = dayNumber(day);
    return candidates.reduce((best, d) =>
      Math.abs(dayNumber(d) - target) < Math.abs(dayNumber(best) - target) ? d : best,
    );
  };
  const visibleOf = (day: CalendarDay) => ({ year: day.year, month: day.month, day: 1 });
  const tabStop = enabledNear(cursor, visible);
  const go = (next: CalendarDay) => {
    setCursor(enabledNear(next, visibleOf(next)));
    setVisible({ year: next.year, month: next.month, day: 1 });
    queueMicrotask(() => cursorRef.current?.focus());
  };
  const choose = (day: CalendarDay) => {
    if (mode === 'single') {
      setValue(day);
      return;
    }
    const range = isRangeValue(value) ? value : undefined;
    if (!range?.start || range.end) setValue({ start: day });
    else {
      const [start, end] = dayNumber(day) < dayNumber(range.start) ? [day, range.start] : [range.start, day];
      setValue({ start, end });
    }
  };
  const onKey = (event: KeyboardEvent) => {
    const rtl = isRtl(event.currentTarget);
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 7, ArrowUp: -7 }[event.key];
    const from = tabStop;
    if (step) {
      event.preventDefault();
      let next = addDays(from, step);
      for (let i = 0; i < 366 && blocked(next); i += 1) next = addDays(next, step);
      if (!blocked(next)) go(next);
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const weekday = new Date(Date.UTC(from.year, from.month - 1, from.day)).getUTCDay();
      const delta = (weekday - start + 7) % 7;
      const dir = event.key === 'Home' ? 1 : -1;
      let next = addDays(from, event.key === 'Home' ? -delta : 6 - delta);
      for (let i = 0; i < 6 && blocked(next); i += 1) next = addDays(next, dir);
      if (!blocked(next)) go(next);
      return;
    }
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault();
      const target = addMonths(from, event.key === 'PageUp' ? -1 : 1);
      const next = enabledNear(target, visibleOf(target));
      if (!blocked(next)) go(next);
    }
  };
  return {
    value,
    visible,
    cursor,
    tabStop,
    hover,
    cursorRef,
    setHover,
    choose,
    onKey,
    page: (count: number) => {
      const target = addMonths(tabStop, count);
      go(enabledNear(target, visibleOf(target)));
    },
  };
}

function DayCell({
  day,
  visible,
  cursor,
  clock,
  selected,
  range,
  previewEnd,
  events,
  blocked,
  buttonRef,
  onChoose,
  onHover,
}: {
  day: CalendarDay;
  visible: CalendarDay;
  cursor: CalendarDay;
  clock: CalendarDay;
  selected?: CalendarDay;
  range?: CalendarRange;
  previewEnd?: CalendarDay;
  events: CalendarEvent[];
  blocked: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  onChoose: (day: CalendarDay) => void;
  onHover: (day?: CalendarDay) => void;
}) {
  const { t } = useLocale();
  const names = events.filter((item) => sameDay(item.date, day));
  const today = sameDay(day, clock);
  const on = sameDay(day, selected) || sameDay(day, range?.start) || sameDay(day, range?.end);
  const inside = between(day, range?.start, range?.end) || between(day, range?.start, previewEnd);
  const label = [String(day.day), today ? t('calendar.today') : '', names.map((item) => item.label).join(', ')]
    .filter(Boolean)
    .join(', ');
  return (
    <div role="gridcell" aria-selected={on || undefined} aria-disabled={blocked || undefined}>
      <button
        ref={buttonRef}
        type="button"
        className="m-calendar-day m-focus"
        tabIndex={sameDay(day, cursor) ? 0 : -1}
        aria-current={today ? 'date' : undefined}
        aria-label={label}
        disabled={blocked}
        aria-disabled={blocked || undefined}
        data-outside={day.month !== visible.month || undefined}
        data-in-range={(inside && !on) || undefined}
        data-preview={(previewEnd && between(day, range?.start, previewEnd) && !on) || undefined}
        onClick={() => onChoose(day)}
        onMouseEnter={() => onHover(day)}
        onFocus={() => onHover(day)}
      >
        <span>{day.day}</span>
        {names.map((item) => (
          <span key={item.label} className="m-calendar-event">
            {item.label}
          </span>
        ))}
      </button>
    </div>
  );
}
