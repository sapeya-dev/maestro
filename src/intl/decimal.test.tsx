import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../test/axe';
import { LocaleProvider } from '../i18n';
import { Amount } from './Amount';
import { formatCurrency, formatDate, formatNumber, formatPercent } from './formatters';

describe('exact decimal strings and calendar dates (#108)', () => {
  it('formats decimal strings exactly, without going through a float', () => {
    const exact = formatCurrency('12345678901234567.89', 'EUR', 'es-ES');
    expect(exact).toContain('567,89');
    expect(formatCurrency(Number('12345678901234567.89'), 'EUR', 'es-ES')).not.toBe(exact);
    expect(formatCurrency('1210.00', 'EUR', 'es-ES')).toBe(formatCurrency(1210, 'EUR', 'es-ES'));
    expect(formatNumber('12345678901234567890', 'en-US')).toBe('12,345,678,901,234,567,890');
    expect(formatNumber('0.10', 'en-US', { minimumFractionDigits: 2 })).toBe('0.10');
    expect(formatPercent('0.255', 'en-US', { maximumFractionDigits: 1 })).toBe('25.5%');
  });

  it('keeps negative signs and returns invalid input as typed', () => {
    expect(formatCurrency('-121.00', 'EUR', 'es-ES')).toMatch(/-|−/);
    expect(formatNumber('abc', 'en-US')).toBe('abc');
    expect(formatCurrency('', 'EUR', 'en-US')).toBe('');
    expect(formatNumber(Number.NaN, 'en-US')).toBe('');
    expect(formatNumber(Number.POSITIVE_INFINITY, 'en-US')).toBe('');
  });

  it('formats date-only strings as calendar days regardless of the local time zone', () => {
    const opts = { dateStyle: 'medium' } as const;
    const expected = new Intl.DateTimeFormat('es-ES', { ...opts, timeZone: 'UTC' }).format(
      new Date('2026-11-29T00:00:00Z'),
    );
    expect(formatDate('2026-11-29', 'es-ES', opts)).toBe(expected);
    expect(formatDate('2026-11-29', 'es-ES', opts)).toContain('29');
    // Timestamps keep the previous behaviour.
    expect(formatDate('2026-11-29T00:00:00Z', 'es-ES', { ...opts, timeZone: 'UTC' })).toContain('29');
  });

  it('rejects ISO dates whose day does not exist in the month instead of rolling over (#178)', () => {
    expect(() => formatDate('2026-02-30')).toThrow(RangeError);
    expect(() => formatDate('2026-04-31')).toThrow(RangeError);
    expect(() => formatDate('2025-02-29')).toThrow(RangeError);
    expect(() => formatDate('2026-02-30T10:00:00Z', 'en', { timeZone: 'UTC' })).toThrow(RangeError);
    expect(formatDate('2024-02-29', 'en-US', { timeZone: 'UTC' })).toContain('29');
    expect(formatDate('2026-11-29', 'en-US', { timeZone: 'UTC' })).toContain('29');
  });

  it('Amount renders tabular money, forwards ref, passes axe and renders on the server', async () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <LocaleProvider locale="es-ES">
        <Amount ref={ref} value="1210.00" currency="EUR" data-testid="total" />
      </LocaleProvider>,
    );
    const el = screen.getByTestId('total');
    expect(el).toHaveClass('m-amount');
    expect(el.textContent).toContain('1210,00');
    expect(ref.current).toBe(el);
    expect(await axe(container)).toHaveNoViolations();
    const html = renderToString(
      <LocaleProvider locale="es-ES">
        <Amount value="-121.00" currency="EUR" />
      </LocaleProvider>,
    );
    expect(html).toContain('m-amount');
    expect(html).toContain('121,00');
  });
});
