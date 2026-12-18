import type { ComponentProps, ReactNode, Ref } from 'react';
import { cx } from '../../../utils/cx';
import './Divider.css';

export interface DividerProps extends Omit<ComponentProps<'div'>, 'ref'> {
  orientation?: 'horizontal' | 'vertical';
  /** Optional centred label ("o", "Hoy"). */
  label?: ReactNode;
  /** Purely visual (inside a list that already groups): hidden from assistive tech. */
  decorative?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/** Divider (D1): --border-subtle. Prefer spacing when grouping is already clear (V17). */
export function Divider({
  orientation = 'horizontal',
  label,
  decorative = false,
  className,
  ref,
  ...rest
}: DividerProps) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('m-divider', className)}
      data-orientation={orientation}
      data-labelled={label != null || undefined}
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative ? undefined : orientation}
    >
      {label != null && <span className="m-divider-label">{label}</span>}
    </div>
  );
}
