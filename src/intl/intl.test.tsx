import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '../i18n';
import {
  CompactNumber,
  compareText,
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatList,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  parseLocaleNumber,
  useIntl,
  useRelativeTime,
} from './index';

afterEach(() => vi.useRealTimers());

function IntlReadout() {
  const intl = useIntl();
  return (
    <div>
      <span data-testid="num">{intl.number(1234.5)}</span>
      <span data-testid="cur">{intl.currency(99.5, 'EUR')}</span>
      <span data-testid="pct">{intl.percent(0.42)}</span>
      <span data-testid="list">{intl.list(['A', 'B', 'C'])}</span>
    </div>
  );
}

function LiveClock({ target, initialNow }: { target: number; initialNow: number }) {
  const text = useRelativeTime(target, { initialNow, intervalMs: 1000 });
  return <span data-testid="rel">{text}</span>;
}

describe('intl helpers', () => {
  it('formats numbers, currencies, percents, dates, and lists deterministically', () => {
    expect(formatNumber(1234.5, 'en-US')).toBe('1,234.5');
    expect(formatCurrency(12.5, 'USD', 'en-US')).toContain('12.50');
    expect(formatPercent(0.25, 'en-US')).toBe('25%');
    expect(formatDate('2026-03-15T00:00:00Z', 'en-US', { dateStyle: 'medium', timeZone: 'UTC' })).toContain('2026');
    expect(formatList(['Red', 'Green', 'Blue'], 'en-US')).toBe('Red, Green, and Blue');
  });

  it('abbreviates large numbers while exposing the exact figure', () => {
    const parts = formatCompactNumber(12450, 'en-US');
    expect(parts.compact).toMatch(/12.5K|12K/);
    expect(parts.exact).toBe('12,450');

    render(<CompactNumber value={12450} locale="en-US" />);
    const abbr = screen.getByLabelText('12,450');
    expect(abbr).toHaveAttribute('title', '12,450');
  });

  it('sorts strings with Intl.Collator (accent and numeric aware)', () => {
    const items = ['Item 10', 'item 2', 'Álvaro', 'ana'];
    const sorted = [...items].sort((a, b) => compareText(a, b, 'es-ES'));
    expect(sorted).toEqual(['Álvaro', 'ana', 'item 2', 'Item 10']);
  });

  it('parses locale-formatted numbers for en-US and es-ES', () => {
    expect(parseLocaleNumber('1,234.56', 'en-US')).toBe(1234.56);
    expect(parseLocaleNumber('1.234,56', 'es-ES')).toBe(1234.56);
    expect(parseLocaleNumber('−42.5', 'en-US')).toBe(-42.5);
    expect(parseLocaleNumber('', 'en-US')).toBeNull();
    expect(parseLocaleNumber('abc', 'en-US')).toBeNull();
  });

  it('rejects misplaced group separators instead of returning a different number (#177)', () => {
    expect(parseLocaleNumber('1.2.3', 'es')).toBeNull();
    expect(parseLocaleNumber('1,2,3', 'en')).toBeNull();
    expect(parseLocaleNumber('1.23.456', 'es')).toBeNull();
    expect(parseLocaleNumber('1,2345', 'en')).toBeNull();
    expect(parseLocaleNumber('1.234,5.6', 'es')).toBeNull();
  });

  it('keeps correctly grouped and ungrouped values, including Indian grouping (#177)', () => {
    expect(parseLocaleNumber('1.234.567', 'es')).toBe(1234567);
    expect(parseLocaleNumber('1,234,567.5', 'en')).toBe(1234567.5);
    expect(parseLocaleNumber('1,23,45,678.5', 'en-IN')).toBe(12345678.5);
    expect(parseLocaleNumber('12,34,567', 'en-IN')).toBe(1234567);
    expect(parseLocaleNumber('1234,5', 'es')).toBe(1234.5);
    expect(parseLocaleNumber('1 234 567,5', 'fr')).toBe(1234567.5);
    expect(parseLocaleNumber('-1.234', 'es')).toBe(-1234);
  });

  it('reads locale from LocaleProvider via useIntl and updates relative time live', () => {
    render(
      <LocaleProvider locale="en-US">
        <IntlReadout />
      </LocaleProvider>,
    );
    expect(screen.getByTestId('num')).toHaveTextContent('1,234.5');
    expect(screen.getByTestId('pct')).toHaveTextContent('42%');
    expect(screen.getByTestId('list')).toHaveTextContent('A, B, and C');

    vi.useFakeTimers();
    const base = Date.UTC(2026, 11, 18, 12, 0, 0);
    vi.setSystemTime(base);
    expect(formatRelativeTime(base - 60_000, 'en-US', { now: base })).toContain('1 minute ago');

    render(<LiveClock target={base - 60_000} initialNow={base} />);
    expect(screen.getByTestId('rel')).toHaveTextContent('1 minute ago');

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.getByTestId('rel')).toHaveTextContent('2 minutes ago');
  });

  it('renders deterministically in SSR', () => {
    const html = renderToString(
      <LocaleProvider locale="en-US">
        <CompactNumber value={98765} />
      </LocaleProvider>,
    );
    expect(html).toContain('title="98,765"');
  });
});

describe('CompactNumber non-finite values (#190)', () => {
  it.each([NaN, Infinity, -Infinity])('renders nothing for %s instead of NaN or infinity', (value) => {
    expect(formatCompactNumber(value, 'en')).toEqual({ compact: '', exact: '' });
    const { container } = render(<CompactNumber value={value} locale="en" />);
    const abbr = container.querySelector('abbr')!;
    expect(abbr.textContent).toBe('');
    expect(abbr.getAttribute('title')).toBe('');
    expect(abbr.getAttribute('aria-label')).toBe('');
  });

  it('still abbreviates finite values', () => {
    expect(formatCompactNumber(12450, 'en-US')).toEqual({ compact: '12.5K', exact: '12,450' });
  });
});

describe('formatRelativeTime impossible calendar days (#191)', () => {
  const now = new Date(2026, 11, 25, 12).getTime();

  it.each(['2026-02-30', '2026-02-30T10:00', '2025-02-29', '2026-04-31'])(
    'rejects %s instead of rolling over',
    (day) => {
      expect(() => formatRelativeTime(day, 'en', { now })).toThrow(RangeError);
    },
  );

  it('rejects an impossible day passed as now', () => {
    expect(() => formatRelativeTime(now, 'en', { now: '2026-02-30' as never })).toThrow(RangeError);
  });

  it('keeps formatting valid days, including leap days', () => {
    expect(formatRelativeTime('2024-02-29', 'en', { now })).toBe('3 years ago');
    expect(formatRelativeTime('2026-12-24', 'en', { now })).toBe('yesterday');
  });
});
