import { Children, type ComponentProps, type CSSProperties, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './CardStack.css';

export interface CardStackProps extends Omit<ComponentProps<'div'>, 'ref'>, Pick<DataApi, 'motion'> {
  /** Accessible name of the group of cards. */
  label: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * CardStack · cards pile up with a small offset; hover or focus fans them out with a spring.
 * The first child is the top card. Space for the fan is always reserved, so nothing shifts (D2).
 * Keyboard users fan it by focusing any card inside.
 */
export function CardStack({ label, motion, className, children, style, ref, ...rest }: CardStackProps) {
  const items = Children.toArray(children);
  return (
    <div
      {...rest}
      ref={ref}
      role="group"
      aria-label={label}
      className={cx('m-cardstack', className)}
      {...dataApi({ motion })}
      style={{ '--n': items.length, ...style } as CSSProperties}
    >
      {items.map((c, i) => (
        <div key={i} className="m-cardstack-item" style={{ '--i': i } as CSSProperties}>
          {c}
        </div>
      ))}
    </div>
  );
}
