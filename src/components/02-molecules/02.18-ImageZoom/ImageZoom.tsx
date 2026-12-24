import {
  FloatingFocusManager,
  FloatingOverlay,
  FloatingPortal,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
  useTransitionStatus,
} from '@floating-ui/react';
import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type Ref } from 'react';
import { isReduced, ms } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { portalRootKey, usePortalRoot, type PortalContainer } from '../../../provider/portalContext';
import './ImageZoom.css';

export interface ImageZoomProps extends Omit<ComponentProps<'img'>, 'ref'>, Pick<DataApi, 'motion'> {
  /** Required: it names both the thumbnail button and the opened image. */
  alt: string;
  /** Larger source for the opened image. Defaults to src. */
  fullSrc?: string;
  caption?: string;
  closeLabel?: string;
  /** Portal container for this overlay only. Overrides `PortalProvider` / `MaestroProvider portalContainer`. */
  portalContainer?: PortalContainer;
  ref?: Ref<HTMLImageElement>;
}

/**
 * ImageZoom · the thumbnail flies to the centre, straightening out of a 3D tilt, and flies back on close.
 * It is a real modal dialog: scroll lock, focus trapped and returned, Escape or a click outside closes.
 */
export function ImageZoom({
  alt,
  src,
  fullSrc,
  caption,
  closeLabel: closeLabelProp,
  motion,
  className,
  portalContainer,
  ref,
  ...rest
}: ImageZoomProps) {
  const portalRoot = usePortalRoot(portalContainer);
  const { t } = useLocale();
  const closeLabel = closeLabelProp ?? t('common.close');
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  const {
    refs: { setReference, setFloating },
    elements,
    context,
  } = useFloating({ open, onOpenChange: setOpen });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useDismiss(context, { outsidePressEvent: 'mousedown' }),
    useRole(context, { role: 'dialog' }),
  ]);
  const { isMounted, status } = useTransitionStatus(context, {
    duration: { open: ms('--dur-expand-fluid'), close: ms('--dur-collapse-fluid') },
  });

  // Fly from / to the thumbnail with WAAPI so the keyframes never depend on a CSS state the browser has not resolved yet.
  // offsetWidth ignores transforms; the opened panel is centred in the viewport.
  const from = useRef<Keyframe | null>(null);
  useLayoutEffect(() => {
    const el = panel.current;
    const ref = elements.domReference;
    if (!el || !ref || typeof el.animate !== 'function') return;
    const reduce = isReduced(el);
    if (status === 'initial') {
      const a = ref.getBoundingClientRect();
      from.current = {
        translate:
          a.left + a.width / 2 - window.innerWidth / 2 + 'px ' + (a.top + a.height / 2 - window.innerHeight / 2) + 'px',
        scale: String(a.width / Math.max(1, el.offsetWidth)),
        transform: reduce ? 'none' : 'perspective(1200px) rotateX(14deg) rotateY(-18deg)',
      };
      el.animate([from.current, { translate: '0px 0px', scale: '1', transform: 'none' }], {
        duration: ms('--dur-expand-fluid'),
        easing: 'cubic-bezier(0.45, 0, 0.25, 1)',
        fill: 'backwards',
      });
    } else if (status === 'close' && from.current) {
      el.animate([{ translate: '0px 0px', scale: '1', transform: 'none' }, from.current], {
        duration: ms('--dur-collapse-fluid'),
        easing: 'cubic-bezier(0.45, 0, 0.25, 1)',
        fill: 'forwards',
      });
    }
  }, [status, elements.domReference]);

  return (
    <>
      <button
        type="button"
        ref={setReference as Ref<HTMLButtonElement>}
        className={cx('m-imagezoom', className)}
        {...dataApi({ motion })}
        data-open={open || undefined}
        aria-haspopup="dialog"
        {...getReferenceProps({ onClick: () => setOpen(true) })}
      >
        <img {...rest} ref={ref} src={src} alt={alt} className="m-imagezoom-thumb" />
      </button>
      {isMounted && (
        <FloatingPortal key={portalRootKey(portalRoot)} root={portalRoot}>
          <FloatingOverlay lockScroll className="m-imagezoom-scrim" data-status={status} {...dataApi({ motion })}>
            <FloatingFocusManager context={context} modal outsideElementsInert>
              <figure
                ref={mergeRefs(setFloating, panel)}
                className="m-imagezoom-panel"
                data-status={status}
                aria-modal="true"
                aria-labelledby={titleId}
                {...getFloatingProps()}
              >
                <img src={fullSrc ?? src} alt="" className="m-imagezoom-full" />
                <figcaption id={titleId} className={caption ? 'm-imagezoom-caption' : 'm-sr-only'}>
                  {caption ?? alt}
                </figcaption>
                <IconButton
                  icon="x"
                  label={closeLabel}
                  size="sm"
                  variant="ghost"
                  tooltip={false}
                  className="m-imagezoom-close"
                  onClick={() => setOpen(false)}
                  style={{ '--z': 1 } as CSSProperties}
                />
              </figure>
            </FloatingFocusManager>
          </FloatingOverlay>
        </FloatingPortal>
      )}
    </>
  );
}
