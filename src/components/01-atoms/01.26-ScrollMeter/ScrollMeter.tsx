import { useLayoutEffect, useRef, type RefObject } from 'react';
import { attachScrollMeter, type MeterAxis } from '../../../motion/scrollMeter';
import { cx } from '../../../utils/cx';
import './ScrollMeter.css';

export interface ScrollMeterProps {
  /**
   * The scroll container, when the meter is NOT inside it (overlay mode: a sibling in a
   * non-scrolling frame, e.g. a Textarea field, a Tabs list). Omit it to put the meter as the FIRST
   * child of the scroll container itself (sticky mode: it stays pinned to the container's top edge).
   */
  target?: RefObject<HTMLElement | null>;
  /** Scroll axis it follows. The bar always lies along the top edge and fills along the inline axis. */
  axis?: MeterAxis;
  className?: string;
}

/**
 * ScrollMeter (atom): replaces the native scrollbar with a thin bar pinned to the top edge that fills
 * from inline-start to inline-end (right to left in RTL) as the container scrolls. Decorative
 * (aria-hidden); native scrolling, wheel, touch and keyboard are untouched. Hidden when nothing
 * overflows. Uses CSS scroll-driven animations with a rAF fallback (motion/scrollMeter).
 *
 * Geometry comes from CSS variables the host sets: `--sm-inset` (inline inset, normally the frame's
 * radius so the bar sits on the straight part of the edge, E7), `--sm-pt` / `--sm-gap` (the host's
 * padding-top and row gap, so the sticky meter takes no space).
 */
export function ScrollMeter({ target, axis = 'y', className }: ScrollMeterProps) {
  const meter = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = meter.current;
    const scroller = target ? target.current : el?.parentElement;
    if (!el || !scroller) return;
    return attachScrollMeter(scroller, el, { axis, overlay: !!target });
  }, [target, axis]);
  return (
    <span
      ref={meter}
      className={cx('m-scroll-meter', className)}
      data-mode={target ? 'overlay' : 'sticky'}
      data-axis={axis}
      aria-hidden="true"
      hidden
    >
      <span className="m-scroll-meter-fill" />
    </span>
  );
}
