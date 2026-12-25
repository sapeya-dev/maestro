import type { KeyboardEvent, Ref } from 'react';
import { useEffect, useRef } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFormReset } from '../../../hooks/useFormReset';
import { mergeRefs } from '../../../utils/mergeRefs';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { useLocale } from '../../../i18n';
import { isRtl } from '../../../utils/direction';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import './Rating.css';

export interface RatingProps extends Pick<DataApi, 'tone' | 'size' | 'density' | 'motion'> {
  label: string;
  max?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  half?: boolean;
  readOnly?: boolean;
  icon?: IconSource;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Rating (D2). A group of choices, or a read-only value ("3 de 5").
 * Half steps exist only when `half` is set. The filled shape is a solid icon;
 * the empty one is an outline. The fill plays once. Use it for a score people
 * give or read. Do not use it for a progress bar.
 */
export function Rating({
  label,
  max = 5,
  value,
  defaultValue = 0,
  onValueChange,
  half = false,
  readOnly = false,
  icon = 'star',
  tone = 'warning',
  size,
  density,
  motion = 'expressive',
  className,
  ref,
}: RatingProps) {
  const { t } = useLocale();
  const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
  const root = useRef<HTMLDivElement>(null);
  const radios = useRef(new Map<number, HTMLButtonElement>());
  // Set by keyboard selection, so focus follows the checked radio after the render (#192).
  const followFocus = useRef(false);
  // Native form reset returns to defaultValue when uncontrolled (#131).
  useFormReset(root, () => {
    if (value === undefined) setCurrent(defaultValue);
  });
  const text = t('common.of', { value: current, max });
  const step = half ? 0.5 : 1;
  const options: number[] = [];
  for (let v = step; v <= max + 1e-9; v += step) options.push(Number(v.toFixed(1)));
  // One tab stop: the checked radio, or the first one when nothing is selected (#192).
  const tabStop = options.includes(current) ? current : options[0];
  useEffect(() => {
    if (!followFocus.current) return;
    followFocus.current = false;
    const target = radios.current.get(options.includes(current) ? current : options[0]);
    target?.focus();
  });
  if (readOnly) {
    return (
      <div
        ref={mergeRefs(ref, root)}
        className={cx('m-rating', className)}
        role="slider"
        aria-label={label}
        aria-readonly="true"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={text}
        tabIndex={0}
        {...dataApi({ tone, size, density, motion })}
      >
        <Stars max={max} current={current} icon={icon} />
      </div>
    );
  }
  const pick = (next: number) => setCurrent(next);
  const selectWithFocus = (next: number) => {
    followFocus.current = true;
    if (next !== current) setCurrent(next);
    else radios.current.get(options.includes(next) ? next : options[0])?.focus();
  };
  const onKey = (event: KeyboardEvent) => {
    const rtl = isRtl(event.currentTarget);
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') || event.key === 'ArrowUp') {
      event.preventDefault();
      selectWithFocus(Math.min(max, current + step));
    }
    if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft') || event.key === 'ArrowDown') {
      event.preventDefault();
      selectWithFocus(Math.max(0, current - step));
    }
    if (event.key === 'Home') {
      event.preventDefault();
      selectWithFocus(options[0]);
    }
    if (event.key === 'End') {
      event.preventDefault();
      selectWithFocus(options[options.length - 1]);
    }
  };
  const radioProps = (v: number) => ({
    ref: (node: HTMLButtonElement | null) => {
      if (node) radios.current.set(v, node);
      else radios.current.delete(v);
    },
    tabIndex: v === tabStop ? 0 : -1,
  });
  return (
    <div
      ref={mergeRefs(ref, root)}
      className={cx('m-rating', className)}
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKey}
      {...dataApi({ tone, size, density, motion })}
    >
      {Array.from({ length: max }, (_, index) => {
        const whole = index + 1;
        return (
          <span
            key={whole}
            className="m-rating-item"
            data-on={current >= whole || undefined}
            data-half={(half && current === whole - 0.5) || undefined}
          >
            {half && (
              <button
                type="button"
                role="radio"
                {...radioProps(whole - 0.5)}
                className="m-rating-hit m-focus"
                aria-label={t('common.of', { value: whole - 0.5, max })}
                aria-checked={current === whole - 0.5}
                onClick={() => pick(whole - 0.5)}
              />
            )}
            <button
              type="button"
              role="radio"
              {...radioProps(whole)}
              className="m-rating-hit m-focus"
              aria-label={t('common.of', { value: whole, max })}
              aria-checked={current === whole}
              onClick={() => pick(whole)}
            >
              <Icon name={icon} />
            </button>
          </span>
        );
      })}
    </div>
  );
}

function Stars({ max, current, icon }: { max: number; current: number; icon: IconSource }) {
  return (
    <>
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          className="m-rating-item"
          data-on={current >= index + 1 || undefined}
          data-half={current === index + 0.5 || undefined}
          aria-hidden="true"
        >
          <Icon name={icon} />
        </span>
      ))}
    </>
  );
}
