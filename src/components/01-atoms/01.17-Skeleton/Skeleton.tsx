import type { ComponentProps, Ref } from 'react';
import { cx } from '../../../utils/cx';
import './Skeleton.css';

export interface SkeletonProps extends Omit<ComponentProps<'span'>, 'ref'> {
  shape?: 'text' | 'rect' | 'circle';
  /** shape="text": number of lines; the last one is shorter (U8: matches the layout). */
  lines?: number;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * Skeleton (U8, V13): appears only after --delay-spinner, so fast data never flashes it.
 * Decorative: put aria-busy on the container that is loading.
 */
export function Skeleton({ shape = 'text', lines = 1, className, ref, ...rest }: SkeletonProps) {
  if (shape === 'text' && lines > 1) {
    return (
      <span {...rest} ref={ref} className={cx('m-skeleton-stack', className)} aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className="m-skeleton" data-shape="text" data-last={i === lines - 1 || undefined} />
        ))}
      </span>
    );
  }
  return <span {...rest} ref={ref} className={cx('m-skeleton', className)} data-shape={shape} aria-hidden="true" />;
}
