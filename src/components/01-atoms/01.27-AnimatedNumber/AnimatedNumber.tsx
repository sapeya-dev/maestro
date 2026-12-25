import { useMemo, type ComponentProps, type CSSProperties, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { useLocale } from '../../../i18n';
import './AnimatedNumber.css';

export interface AnimatedNumberProps extends Omit<ComponentProps<'span'>, 'ref' | 'children'>, Omit<DataApi, 'tone'> {
  value: number;
  /** Intl options (currency, percent, grouping…). */
  format?: Intl.NumberFormatOptions;
  /** Formatting locale. Defaults to the `LocaleProvider` locale. */
  locale?: string;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * AnimatedNumber · each digit rolls on a drum to its new value with a light spring,
 * new digits pop in. Screen readers get the formatted value once (the drums are hidden).
 * Keys run from the right so units stay units when the length changes.
 */
export function AnimatedNumber({
  value,
  format,
  locale: localeProp,
  size,
  density,
  motion,
  className,
  ref,
  ...rest
}: AnimatedNumberProps) {
  const { locale: contextLocale } = useLocale();
  // Without a locale prop, follow the LocaleProvider instead of the runtime default (#182).
  const locale = localeProp ?? contextLocale;
  // Non-finite values render nothing, like Amount and formatNumber, instead of "NaN" or "∞" (#190).
  const text = useMemo(
    () => (Number.isFinite(value) ? new Intl.NumberFormat(locale, format).format(value) : ''),
    [value, format, locale],
  );
  const chars = [...text];
  return (
    <span {...rest} ref={ref} className={cx('m-num', className)} {...dataApi({ size, density, motion })}>
      <span className="m-sr-only">{text}</span>
      <span className="m-num-track" aria-hidden="true">
        {chars.map((ch, i) => {
          const key = chars.length - i;
          if (!/\d/.test(ch))
            return (
              <span key={'s' + key} className="m-num-sym">
                {ch}
              </span>
            );
          return (
            <span
              key={'d' + key}
              className="m-num-digit"
              style={{ '--d': Number(ch) } as CSSProperties}
              data-digit={ch}
            >
              <span className="m-num-reel">
                {DIGITS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
