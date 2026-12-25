import { useRef, type ComponentProps, type ReactNode, type Ref } from 'react';
import { paths } from '../../../icons/registry';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFormReset } from '../../../hooks/useFormReset';
import { usePrevious } from '../../../hooks/usePrevious';
import { num, sec } from '../../../motion/register';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import './Checkbox.css';

export interface CheckboxProps
  extends Omit<ComponentProps<'input'>, 'type' | 'size' | 'ref' | 'checked' | 'defaultChecked'>, DataApi {
  /** Clickable label; the hit area includes it. Without it, pass aria-label. */
  label?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** "Some" state: the dash morphs from / into the check. */
  indeterminate?: boolean;
  /** The mark drawn when checked (E3: check or x). */
  mark?: 'check' | 'x';
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
}

type Visual = 'off' | 'on' | 'mixed';

/**
 * Own checkbox (E5) on top of a real <input type="checkbox"> (forms, a11y).
 * The check draws in with DrawSVG; check ↔ indeterminate morph with MorphSVG (E3, D1).
 */
export function Checkbox({
  label,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  indeterminate = false,
  mark = 'check',
  invalid = false,
  tone,
  size,
  density,
  motion,
  disabled,
  className,
  onChange,
  ref,
  ...rest
}: CheckboxProps) {
  const [checked, setChecked] = useControllableState(checkedProp, defaultChecked, onCheckedChange);
  const root = useRef<HTMLLabelElement>(null);
  // Native form reset restores the input, but not our state or the drawn mark (#153).
  useFormReset(root, () => {
    if (checkedProp === undefined) setChecked(defaultChecked);
  });
  const visual: Visual = indeterminate ? 'mixed' : checked ? 'on' : 'off';
  const prev = usePrevious(visual);
  const shape = (v: Visual) => (v === 'mixed' ? paths.dash : mark === 'x' ? paths.x : paths.check);

  useMotion(
    root,
    ({ reduce, gsap }) => {
      const path = root.current?.querySelector('.m-check-mark');
      const box = root.current?.querySelector('.m-check-box');
      if (!path || !box) return;
      const draw = visual === 'off' ? '0%' : '100%';
      if (prev === undefined || reduce) {
        // First paint and reduced motion: no drawing, the CSS opacity fade is enough.
        gsap.set(path, { morphSVG: shape(visual === 'off' ? 'on' : visual), drawSVG: draw });
        return;
      }
      if (prev === visual) return;
      if (visual === 'off') {
        gsap.to(path, { drawSVG: '0%', duration: sec('--dur-fast'), ease: 'm-in' });
      } else if (prev === 'off') {
        gsap.set(path, { morphSVG: shape(visual) });
        gsap.fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%', duration: sec('--dur-base'), ease: 'm-out' });
        gsap.fromTo(
          box,
          { scale: 1 },
          { scale: num('--pop-scale', box), duration: sec('--dur-fast'), yoyo: true, repeat: 1, ease: 'm-out' },
        );
      } else {
        gsap.to(path, { morphSVG: shape(visual), drawSVG: '100%', duration: sec('--dur-base'), ease: 'm-in-out' });
      }
    },
    [visual, mark],
  );

  return (
    <label
      ref={root}
      className={cx('m-check', className)}
      {...dataApi({ tone, size, density, motion })}
      data-state={visual}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
    >
      <span className="m-check-box">
        <input
          {...rest}
          ref={mergeRefs(ref, (el: HTMLInputElement | null) => {
            if (el) el.indeterminate = indeterminate;
          })}
          type="checkbox"
          className="m-native"
          checked={checked}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={(e) => {
            setChecked(e.target.checked);
            onChange?.(e);
          }}
        />
        <svg className="m-check-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path className="m-check-mark" d={shape(visual === 'off' ? 'on' : visual)} />
        </svg>
      </span>
      {label != null && <span className="m-check-label">{label}</span>}
    </label>
  );
}
