import type { ComponentProps, Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './AvatarGroup.css';

export interface AvatarGroupProps extends Omit<ComponentProps<'div'>, 'ref'>, Pick<DataApi, 'size' | 'motion'> {
  /** Accessible name of the group, e.g. "Revisores". */
  label: string;
  ref?: Ref<HTMLDivElement>;
}

/** AvatarGroup · overlapping avatars; hover lifts one with a distance falloff and a spring return. */
export function AvatarGroup({ label, size, motion, className, children, ref, ...rest }: AvatarGroupProps) {
  return (
    <div {...rest} ref={ref} role="group" aria-label={label} className={cx('m-avatar-group', className)} {...dataApi({ size, motion })}>
      {children}
    </div>
  );
}
