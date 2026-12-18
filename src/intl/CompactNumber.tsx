import type { ComponentProps, Ref } from 'react';
import { useLocale } from '../i18n';
import { formatCompactNumber } from './formatters';

export interface CompactNumberProps extends Omit<ComponentProps<'abbr'>, 'ref' | 'children'> {
  /** Numeric value to abbreviate (e.g. 12450 -> "12.5K"). */
  value: number;
  /** Optional locale override; defaults to the active `LocaleProvider` locale. */
  locale?: string;
  /** Additional `Intl.NumberFormatOptions` (e.g. currency or fraction digits). */
  options?: Omit<Intl.NumberFormatOptions, 'notation'>;
  ref?: Ref<HTMLElement>;
}

/**
 * Renders an abbreviated large number with the exact figure exposed via `title`
 * and `aria-label` so both pointer and assistive-tech users can inspect the full value.
 */
export function CompactNumber({ value, locale: localeProp, options, ref, ...rest }: CompactNumberProps) {
  const { locale: contextLocale } = useLocale();
  const locale = localeProp ?? contextLocale;
  const { compact, exact } = formatCompactNumber(value, locale, options);

  return (
    <abbr {...rest} ref={ref} title={exact} aria-label={exact}>
      {compact}
    </abbr>
  );
}
