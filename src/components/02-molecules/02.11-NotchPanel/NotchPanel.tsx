import { FloatingFocusManager, useDismiss, useFloating, useInteractions, useRole } from '@floating-ui/react';
import {
  cloneElement,
  isValidElement,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { isReduced, px, sec } from '../../../motion/register';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { notchPath, type Edge } from '../../../utils/notchPath';
import './NotchPanel.css';

export interface NotchPanelProps extends Pick<DataApi, 'density' | 'motion'> {
  /**
   * Edge it grows out of. The host is the nearest positioned ancestor (position: relative) and is
   * what makes room; keep the trigger's own wrappers static. start/end follow the host's direction.
   */
  side?: Edge | 'start' | 'end';
  /** Where along the edge (CSS length or %, measured from the top / inline-start). Default 50%. */
  at?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Button that toggles it; gets aria-expanded / aria-controls and focus back on close. */
  trigger?: ReactElement<{ ref?: Ref<HTMLElement> }>;
  /** Accessible name of the panel (it is a non-modal dialog). */
  label: string;
  /** Text floating beside the panel, outside it ("SILENCIO", "TRABAJO"). Decorative echo of the state. */
  caption?: ReactNode;
  /** Ink: inverse (default, like the iPhone; in dark theme an elevated surface for contrast) or the raised surface. */
  variant?: 'inverse' | 'surface';
  children: ReactNode;
  className?: string;
}

/**
 * NotchPanel: the background makes room for options (iPhone side controls). A panel grows out of
 * an edge of its container, joined to it by concave fillets, then its content settles in.
 * Shape: one SVG path rebuilt from depth / length / fillet tokens (utils/notchPath) and driven by
 * GSAP, so the fillets grow with the panel; content lags 40ms (follow-through). Close is faster
 * and ease-in (M18). Reduced motion: no growth, a short fade. A non-modal dialog: focus moves in,
 * Escape / outside click close it and focus returns to the trigger.
 */
export function NotchPanel({
  side = 'end',
  at = '50%',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  label,
  caption,
  variant = 'inverse',
  density,
  motion,
  children,
  className,
}: NotchPanelProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const depth = useRef(0);
  const [rtl, setRtl] = useState(false);
  const edge: Edge = side === 'start' ? (rtl ? 'right' : 'left') : side === 'end' ? (rtl ? 'left' : 'right') : side;
  const vertical = edge === 'left' || edge === 'right';

  const {
    refs: { setReference, setFloating },
    context,
  } = useFloating({ open, onOpenChange: setOpen });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useDismiss(context),
    useRole(context, { role: 'dialog' }),
  ]);

  // Direction of the container decides what start / end mean.
  useLayoutEffect(() => {
    const el = root.current?.parentElement;
    if (!el || !present) return;
    const isRtl = getComputedStyle(el).direction === 'rtl';
    if (isRtl !== rtl) setRtl(isRtl);
  }, [present, rtl]);

  useMotion(
    root,
    ({ reduce, gsap }) => {
      const el = root.current;
      const b = body.current;
      const p = path.current;
      if (!el || !b || !p || !present) return;
      const fillet = px('--notch-fillet', el);
      const radius = px('--notch-radius', el);
      const across = vertical ? b.offsetWidth : b.offsetHeight;
      const along = vertical ? b.offsetHeight : b.offsetWidth;
      el.style.setProperty('--notch-across', `${across}px`);
      el.style.setProperty('--notch-along', `${along + 2 * fillet}px`);
      const draw = (d: number) => {
        depth.current = d;
        p.setAttribute('d', notchPath(edge, { depth: d, length: along, fillet, radius, maxFillet: fillet }, across));
      };
      const kids = b.children;
      const off = vertical ? (edge === 'right' ? 1 : -1) : edge === 'bottom' ? 1 : -1;
      const shift = px('--space-2', el) * off;
      // Interruptible (M17): always start from the depth currently drawn.
      const state = { depth: depth.current };
      gsap.killTweensOf([el, ...Array.from(kids)]);
      if (open) {
        if (reduce || isReduced(el)) {
          draw(across);
          gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: sec('--dur-expand-content', el), ease: 'm-out' });
          gsap.set(kids, { opacity: 1, x: 0, y: 0 });
          return;
        }
        draw(state.depth);
        gsap.set(el, { opacity: 1 });
        gsap.set(kids, { opacity: 0, [vertical ? 'x' : 'y']: shift });
        const tl = gsap.timeline();
        tl.to(state, {
          depth: across,
          duration: sec('--dur-expand-fluid', el),
          ease: 'm-fluid',
          onUpdate: () => draw(state.depth),
        });
        tl.to(
          kids,
          {
            opacity: 1,
            x: 0,
            y: 0,
            duration: sec('--dur-expand-content', el),
            ease: 'm-out',
            stagger: sec('--dur-expand-stagger', el),
          },
          sec('--dur-expand-stagger', el),
        );
        return;
      }
      // Close: faster, ease-in, content first then the shape (M18).
      const done = () => setPresent(false);
      if (reduce || isReduced(el)) {
        gsap.to(el, {
          opacity: 0,
          duration: sec('--dur-collapse-content', el),
          ease: 'm-collapse-content',
          onComplete: done,
        });
        return;
      }
      const tl = gsap.timeline({ onComplete: done });
      tl.to(kids, { opacity: 0, duration: sec('--dur-collapse-content', el), ease: 'm-collapse-content' });
      tl.to(
        state,
        { depth: 0, duration: sec('--dur-collapse-fluid', el), ease: 'm-fluid', onUpdate: () => draw(state.depth) },
        '<',
      );
    },
    [open, present, edge],
  );

  const opener = isValidElement(trigger)
    ? cloneElement(trigger, {
        ref: mergeRefs(trigger.props.ref, setReference as Ref<HTMLElement>),
        ...getReferenceProps({ onClick: () => setOpen(!open) }),
        'aria-expanded': open,
        'aria-controls': present ? id : undefined,
      } as Record<string, unknown>)
    : null;

  return (
    <>
      {opener}
      {present && (
        <FloatingFocusManager context={context} modal={false} initialFocus={0} closeOnFocusOut={false}>
          <div
            ref={mergeRefs(root, setFloating)}
            aria-label={label}
            className={cx('m-notch', className)}
            {...dataApi({ density, motion })}
            data-edge={edge}
            data-variant={variant}
            data-state={open ? 'open' : 'closing'}
            style={{ '--notch-at': at } as CSSProperties}
            {...getFloatingProps()}
            id={id}
          >
            <svg className="m-notch-shape" aria-hidden="true" focusable="false">
              <path ref={path} d="" />
            </svg>
            <div ref={body} className="m-notch-body">
              {children}
            </div>
            {caption != null && (
              <span className="m-notch-caption" aria-hidden="true">
                {caption}
              </span>
            )}
          </div>
        </FloatingFocusManager>
      )}
    </>
  );
}
