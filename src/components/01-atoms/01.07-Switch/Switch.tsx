import { useId, useRef, type ComponentProps, type ReactNode, type Ref } from 'react';
import { paths } from '../../../icons/registry';
import { useControllableState } from '../../../hooks/useControllableState';
import { usePrevious } from '../../../hooks/usePrevious';
import { sec } from '../../../motion/register';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { gooTrail } from '../../../motion/goo';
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
  const prev = usePrevious(checked);

  useMotion(
    root,
    ({ reduce, gsap }) => {
      const d = checked ? paths.check : paths.x;
      const glyph = root.current?.querySelector('.m-switch-glyph');
      // Goo: a white blob tracks the thumb in a layer under it; on toggle a ghost stays at the old
      // end and the thumb pulls a liquid neck out of it (motion/goo). The glyph stays crisp above.
      const blob = root.current?.querySelector<HTMLElement>('.m-switch-blob');
      if (blob && prev !== undefined && prev !== checked && !reduce) {
        gooTrail(blob.parentElement!, { blob, from: { x: blob.offsetLeft + (prev ? travel(root.current!) : 0), y: blob.offsetTop, w: blob.offsetWidth, h: blob.offsetHeight } });
      }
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
    <span className={cx('m-switch-wrap', className)} {...dataApi({ tone, size, density, motion })} data-disabled={disabled || undefined}>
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
        <span className="m-goo-layer m-switch-goo" aria-hidden="true">
          <span className="m-switch-blob" />
        </span>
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
      {name && <input type="hidden" name={name} value={checked ? 'on' : ''} />}
    </span>
  );
}

/** Thumb travel in px, signed for the direction (RTL moves left). */
function travel(el: HTMLElement) {
  const t = el.querySelector<HTMLElement>('.m-switch-thumb');
  if (!t) return 0;
  const w = el.clientWidth - t.offsetWidth - 2 * (parseFloat(getComputedStyle(el).paddingInlineStart) || 0);
  return getComputedStyle(el).direction === 'rtl' ? -w : w;
}
