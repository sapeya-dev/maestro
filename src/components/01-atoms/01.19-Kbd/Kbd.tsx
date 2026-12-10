import type { ComponentProps } from 'react';
import type { Size } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Kbd.css';

export interface KbdProps extends ComponentProps<'kbd'> {
  size?: Size;
}

/** Recognition (§15): enseña el atajo junto a la acción, no lo escondas en un manual. */
export function Kbd({ size, className, ...rest }: KbdProps) {
  return <kbd {...rest} className={cx('kbd', className)} data-size={size} />;
}
