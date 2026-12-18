import { useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './AutoHeight.css';

export interface AutoHeightProps extends Omit<ComponentProps<'div'>, 'ref'>, Pick<DataApi, 'motion'> {
  ref?: Ref<HTMLDivElement>;
}

/**
 * AutoHeight · the box eases to the height of its content whenever that changes (card resize):
 * expanding details, swapping text, loading rows. The first size is applied without animation.
 * Content is never taken out of flow, so assistive tech and focus order are untouched.
 */
export function AutoHeight({ motion, className, style, children, ref, ...rest }: AutoHeightProps) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () => setHeight(el.getBoundingClientRect().height);
    measure();
    const frame = requestAnimationFrame(() => setReady(true));
    if (typeof ResizeObserver === 'undefined') return () => cancelAnimationFrame(frame);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      {...rest}
      ref={ref}
      className={cx('m-autoheight', className)}
      {...dataApi({ motion })}
      data-ready={ready || undefined}
      style={{ ...style, '--h': height == null ? 'auto' : height + 'px' } as CSSProperties}
    >
      <div ref={inner} className="m-autoheight-inner">
        {children}
      </div>
    </div>
  );
}
