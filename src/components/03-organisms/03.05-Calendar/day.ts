/** A calendar day as numbers. Never parsed from a date string, so time zones cannot shift it. */
export interface CalendarDay {
  year: number;
  month: number;
  day: number;
}

export interface CalendarRange {
  start?: CalendarDay;
  end?: CalendarDay;
}

export function dayNumber(d: CalendarDay) {
  return d.year * 10000 + d.month * 100 + d.day;
}

export function sameDay(a?: CalendarDay, b?: CalendarDay) {
  return !!a && !!b && dayNumber(a) === dayNumber(b);
}

function fromUtc(ms: number): CalendarDay {
  const date = new Date(ms);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

export function addDays(day: CalendarDay, count: number) {
  return fromUtc(Date.UTC(day.year, day.month - 1, day.day) + count * 86400000);
}

export function addMonths(day: CalendarDay, count: number): CalendarDay {
  const index = day.year * 12 + (day.month - 1) + count;
  const year = Math.floor(index / 12);
  const month = (((index % 12) + 12) % 12) + 1;
  const last = fromUtc(Date.UTC(year, month, 0)).day;
  return { year, month, day: Math.min(day.day, last) };
}

/** 0 = Sunday … 6 = Saturday. Falls back to Monday. */
export function weekStart(locale: string): number {
  const info = (new Intl.Locale(locale) as Intl.Locale & { weekInfo?: { firstDay?: number } }).weekInfo;
  const first = info?.firstDay;
  if (first != null && first >= 1 && first <= 7) return first % 7;
  return 1;
}

export function monthGrid(visible: CalendarDay, start: number): CalendarDay[] {
  const first = { year: visible.year, month: visible.month, day: 1 };
  const weekday = new Date(Date.UTC(first.year, first.month - 1, 1)).getUTCDay();
  const origin = addDays(first, -((weekday - start + 7) % 7));
  return Array.from({ length: 42 }, (_, i) => addDays(origin, i));
}

export function monthLabel(day: CalendarDay, locale: string) {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(day.year, day.month - 1, 1)),
  );
}

export function weekdayLabels(locale: string, start: number) {
  const format = new Intl.DateTimeFormat(locale, { weekday: 'narrow', timeZone: 'UTC' });
  return Array.from({ length: 7 }, (_, i) => format.format(new Date(Date.UTC(2023, 0, 1 + start + i))));
}

export function between(day: CalendarDay, start?: CalendarDay, end?: CalendarDay) {
  if (!start || !end) return false;
  const n = dayNumber(day);
  const a = dayNumber(start);
  const b = dayNumber(end);
  return n >= Math.min(a, b) && n <= Math.max(a, b);
}

export function isBlocked(day: CalendarDay, min?: CalendarDay, max?: CalendarDay, disabled?: CalendarDay[]) {
  if (min && dayNumber(day) < dayNumber(min)) return true;
  if (max && dayNumber(day) > dayNumber(max)) return true;
  return disabled?.some((item) => sameDay(item, day)) ?? false;
}

export function isRangeValue(value: CalendarDay | CalendarRange | undefined): value is CalendarRange {
  return !!value && 'start' in value;
}
