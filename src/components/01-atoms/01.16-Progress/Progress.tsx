import { useState, type ComponentProps, type Ref } from 'react';
import { dataApi, type CSSVars, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { useLocale } from '../../../i18n';
import { Icon } from '../01.22-Icon/Icon';
import './Progress.css';

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'ref'>, DataApi {
  /** Visible label and accessible name. */
  label: string;
  /** Without value: indeterminate. */
  value?: number;
  max?: number;
  /** U18: progress never goes backwards unless you reset it (pass a new key). */
  monotonic?: boolean;
  /** percent: "60 %" · steps: "3 de 5". */
  format?: 'percent' | 'steps';
  /** Past ~10 s, give an estimate (U18). */
  estimate?: string;
  hideLabel?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Progress bar (D1). The fill is a scaleX on transform (B8), linear-free easing for steps,
 * a check when complete (M19 peak-end, E10). Indeterminate slides; reduced motion breathes.
 */
export function Progress({
  label,
  value,
  max = 100,
  monotonic = true,
  format = 'percent',
  estimate,
  hideLabel = false,
  tone,
  size,
  density,
  motion,
  className,
  style,
  ref,
  ...rest
}: ProgressProps) {
  const { t } = useLocale();
  const [highest, setHighest] = useState(0);
  const determinate = value !== undefined;
  // Non-finite values or max count as 0; otherwise NaN !== highest re-renders forever (#174).
  const safeMax = Number.isFinite(max) ? max : 0;
  let shown = determinate
    ? Math.min(safeMax, Math.max(0, Number.isFinite(value) ? value : value === Infinity ? safeMax : 0))
    : 0;
  if (!Number.isFinite(shown)) shown = 0;
  if (determinate && monotonic) {
    shown = Math.max(shown, highest);
    if (shown !== highest) setHighest(shown);
  }
  const ratio = safeMax ? shown / safeMax : 0;
  const complete = determinate && safeMax > 0 && shown >= safeMax;
  const text = !determinate
    ? undefined
    : format === 'steps'
      ? t('common.of', { value: shown, max: safeMax })
      : `${Math.round(ratio * 100)} %`;
  const vars: CSSVars = { ...style, '--p': ratio };

  return (
    <div
      {...rest}
      ref={ref}
      className={cx('m-progress', className)}
      {...dataApi({ tone: complete ? 'success' : tone, size, density, motion })}
      data-indeterminate={!determinate || undefined}
      data-complete={complete || undefined}
      style={vars}
    >
      <div className={cx('m-progress-head', hideLabel && 'm-sr-only')}>
        <span className="m-progress-label">{label}</span>
        <span className="m-progress-value" aria-hidden="true">
          {complete && <Icon name="check" size="sm" />}
          {text}
        </span>
      </div>
      <div
        className="m-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={determinate ? shown : undefined}
        aria-valuetext={determinate ? text : undefined}
      >
        <span className="m-progress-fill" />
      </div>
      {estimate && <span className="m-progress-estimate">{estimate}</span>}
    </div>
  );
}
