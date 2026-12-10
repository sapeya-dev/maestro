import type { ComponentProps } from 'react';
import { cx } from '../../../utils/cx';
import './Skeleton.css';

export interface SkeletonProps extends Omit<ComponentProps<'span'>, 'children'> {
  shape?: 'text' | 'block' | 'circle';
  /** Solo shape="text": líneas; la última es más corta. */
  lines?: number;
}

/**
 * Marcador de contenido que carga. Como el spinner (§13), no aparece hasta pasar
 * --delay-spinner: si el dato llega antes, jamás se ve. Pon aria-busy en el contenedor.
 */
export function Skeleton({ shape = 'text', lines = 1, className, ...rest }: SkeletonProps) {
  if (shape === 'text' && lines > 1) {
    return (
      <span {...rest} className={cx('skeleton-stack', className)} aria-hidden="true">
        {Array.from({ length: lines }, (_, index) => (
          <span key={index} className="skeleton skeleton-text" />
        ))}
      </span>
    );
  }
  return <span {...rest} className={cx('skeleton', `skeleton-${shape}`, className)} aria-hidden="true" />;
}
