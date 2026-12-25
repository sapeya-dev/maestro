import { addDays, dayNumber, type CalendarDay } from '../../03-organisms/03.05-Calendar/day';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
// English names and abbreviations (#134). Spanish "sep"/"sept" also match September.
const MONTHS_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

function monthFromName(name: string): number {
  const word = name.replace(/\.+$/, '');
  if (word.length < 3) return 0;
  const spanish = MONTHS.findIndex((month) => month.startsWith(word) || word.startsWith(month)) + 1;
  if (spanish > 0) return spanish;
  return MONTHS_EN.findIndex((month) => word.startsWith(month)) + 1;
}

function checked(year: number, month: number, day: number): CalendarDay | undefined {
  if (month < 1 || month > 12 || day < 1) return undefined;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return undefined;
  return { year, month, day };
}

/** Several shapes, day-first when ambiguous (V18). Returns nothing when the text is not a real day. */
export function parseDate(text: string): CalendarDay | undefined {
  const raw = text.trim().toLowerCase();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (iso) return checked(+iso[1], +iso[2], +iso[3]);
  const numeric = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw);
  if (numeric) return checked(+numeric[3], +numeric[2], +numeric[1]);
  const named = /^(\d{1,2})\s+([a-záéíóúñ.]+)\s+(\d{4})$/.exec(raw);
  if (!named) return undefined;
  const month = monthFromName(named[2]);
  return month > 0 ? checked(+named[3], month, +named[1]) : undefined;
}

export function isoDate(day: CalendarDay) {
  return `${day.year}-${String(day.month).padStart(2, '0')}-${String(day.day).padStart(2, '0')}`;
}

export function echoDate(day: CalendarDay, locale = 'es') {
  return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(Date.UTC(day.year, day.month - 1, day.day)),
  );
}

export function formatInput(day: CalendarDay) {
  return `${day.day}/${day.month}/${day.year}`;
}

export function outside(day: CalendarDay, min?: CalendarDay, max?: CalendarDay) {
  if (min && dayNumber(day) < dayNumber(min)) return true;
  if (max && dayNumber(day) > dayNumber(max)) return true;
  return false;
}

export function lastDays(end: CalendarDay, count: number) {
  return { start: addDays(end, -(count - 1)), end };
}
