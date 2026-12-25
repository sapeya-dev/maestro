import { useEffect, useMemo, useState } from 'react';
import { useLocale } from '../i18n';
import {
  compareText,
  createCollator,
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatList,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  parseLocaleNumber,
  type CompactNumberParts,
  type NumericValue,
  type RelativeTimeOptions,
} from './formatters';

/** Locale-bound Intl formatting helpers returned by `useIntl`. */
export interface IntlHelpers {
  readonly locale: string;
  readonly number: (value: NumericValue, options?: Intl.NumberFormatOptions) => string;
  readonly currency: (
    value: NumericValue,
    currency: string,
    options?: Omit<Intl.NumberFormatOptions, 'style' | 'currency'>,
  ) => string;
  readonly percent: (value: NumericValue, options?: Omit<Intl.NumberFormatOptions, 'style'>) => string;
  readonly compactNumber: (value: number, options?: Omit<Intl.NumberFormatOptions, 'notation'>) => CompactNumberParts;
  readonly date: (value: Date | number | string, options?: Intl.DateTimeFormatOptions) => string;
  readonly list: (items: readonly string[], options?: Intl.ListFormatOptions) => string;
  readonly relativeTime: (target: Date | number | string, options?: RelativeTimeOptions) => string;
  readonly collator: (options?: Intl.CollatorOptions) => Intl.Collator;
  readonly compare: (a: string, b: string, options?: Intl.CollatorOptions) => number;
  readonly parseNumber: (raw: string) => number | null;
}

/** Returns memoized Intl helpers bound to the active `LocaleProvider` locale (or an override). */
export function useIntl(localeOverride?: string): IntlHelpers {
  const { locale: contextLocale } = useLocale();
  const locale = localeOverride ?? contextLocale;

  return useMemo<IntlHelpers>(
    () => ({
      locale,
      number: (value, options) => formatNumber(value, locale, options),
      currency: (value, code, options) => formatCurrency(value, code, locale, options),
      percent: (value, options) => formatPercent(value, locale, options),
      compactNumber: (value, options) => formatCompactNumber(value, locale, options),
      date: (value, options) => formatDate(value, locale, options),
      list: (items, options) => formatList(items, locale, options),
      relativeTime: (target, options) => formatRelativeTime(target, locale, options),
      collator: (options) => createCollator(locale, options),
      compare: (a, b, options) => compareText(a, b, locale, options),
      parseNumber: (raw) => parseLocaleNumber(raw, locale),
    }),
    [locale],
  );
}

/** Options for the live-updating `useRelativeTime` hook. */
export interface UseRelativeTimeOptions extends Omit<RelativeTimeOptions, 'now'> {
  /** Override locale instead of reading from `LocaleProvider`. */
  readonly locale?: string;
  /** Initial reference time in ms for SSR determinism; defaults to `Date.now()`. */
  readonly initialNow?: number;
  /** Disable automatic periodic updates when false. Defaults to true. */
  readonly live?: boolean;
  /** Refresh interval in ms. Defaults to 30_000 (30 s). */
  readonly intervalMs?: number;
}

/**
 * Formats a relative timestamp and optionally refreshes it on a timer while mounted.
 * Pass `initialNow` for deterministic SSR output without hydration mismatches.
 */
export function useRelativeTime(target: Date | number | string, options: UseRelativeTimeOptions = {}): string {
  const { locale: override, initialNow, live = true, intervalMs = 30_000, ...rtfOptions } = options;
  const { locale: contextLocale } = useLocale();
  const locale = override ?? contextLocale;
  const [now, setNow] = useState<number>(() => initialNow ?? Date.now());

  useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [live, intervalMs]);

  return formatRelativeTime(target, locale, { ...rtfOptions, now });
}
