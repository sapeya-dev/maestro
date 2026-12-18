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

/** Formats a number using `Intl.NumberFormat`. */
export function formatNumber(
  value: number,
  locale = 'en',
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/** Formats a currency amount using `Intl.NumberFormat`. */
export function formatCurrency(
  value: number,
  currency: string,
  locale = 'en',
  options?: Omit<Intl.NumberFormatOptions, 'style' | 'currency'>,
): string {
  return new Intl.NumberFormat(locale, {
    ...options,
    style: 'currency',
    currency,
  }).format(value);
}

/** Formats a ratio (0..1) as a percentage using `Intl.NumberFormat`. */
export function formatPercent(
  value: number,
  locale = 'en',
  options?: Omit<Intl.NumberFormatOptions, 'style'>,
): string {
  return new Intl.NumberFormat(locale, {
    ...options,
    style: 'percent',
  }).format(value);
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
  const compact = new Intl.NumberFormat(locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
    ...options,
  }).format(value);
  const exact = new Intl.NumberFormat(locale, options).format(value);
  return { compact, exact };
}

/** Formats a date or timestamp using `Intl.DateTimeFormat`. Pass `timeZone` for SSR determinism. */
export function formatDate(
  value: Date | number | string,
  locale = 'en',
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/** Formats a list of strings using `Intl.ListFormat`. */
export function formatList(
  items: readonly string[],
  locale = 'en',
  options?: Intl.ListFormatOptions,
): string {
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
export function compareText(
  a: string,
  b: string,
  locale = 'en',
  options?: Intl.CollatorOptions,
): number {
  return createCollator(locale, options).compare(a, b);
}

/** Parses a locale-formatted number string back into a finite number, or `null` if invalid. */
export function parseLocaleNumber(raw: string, locale = 'en'): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const parts = new Intl.NumberFormat(locale).formatToParts(12345.6);
  const group = parts.find((p) => p.type === 'group')?.value ?? '';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';

  let normalized = trimmed
    .replace(/[\u00A0\u202F\s]/g, '')
    .replace(/[\u2212]/g, '-');
  if (group) {
    const cleanGroup = group.replace(/[\u00A0\u202F\s]/g, '');
    if (cleanGroup) normalized = normalized.split(cleanGroup).join('');
  }
  if (decimal && decimal !== '.') {
    normalized = normalized.split(decimal).join('.');
  }
  normalized = normalized.replace(/[^0-9eE.+-]/g, '');
  if (!normalized || normalized === '-' || normalized === '.' || normalized === '-.') return null;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}
