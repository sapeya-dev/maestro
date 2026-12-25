import { useId, useRef, type ComponentProps, type ReactNode, type Ref } from 'react';
import { paths } from '../../../icons/registry';
import { useControllableState } from '../../../hooks/useControllableState';
import { usePrevious } from '../../../hooks/usePrevious';
import { useFormReset } from '../../../hooks/useFormReset';
import { sec } from '../../../motion/register';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import './Switch.css';

export interface SwitchProps extends Omit<ComponentProps<'button'>, 'ref' | 'onChange' | 'value'>, DataApi {
  /** Says what it controls, not its current state (D1). */
  label?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Form field name: a hidden input carries "on" when checked. */
  name?: string;
  /** Show the check / x inside the thumb (E10). Default on. */
  icons?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Switch (D1): takes effect immediately. role="switch" + aria-checked. The thumb slides with a
 * spring and squashes on press (M1); its glyph morphs x ↔ check with MorphSVG (E3, E10).
 */
export function Switch({
  label,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  name,
  icons = true,
  tone,
  size,
  density,
  motion,
  id: idProp,
  disabled,
  className,
  onClick,
  ref,
  ...rest
}: SwitchProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [checked, setChecked] = useControllableState(checkedProp, defaultChecked, onCheckedChange);
  const root = useRef<HTMLButtonElement>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  // Native form reset returns to defaultChecked when uncontrolled (#131).
  useFormReset(wrap, () => {
    if (checkedProp === undefined) setChecked(defaultChecked);
  });
  const prev = usePrevious(checked);

  useMotion(
    root,
    ({ reduce, gsap }) => {
      const d = checked ? paths.check : paths.x;
      const glyph = root.current?.querySelector('.m-switch-glyph');
      if (!glyph) return;
      if (prev === undefined || reduce || prev === checked) {
        gsap.set(glyph, { morphSVG: d });
        return;
      }
      gsap.to(glyph, { morphSVG: d, duration: sec('--dur-base'), ease: 'm-in-out' });
    },
    [checked],
  );

  return (
    <span
      ref={wrap}
      className={cx('m-switch-wrap', className)}
      {...dataApi({ tone, size, density, motion })}
      data-disabled={disabled || undefined}
    >
      <button
        {...rest}
        ref={mergeRefs(ref, root)}
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className="m-switch m-focus"
        data-state={checked ? 'on' : 'off'}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) setChecked(!checked);
        }}
      >
        <span className="m-switch-thumb" aria-hidden="true">
          {icons && (
            <svg viewBox="0 0 24 24" fill="none" focusable="false">
              <path className="m-switch-glyph" d={checked ? paths.check : paths.x} />
            </svg>
          )}
        </span>
      </button>
      {label != null && (
        <label htmlFor={id} className="m-switch-label">
          {label}
        </label>
      )}
      {name && <input type="hidden" name={name} value={checked ? 'on' : ''} disabled={disabled} />}
    </span>
  );
}
