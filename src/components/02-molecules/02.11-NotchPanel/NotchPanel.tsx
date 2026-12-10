import { FloatingFocusManager, useDismiss, useFloating, useInteractions, useRole } from '@floating-ui/react';
import {
  cloneElement, isValidElement, useId, useLayoutEffect, useRef, useState,
  type CSSProperties, type ReactElement, type ReactNode, type Ref,
} from 'react';
import { isReduced, px, sec } from '../../../motion/register';
import { useMotion } from '../../../motion/useMotion';
import { gooEnabled, gooIntensity, gooOn } from '../../../motion/goo';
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
 * GSAP, so the fillets grow with the panel; content lags 40ms (follow-through). Goo: a droplet
 * buds off the edge and the panel swells into it (motion/goo, shape only, off when reduced). Close is faster
 * and ease-in (M18). Reduced motion: no growth, a short fade. A non-modal dialog: focus moves in,
 * Escape / outside click close it and focus returns to the trigger.
 */
export function NotchPanel({
  side = 'end', at = '50%', open: openProp, defaultOpen = false, onOpenChange, trigger, label, caption,
  variant = 'inverse', density, motion, children, className,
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

  const { refs: { setReference, setFloating }, context } = useFloating({ open, onOpenChange: setOpen });
  const { getReferenceProps, getFloatingProps } = useInteractions([useDismiss(context), useRole(context, { role: 'dialog' })]);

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
      // Interrupted growth: drop a leftover bud and the goo filter.
      p.ownerSVGElement?.querySelectorAll('.m-notch-bud').forEach((n) => n.remove());
      if (p.ownerSVGElement) delete (p.ownerSVGElement as unknown as HTMLElement).dataset.goo;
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
          gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: sec('--dur-base', el), ease: 'm-out' });
          gsap.set(kids, { opacity: 1, x: 0, y: 0 });
          return;
        }
        draw(state.depth);
        gsap.set(el, { opacity: 1 });
        gsap.set(kids, { opacity: 0, [vertical ? 'x' : 'y']: shift });
        const tl = gsap.timeline();
        // Goo (Dynamic Island): a droplet buds off the edge first and the panel swells into it;
        // the shape svg is filtered only during the growth. Content (body) is outside the filter.
        const svg = p.ownerSVGElement;
        const lead = sec('--dur-instant', el);
        if (svg && state.depth < 1 && gooEnabled(el)) {
          const off = gooOn(svg as unknown as HTMLElement);
          const bud = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          bud.setAttribute('class', 'm-notch-bud');
          const r = Math.min(across, along) * 0.3 * (gooIntensity(el) === 1 ? 1 : 0.7);
          const mid = along / 2 + fillet;
          const at = (d: number) => {
            const pos = { right: [across - d, mid], left: [d, mid], top: [mid, d], bottom: [mid, across - d] }[edge];
            bud.setAttribute('cx', String(pos[0]));
            bud.setAttribute('cy', String(pos[1]));
          };
          bud.setAttribute('r', String(r));
          at(0);
          svg.append(bud);
          const b = { d: 0 };
          tl.to(b, { d: across - r, duration: sec('--dur-base', el), ease: 'm-out', onUpdate: () => at(b.d) }, 0);
          tl.call(() => { bud.remove(); off(); }, [], lead + sec('--dur-slow', el));
        }
        tl.to(state, { depth: across, duration: sec('--dur-slow', el), ease: 'm-hero', onUpdate: () => draw(state.depth) }, svg && gooEnabled(el) ? lead : 0);
        tl.to(kids, { opacity: 1, x: 0, y: 0, duration: sec('--dur-base', el), ease: 'm-out', stagger: sec('--dur-stagger', el) }, sec('--dur-stagger', el) + (gooEnabled(el) ? lead : 0));
        return;
      }
      // Close: faster, ease-in, content first then the shape (M18).
      const done = () => setPresent(false);
      if (reduce || isReduced(el)) {
        gsap.to(el, { opacity: 0, duration: sec('--dur-fast', el), ease: 'm-in', onComplete: done });
        return;
      }
      const tl = gsap.timeline({ onComplete: done });
      tl.to(kids, { opacity: 0, duration: sec('--dur-instant', el), ease: 'm-in' });
      tl.to(state, { depth: 0, duration: sec('--dur-fast', el), ease: 'm-in', onUpdate: () => draw(state.depth) }, '<');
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
            {caption != null && <span className="m-notch-caption" aria-hidden="true">{caption}</span>}
          </div>
        </FloatingFocusManager>
      )}
    </>
  );
}
