/** Result of formatting an abbreviated number alongside its exact representation. */
export interface CompactNumberParts {
  readonly compact: string;
  readonly exact: string;
}

/** Options for relative-time formatting. */
export interface RelativeTimeOptions extends Intl.RelativeTimeFormatOptions {
  /** Reference timestamp in ms or Date. Pass an explicit value for SSR determinism. */
  readonly now?: Date | number;
}

const RELATIVE_UNITS: readonly { readonly unit: Intl.RelativeTimeFormatUnit; readonly ms: number }[] = [
  { unit: 'year', ms: 365 * 24 * 60 * 60 * 1000 },
  { unit: 'month', ms: 30 * 24 * 60 * 60 * 1000 },
  { unit: 'week', ms: 7 * 24 * 60 * 60 * 1000 },
  { unit: 'day', ms: 24 * 60 * 60 * 1000 },
  { unit: 'hour', ms: 60 * 60 * 1000 },
  { unit: 'minute', ms: 60 * 1000 },
  { unit: 'second', ms: 1000 },
];

function toTimestamp(input: Date | number | string): number {
  if (typeof input === 'number') return input;
  if (input instanceof Date) return input.getTime();
  return new Date(input).getTime();
}

/**
 * A number or an exact decimal string (e.g. a money amount sent by an API as "1234.50").
 * Decimal strings are formatted by Intl directly, never converted through a float.
 */
export type NumericValue = number | string;

/** Plain decimal notation, optional sign and exponent. Rejects "", "abc", "0x10", "Infinity". */
const DECIMAL_STRING = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

/** Returns a value Intl can format exactly, or null when the input is not a finite decimal. */
function toFormattable(value: NumericValue): number | Intl.StringNumericLiteral | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const trimmed = value.trim();
  return DECIMAL_STRING.test(trimmed) ? (trimmed as Intl.StringNumericLiteral) : null;
}

/** Formats a number using `Intl.NumberFormat`. */
export function formatNumber(value: NumericValue, locale = 'en', options?: Intl.NumberFormatOptions): string {
  const v = toFormattable(value);
  // Invalid input is shown as typed instead of "NaN" or a thrown RangeError.
  if (v === null) return typeof value === 'string' ? value : '';
  return new Intl.NumberFormat(locale, options).format(v);
}

/** Formats a currency amount using `Intl.NumberFormat`. */
export function formatCurrency(
  value: NumericValue,
  currency: string,
  locale = 'en',
  options?: Omit<Intl.NumberFormatOptions, 'style' | 'currency'>,
): string {
  const v = toFormattable(value);
  if (v === null) return typeof value === 'string' ? value : '';
  return new Intl.NumberFormat(locale, {
    ...options,
    style: 'currency',
    currency,
  }).format(v);
}

/** Formats a ratio (0..1) as a percentage using `Intl.NumberFormat`. */
export function formatPercent(
  value: NumericValue,
  locale = 'en',
  options?: Omit<Intl.NumberFormatOptions, 'style'>,
): string {
  const v = toFormattable(value);
  if (v === null) return typeof value === 'string' ? value : '';
  return new Intl.NumberFormat(locale, {
    ...options,
    style: 'percent',
  }).format(v);
}

/**
 * Formats a large number in compact notation and returns the exact formatted figure
 * so UI components can expose it via tooltip, `<abbr title>` or `aria-label`.
 */
export function formatCompactNumber(
  value: number,
  locale = 'en',
  options?: Omit<Intl.NumberFormatOptions, 'notation'>,
): CompactNumberParts {
  // Non-finite values render nothing, like formatNumber, instead of "NaN" or "∞" (#190).
  if (!Number.isFinite(value)) return { compact: '', exact: '' };
  const compact = new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
    ...options,
  }).format(value);
  const exact = new Intl.NumberFormat(locale, options).format(value);
  return { compact, exact };
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** ISO 8601 calendar date, optionally followed by a time ("2026-02-30", "2026-02-30T10:00:00Z"). */
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/;

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Throws for an ISO date whose day does not exist in its month, which Date would roll over (#178). */
function assertCalendarDay(value: string): void {
  const match = ISO_DATE.exec(value);
  if (!match) return;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    throw new RangeError('Invalid time value');
  }
}

/**
 * Formats a date or timestamp using `Intl.DateTimeFormat`. Pass `timeZone` for SSR determinism.
 * A date-only string ("2026-11-29") is a calendar day: it is formatted in UTC unless `timeZone` is
 * given, so it never moves to the previous day in time zones west of UTC.
 */
export function formatDate(value: Date | number | string, locale = 'en', options?: Intl.DateTimeFormatOptions): string {
  if (typeof value === 'string') assertCalendarDay(value);
  if (typeof value === 'string' && DATE_ONLY.test(value) && options?.timeZone === undefined) {
    return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
  }
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/** Formats a list of strings using `Intl.ListFormat`. */
export function formatList(items: readonly string[], locale = 'en', options?: Intl.ListFormatOptions): string {
  return new Intl.ListFormat(locale, options).format(items);
}

/**
 * Formats a relative time difference using `Intl.RelativeTimeFormat`.
 * Picks the largest fitting unit automatically. Pass `options.now` for SSR determinism.
 */
export function formatRelativeTime(
  target: Date | number | string,
  locale = 'en',
  options: RelativeTimeOptions = {},
): string {
  const { now = Date.now(), numeric = 'auto', ...rest } = options;
  // Impossible ISO calendar days are rejected instead of rolling over to the next month, as in formatDate (#191).
  if (typeof target === 'string') assertCalendarDay(target);
  if (typeof now === 'string') assertCalendarDay(now);
  const diffMs = toTimestamp(target) - toTimestamp(now);
  const absMs = Math.abs(diffMs);

  for (const entry of RELATIVE_UNITS) {
    if (absMs >= entry.ms || entry.unit === 'second') {
      const amount = Math.round(diffMs / entry.ms);
      return new Intl.RelativeTimeFormat(locale, { numeric, ...rest }).format(amount, entry.unit);
    }
  }
  return new Intl.RelativeTimeFormat(locale, { numeric, ...rest }).format(0, 'second');
}

/** Creates a locale-aware `Intl.Collator` for sorting Table rows or Select options. */
export function createCollator(
  locale = 'en',
  options: Intl.CollatorOptions = { sensitivity: 'base', numeric: true },
): Intl.Collator {
  return new Intl.Collator(locale, options);
}

/** Compares two strings with a locale-aware collator. */
export function compareText(a: string, b: string, locale = 'en', options?: Intl.CollatorOptions): number {
  return createCollator(locale, options).compare(a, b);
}

/** Parses a locale-formatted number string back into a finite number, or `null` if invalid. */
export function parseLocaleNumber(raw: string, locale = 'en'): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const parts = new Intl.NumberFormat(locale).formatToParts(123456789012.5);
  const group = parts.find((p) => p.type === 'group')?.value ?? '';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';

  let normalized = trimmed.replace(/[\u2212]/g, '-');
  const cleanGroup = group.replace(/[\u00A0\u202F\s]/g, '');
  // Space-like group separators (fr): accept any space character and compare them as one.
  const groupIsSpace = group !== '' && cleanGroup === '';
  if (groupIsSpace) normalized = normalized.replace(/[\u00A0\u202F\s]/g, '\u0000');
  else normalized = normalized.replace(/[\u00A0\u202F\s]/g, '');
  const groupChar = groupIsSpace ? '\u0000' : cleanGroup;

  // Drop currency symbols, letters and other decoration, as before, but keep the separators.
  const kept = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'e', 'E', '.', '+', '-']);
  if (groupChar) kept.add(groupChar);
  if (decimal) kept.add(decimal);
  normalized = [...normalized].filter((ch) => kept.has(ch)).join('');

  let exponent = '';
  const expAt = normalized.search(/[eE]/);
  if (expAt >= 0) {
    exponent = normalized.slice(expAt);
    normalized = normalized.slice(0, expAt);
  }

  let integer = normalized;
  let fraction: string | null = null;
  if (decimal) {
    const at = normalized.indexOf(decimal);
    if (at >= 0) {
      if (normalized.indexOf(decimal, at + decimal.length) >= 0) return null;
      integer = normalized.slice(0, at);
      fraction = normalized.slice(at + decimal.length);
    }
  }
  // A group separator never appears in the fractional part.
  if (fraction !== null && groupChar && fraction.includes(groupChar)) return null;

  if (groupChar && integer.includes(groupChar)) {
    if (!validGrouping(integer, groupChar, parts)) return null;
    integer = integer.split(groupChar).join('');
  }

  normalized = integer + (fraction !== null ? '.' + fraction : '') + exponent;
  normalized = normalized.replace(/[^0-9eE.+-]/g, '');
  if (!normalized || normalized === '-' || normalized === '.' || normalized === '-.' || normalized === '+') return null;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Checks locale grouping sizes: the last group has the locale's primary size (3), earlier groups
 * the secondary size (3, or 2 in Indian grouping), and the leading group at most that size.
 */
function validGrouping(integer: string, groupChar: string, parts: Intl.NumberFormatPart[]): boolean {
  const sign = /^[+-]/.test(integer) ? 1 : 0;
  const groups = integer.slice(sign).split(groupChar);
  if (groups.length < 2) return true;
  if (groups.some((g) => !/^\d+$/.test(g))) return false;
  const sizes: number[] = [];
  let run = 0;
  for (const part of parts) {
    if (part.type === 'integer') run += [...part.value].length;
    else if (part.type === 'group') {
      sizes.push(run);
      run = 0;
    }
  }
  sizes.push(run);
  const primary = sizes[sizes.length - 1] ?? 3;
  const secondary = sizes.length >= 2 ? sizes[sizes.length - 2] : primary;
  if (groups[groups.length - 1].length !== primary) return false;
  for (let i = 1; i < groups.length - 1; i += 1) {
    if (groups[i].length !== secondary) return false;
  }
  return groups[0].length >= 1 && groups[0].length <= secondary;
}
