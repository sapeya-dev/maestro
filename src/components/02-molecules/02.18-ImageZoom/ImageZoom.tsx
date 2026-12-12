import { FloatingFocusManager, FloatingOverlay, FloatingPortal, useDismiss, useFloating, useInteractions, useRole, useTransitionStatus } from '@floating-ui/react';
import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type Ref } from 'react';
import { ms } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import './ImageZoom.css';

export interface ImageZoomProps extends Omit<ComponentProps<'img'>, 'ref'>, Pick<DataApi, 'motion'> {
  /** Required: it names both the thumbnail button and the opened image. */
  alt: string;
  /** Larger source for the opened image. Defaults to src. */
  fullSrc?: string;
  caption?: string;
  closeLabel?: string;
  ref?: Ref<HTMLImageElement>;
}

/**
 * ImageZoom · the thumbnail flies to the centre, straightening out of a 3D tilt, and flies back on close.
 * It is a real modal dialog: scroll lock, focus trapped and returned, Escape or a click outside closes.
 */
export function ImageZoom({ alt, src, fullSrc, caption, closeLabel = 'Cerrar', motion, className, ref, ...rest }: ImageZoomProps) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  const { refs: { setReference, setFloating }, elements, context } = useFloating({ open, onOpenChange: setOpen });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useDismiss(context, { outsidePressEvent: 'mousedown' }),
    useRole(context, { role: 'dialog' }),
  ]);
  const { isMounted, status } = useTransitionStatus(context, { duration: { open: ms('--dur-expand-fluid'), close: ms('--dur-collapse-fluid') } });

  // Fly from the thumbnail: offset and scale from the thumbnail centre to the viewport centre (offsetWidth ignores transforms).
  useLayoutEffect(() => {
    const el = panel.current;
    const from = elements.domReference;
    if (!el || !from || status !== 'initial') return;
    const a = from.getBoundingClientRect();
    el.style.setProperty('--zx', a.left + a.width / 2 - window.innerWidth / 2 + 'px');
    el.style.setProperty('--zy', a.top + a.height / 2 - window.innerHeight / 2 + 'px');
    el.style.setProperty('--zs', String(a.width / Math.max(1, el.offsetWidth)));
  }, [status, elements.domReference]);

  return (
    <>
      <button type="button" ref={setReference as Ref<HTMLButtonElement>} className={cx('m-imagezoom', className)}
        {...dataApi({ motion })} data-open={open || undefined} aria-haspopup="dialog" {...getReferenceProps({ onClick: () => setOpen(true) })}>
        <img {...rest} ref={ref} src={src} alt={alt} className="m-imagezoom-thumb" />
      </button>
      {isMounted && (
        <FloatingPortal>
          <FloatingOverlay lockScroll className="m-imagezoom-scrim" data-status={status} {...dataApi({ motion })}>
            <FloatingFocusManager context={context} modal outsideElementsInert>
              <figure ref={mergeRefs(setFloating, panel)} className="m-imagezoom-panel" data-status={status}
                aria-modal="true" aria-labelledby={titleId} {...getFloatingProps()}>
                <img src={fullSrc ?? src} alt="" className="m-imagezoom-full" />
                <figcaption id={titleId} className={caption ? 'm-imagezoom-caption' : 'm-sr-only'}>{caption ?? alt}</figcaption>
                <IconButton icon="x" label={closeLabel} size="sm" variant="ghost" tooltip={false} className="m-imagezoom-close" onClick={() => setOpen(false)} style={{ '--z': 1 } as CSSProperties} />
              </figure>
            </FloatingFocusManager>
          </FloatingOverlay>
        </FloatingPortal>
      )}
    </>
  );
}
