import { useRef, type ComponentProps, type Ref } from 'react';
import { paths } from '../../../icons/registry';
import { usePrevious } from '../../../hooks/usePrevious';
import { sec } from '../../../motion/register';
import { useMotion } from '../../../motion/useMotion';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi, type Status } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import './Spinner.css';

export interface SpinnerProps extends Omit<ComponentProps<'span'>, 'ref'>, DataApi {
  /** Accessible name while spinning. */
  label?: string;
  /** idle spins; success / error stop and morph the arc into a check or an x (U11). */
  status?: Status;
  successLabel?: string;
  errorLabel?: string;
  /** Skip the --delay-spinner wait (V13): use when a parent already gated it. */
  immediate?: boolean;
  /** Decorative inside another control that already announces (Button). */
  decorative?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

const target = (status: Status) => (status === 'success' ? paths.check : status === 'error' ? paths.x : paths.arc);

export function Spinner({
  label: labelProp,
  status = 'idle',
  successLabel: successLabelProp,
  errorLabel: errorLabelProp,
  immediate = false,
  decorative = false,
  tone,
  size,
  density,
  motion,
  className,
  ref,
  ...rest
}: SpinnerProps) {
  const { t } = useLocale();
  const label = labelProp ?? t('common.loading');
  const successLabel = successLabelProp ?? t('common.done');
  const errorLabel = errorLabelProp ?? t('common.error');
  const root = useRef<HTMLSpanElement>(null);
  const prev = usePrevious(status);

  useMotion(
    root,
    ({ reduce, gsap }) => {
      if (prev === undefined || prev === status || !root.current) return;
      const svg = root.current.querySelector('svg');
      const path = root.current.querySelector('.m-spinner-arc');
      if (!svg || !path) return;
      if (reduce) {
        gsap.set(path, { morphSVG: target(status) });
        gsap.set(svg, { clearProps: 'transform' });
        return;
      }
      if (status !== 'idle') {
        // CSS paused its `rotate` where it was; GSAP unwinds that exact angle (no jump, M17).
        const angle = parseFloat(getComputedStyle(svg).rotate) || 0;
        gsap.fromTo(svg, { rotation: 0 }, { rotation: -angle, duration: sec('--dur-base'), ease: 'm-out' });
      } else {
        gsap.set(svg, { clearProps: 'transform' });
        svg.getAnimations?.().forEach((a) => {
          a.currentTime = 0;
        });
      }
      gsap.to(path, { morphSVG: target(status), duration: sec('--dur-base'), ease: 'm-in-out' });
      if (status === 'success') {
        gsap.fromTo(
          svg,
          { scale: 1 },
          { scale: 1.15, duration: sec('--dur-fast'), yoyo: true, repeat: 1, ease: 'm-out' },
        );
      }
    },
    [status],
  );

  const name = status === 'success' ? successLabel : status === 'error' ? errorLabel : label;

  return (
    <span
      {...rest}
      ref={mergeRefs(ref, root)}
      className={cx('m-spinner', className)}
      {...dataApi({ tone, size, density, motion })}
      data-status={status}
      data-immediate={immediate || undefined}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative || undefined}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <circle className="m-spinner-track" cx="12" cy="12" r="9" />
        <path className="m-spinner-arc" d={target(status)} />
      </svg>
      {!decorative && <span className="m-sr-only">{name}</span>}
    </span>
  );
}
