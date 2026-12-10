import type { ComponentProps, ReactNode } from 'react';
import type { Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import '../../../styles/choice.css';
import './Checkbox.css';

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type' | 'size'> {
  /** Texto clicable pegado al control. Sin label, recuerda poner aria-label. */
  label?: ReactNode;
  size?: Size;
  /** Estado "algunos": solo visual, el usuario lo resuelve al pulsar. */
  indeterminate?: boolean;
}

export function Checkbox({ label, size, indeterminate = false, className, ref, ...rest }: CheckboxProps) {
  const input = (
    <input
      {...rest}
      type="checkbox"
      className={cx('checkbox', className)}
      data-size={label ? undefined : size}
      ref={mergeRefs(ref, (el) => {
        if (el) el.indeterminate = indeterminate;
      })}
    />
  );
  if (!label) return input;
  return (
    <label className="choice" data-size={size}>
      {input}
      <span className="choice-label">{label}</span>
    </label>
  );
}
