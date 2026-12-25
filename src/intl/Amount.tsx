import type { ComponentProps, Ref } from 'react';
import { useLocale } from '../i18n';
import { formatCurrency, type NumericValue } from './formatters';
import './Amount.css';

export interface AmountProps extends Omit<ComponentProps<'span'>, 'ref' | 'children'> {
  /**
   * Amount to display. Pass the exact decimal string from the API (e.g. "1210.00") to keep every
   * digit; a number is accepted too.
   */
  value: NumericValue;
  /** ISO 4217 currency code, e.g. "EUR". */
  currency: string;
  /** Locale override; defaults to the active `LocaleProvider` locale. */
  locale?: string;
  /** Extra `Intl.NumberFormatOptions`, e.g. `maximumFractionDigits: 6` for unit prices. */
  options?: Omit<Intl.NumberFormatOptions, 'style' | 'currency'>;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * Amount (#108, C10.5, C7). A money amount in the reader's language, with tabular figures and no
 * line break, so columns of amounts line up. Negative amounts (rectifying invoices) keep their
 * locale sign. Decimal strings are formatted exactly, without passing through a float. Motion: none.
 */
export function Amount({ value, currency, locale: localeProp, options, className, ref, ...rest }: AmountProps) {
  const { locale: contextLocale } = useLocale();
  const locale = localeProp ?? contextLocale;
  return (
    <span {...rest} ref={ref} className={className ? `m-amount ${className}` : 'm-amount'}>
      {formatCurrency(value, currency, locale, options)}
    </span>
  );
}
