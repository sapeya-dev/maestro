/**
 * Scroll meter driver. Native scrollbars are hidden everywhere; a thin bar pinned to the top edge of
 * the scroll container fills along the inline axis in proportion to the scroll progress.
 *
 * - Driver `css`: CSS scroll-driven animation (`animation-timeline`), no JS per frame. The bar's
 *   `transform: scaleX()` is animated by the scroll position itself (named timeline when the meter is
 *   a sibling of the scroller, `scroll(nearest)` when it lives inside it).
 * - Driver `js` (Safari / Firefox without scroll-driven animations): a passive scroll listener writes
 *   `transform: scaleX(p)` at most once per frame.
 * Both paths hide the meter when nothing overflows (ResizeObserver + MutationObserver + scroll/input).
 * Nothing here touches layout: only `hidden`, `data-*` and a transform.
 */
export type MeterAxis = 'y' | 'x';

let uid = 0;

export function supportsScrollTimeline(): boolean {
  return (
    typeof window !== 'undefined' &&
    'ScrollTimeline' in window &&
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline: scroll()')
  );
}

export interface MeterOptions {
  axis: MeterAxis;
  /** The meter is a sibling of the scroller (overlay), not inside it (sticky). */
  overlay: boolean;
}

export function attachScrollMeter(
  scroller: HTMLElement,
  meter: HTMLElement,
  { axis, overlay }: MeterOptions,
): () => void {
  const fill = meter.firstElementChild as HTMLElement | null;
  const css = supportsScrollTimeline();
  const host = meter.parentElement;
  const cssAxis = axis === 'y' ? 'block' : 'inline';
  meter.dataset.driver = css ? 'css' : 'js';

  if (css) {
    if (overlay && host) {
      const name = `--m-sm-${++uid}`;
      scroller.style.setProperty('scroll-timeline', `${name} ${cssAxis}`);
      host.style.setProperty('timeline-scope', name);
      meter.style.setProperty('--sm-timeline', name);
    } else {
      meter.style.setProperty('--sm-timeline', `scroll(nearest ${cssAxis})`);
    }
  }

  const read = () =>
    axis === 'y'
      ? { size: scroller.scrollHeight, view: scroller.clientHeight, pos: scroller.scrollTop }
      : { size: scroller.scrollWidth, view: scroller.clientWidth, pos: Math.abs(scroller.scrollLeft) };

  const update = () => {
    const { size, view, pos } = read();
    const over = size - view > 1;
    meter.hidden = !over;
    if (over) meter.dataset.overflow = '';
    else delete meter.dataset.overflow;
    if (!css && over && fill) fill.style.transform = `scaleX(${Math.min(1, Math.max(0, pos / (size - view)))})`;
  };

  let frame = 0;
  let idle = 0;
  const onScroll = () => {
    meter.dataset.scrolling = '';
    window.clearTimeout(idle);
    idle = window.setTimeout(() => delete meter.dataset.scrolling, 700);
    if (css) return update(); // visibility only; the bar is driven by the timeline
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
  };

  update();
  scroller.addEventListener('scroll', onScroll, { passive: true });
  scroller.addEventListener('input', update);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
  const watch = () => {
    ro?.disconnect();
    ro?.observe(scroller);
    for (const child of Array.from(scroller.children)) if (child !== meter) ro?.observe(child);
  };
  watch();
  const mo =
    typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => {
          watch();
          update();
        })
      : null;
  mo?.observe(scroller, { childList: true, subtree: true, characterData: true });

  return () => {
    scroller.removeEventListener('scroll', onScroll);
    scroller.removeEventListener('input', update);
    ro?.disconnect();
    mo?.disconnect();
    window.clearTimeout(idle);
    if (frame) cancelAnimationFrame(frame);
    if (css && overlay) {
      scroller.style.removeProperty('scroll-timeline');
      host?.style.removeProperty('timeline-scope');
    }
  };
}
