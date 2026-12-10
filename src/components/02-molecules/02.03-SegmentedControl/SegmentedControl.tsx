import { useLayoutEffect, useRef, type ComponentProps, type KeyboardEvent, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { gooTrail } from '../../../motion/goo';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import './SegmentedControl.css';

export interface SegmentOption {
  value: string;
  label: string;
  icon?: IconSource;
  /** Icon-only segment: label becomes the accessible name. */
  iconOnly?: boolean;
  disabled?: boolean;
}

interface Base extends Omit<ComponentProps<'div'>, 'ref' | 'defaultValue' | 'onChange'>, DataApi {
  /** Accessible name of the group. */
  label: string;
  options: SegmentOption[];
  disabled?: boolean;
  /** Stretch to the container, segments share the width. */
  block?: boolean;
  ref?: Ref<HTMLDivElement>;
}
export interface SegmentedSingleProps extends Base {
  type?: 'single';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
export interface SegmentedMultipleProps extends Base {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type SegmentedControlProps = SegmentedSingleProps | SegmentedMultipleProps;

/**
 * SegmentedControl (D2). The mode is explicit (`type`):
 * - single: a radiogroup. One tab stop, ← → Home End select (mirrored in RTL). A thumb slides
 *   under the choice with a CSS transition, so it retargets mid-move (M17); goo stretch (motion/goo). Selected = thumb +
 *   weight, never colour alone (E10).
 * - multiple: toggle buttons (aria-pressed), each in the tab order; a check grows in on select.
 */
export function SegmentedControl(props: SegmentedControlProps) {
  return props.type === 'multiple' ? <Multiple {...props} /> : <Single {...props} />;
}

function Single({ label, options, value, defaultValue, onValueChange, disabled, block, tone, size, density, motion, className, ref, type = 'single', ...rest }: SegmentedSingleProps) {
  const [current, setCurrent] = useControllableState(value, defaultValue ?? options[0]?.value ?? '', onValueChange);
  const root = useRef<HTMLDivElement>(null);
  const last = useRef<{ x: number; w: number } | null>(null);

  // The thumb's geometry is layout, written to the DOM directly (no re-render).
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    // Goo: on a change, a ghost of the thumb stays behind and shrinks; in the goo layer the thumb
    // stretches out of it and snaps free (motion/goo). Shapes only: the labels sit above the layer.
    const thumb = el.querySelector<HTMLElement>('.m-seg-thumb');
    const layer = thumb?.parentElement;
    const on = el.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]');
    const prev = last.current;
    if (thumb && layer && on && prev && (prev.x !== on.offsetLeft || prev.w !== on.offsetWidth)) {
      gooTrail(layer, { blob: thumb, from: { x: prev.x, y: thumb.offsetTop, w: prev.w, h: thumb.offsetHeight } });
    }
    const place = () => {
      const on = el.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]');
      el.toggleAttribute('data-empty', !on);
      if (!on) return;
      el.style.setProperty('--thumb-x', `${on.offsetLeft}px`);
      el.style.setProperty('--thumb-w', `${on.offsetWidth}px`);
      last.current = { x: on.offsetLeft, w: on.offsetWidth };
    };
    place();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [current, options]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = root.current;
    if (!el) return;
    const radios = [...el.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')];
    const at = radios.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const rtl = getComputedStyle(el).direction === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowDown: 1, ArrowLeft: rtl ? 1 : -1, ArrowUp: -1 }[e.key];
    let next = -1;
    if (step) next = (at + step + radios.length) % radios.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = radios.length - 1;
    if (next < 0) return;
    e.preventDefault();
    radios[next].focus();
    setCurrent(radios[next].dataset.value!);
  };

  const focusable = options.some((o) => o.value === current && !o.disabled && !disabled) ? current : options.find((o) => !o.disabled)?.value;

  return (
    <div
      {...rest}
      ref={mergeRefs(ref, root)}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cx('m-seg', className)}
      {...dataApi({ tone, size, density, motion })}
      data-type={type}
      data-block={block || undefined}
      onKeyDown={onKey}
    >
      <span className="m-goo-layer m-seg-goo" aria-hidden="true">
        <span className="m-seg-thumb" />
      </span>
      {options.map((o) => {
        const checked = o.value === current;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={o.iconOnly ? o.label : undefined}
            tabIndex={o.value === focusable ? 0 : -1}
            disabled={disabled || o.disabled}
            data-value={o.value}
            data-icon-only={o.iconOnly || undefined}
            className="m-seg-item m-focus"
            onClick={() => setCurrent(o.value)}
          >
            {o.icon && <Icon name={o.icon} size="sm" className="m-seg-icon" />}
            {!o.iconOnly && <span className="m-seg-text" data-text={o.label}>{o.label}</span>}
          </button>
        );
      })}
    </div>
  );
}

function Multiple({ label, options, value, defaultValue, onValueChange, disabled, block, tone, size, density, motion, className, ref, type, ...rest }: SegmentedMultipleProps) {
  const [current, setCurrent] = useControllableState(value, defaultValue ?? [], onValueChange);
  return (
    <div
      {...rest}
      ref={ref}
      role="group"
      aria-label={label}
      className={cx('m-seg', className)}
      {...dataApi({ tone, size, density, motion })}
      data-type={type}
      data-block={block || undefined}
    >
      {options.map((o) => {
        const pressed = current.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={pressed}
            aria-label={o.iconOnly ? o.label : undefined}
            disabled={disabled || o.disabled}
            data-icon-only={o.iconOnly || undefined}
            className="m-seg-item m-focus"
            onClick={() => setCurrent(pressed ? current.filter((v) => v !== o.value) : [...current, o.value])}
          >
            {!o.iconOnly && (
              <span className="m-seg-check" aria-hidden="true">
                <Icon name="check" size="sm" />
              </span>
            )}
            {o.icon && <Icon name={o.icon} size="sm" className="m-seg-icon" />}
            {!o.iconOnly && <span className="m-seg-text" data-text={o.label}>{o.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
