import { useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type Ref } from 'react';
import type { MeterAxis } from '../../../motion/scrollMeter';
import { dataApi, type DataApi, type Shape } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { ScrollMeter } from '../01.26-ScrollMeter/ScrollMeter';
import './ScrollArea.css';

const FOCUSABLE_SELECTOR =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export interface ScrollAreaProps
  extends Omit<ComponentProps<'div'>, 'ref'>,
    Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** Scroll axis tracked by the top meter. Defaults to `'y'`. */
  axis?: MeterAxis;
  /** Accessible name for the scrollable region (recommended when focusable). */
  label?: string;
  /** Optional max block-size (e.g. "16rem", 240). */
  maxHeight?: CSSProperties['maxBlockSize'];
  /** Optional max inline-size for horizontal scroll areas. */
  maxWidth?: CSSProperties['maxInlineSize'];
  shape?: Shape;
  /**
   * Controls keyboard focusability (`tabIndex={0}`).
   * By default (`undefined`), `ScrollArea` makes itself keyboard-focusable automatically
   * when it contains no focusable descendant so keyboard users can scroll it.
   */
  focusable?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Public scrollable container backed by `ScrollMeter` (sticky mode inside the scroller).
 *
 * - Sticky mode (used here): `ScrollMeter` is the first child inside the scrolling element
 *   and pins to its top edge via `--sm-pt` / `--sm-inset`.
 * - Overlay mode (used by Textarea / Tabs): `ScrollMeter` sits outside the scroller with a
 *   `target` ref.
 * - Uses `overscroll-behavior: contain` so wheel/touch scrolling stays inside the panel,
 *   and `outline-offset` keeps the focus ring clear of the top meter.
 */
export function ScrollArea({
  axis = 'y',
  label,
  maxHeight,
  maxWidth,
  shape,
  size,
  density,
  motion = 'subtle',
  focusable,
  className,
  style,
  children,
  tabIndex,
  ref,
  ...rest
}: ScrollAreaProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const [autoFocusable, setAutoFocusable] = useState(true);

  useLayoutEffect(() => {
    if (focusable !== undefined) return;
    const node = innerRef.current;
    if (!node) return;
    const hasFocusableChild = Boolean(node.querySelector(FOCUSABLE_SELECTOR));
    setAutoFocusable(!hasFocusableChild);
  }, [focusable, children]);

  const shouldFocus = focusable ?? autoFocusable;
  const resolvedTabIndex = tabIndex ?? (shouldFocus ? 0 : undefined);

  return (
    <div
      {...rest}
      ref={mergeRefs(ref, innerRef)}
      role={label ? 'region' : undefined}
      aria-label={label}
      tabIndex={resolvedTabIndex}
      className={cx('m-scroll-area', className)}
      {...dataApi({ size, density, motion }, shape)}
      data-axis={axis}
      style={{
        ...style,
        ...(maxHeight !== undefined ? { maxBlockSize: maxHeight } : {}),
        ...(maxWidth !== undefined ? { maxInlineSize: maxWidth } : {}),
      }}
    >
      <ScrollMeter axis={axis} />
      {children}
    </div>
  );
}
