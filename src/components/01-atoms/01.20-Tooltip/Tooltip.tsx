import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  shift,
  useFloating,
  type Middleware,
  type Placement,
} from '@floating-ui/react';
import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { ms, px } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { portalRootKey, usePortalRoot, type PortalContainer } from '../../../provider/portalContext';
import './Tooltip.css';

export interface TooltipProps extends Pick<DataApi, 'motion' | 'density'> {
  content: ReactNode;
  /** One focusable element (button, link…). */
  children: ReactElement<{ 'aria-describedby'?: string; ref?: Ref<HTMLElement> }>;
  placement?: Placement;
  /** false when the child already has the same text as its accessible name (no double reading). */
  describe?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** Portal container for this overlay only. Overrides `PortalProvider` / `MaestroProvider portalContainer`. */
  portalContainer?: PortalContainer;
}

// V6 hover delay: once one tooltip closed, neighbours open instantly for --delay-tooltip-skip.
let lastClosedAt = -Infinity;

/**
 * Tooltip (D1): first one waits --delay-tooltip, neighbours open at once, appears on keyboard
 * focus, closes on Escape, grows from its anchor (M11) and closes faster than it opens (M18).
 * Never the only home for information: touch has no hover.
 */
/**
 * left/right placements are logical: in RTL the tooltip goes to the other physical side, so a rail
 * tooltip always opens toward the content. Checked at position time (the dir attribute can be set
 * after mount), before flip() so collisions still win.
 */
const rtlSide: Middleware = {
  name: 'rtlSide',
  fn({ placement, elements, initialPlacement }) {
    const ref = elements.reference;
    // Only remap the requested placement: after the reset, placement differs from initialPlacement,
    // so it never flips back and forth (flip() afterwards still resolves collisions).
    if (placement !== initialPlacement) return {};
    if (!(ref instanceof Element) || getComputedStyle(ref).direction !== 'rtl') return {};
    const next = placement.replace(/^(left|right)/, (s) => (s === 'left' ? 'right' : 'left')) as Placement;
    return next !== placement ? { reset: { placement: next } } : {};
  },
};

export function Tooltip({
  content,
  children,
  placement = 'top',
  describe = true,
  open: openProp,
  onOpenChange,
  motion,
  density,
  className,
  portalContainer,
}: TooltipProps) {
  const portalRoot = usePortalRoot(portalContainer);
  const id = useId();
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const timer = useRef<number | undefined>(undefined);
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const {
    refs: { setReference, setFloating },
    floatingStyles,
    placement: side,
    update,
  } = useFloating({
    open,
    placement,
    // fixed: escapes overflow clipping of scroll containers (sidebar rail, menus) while staying in
    // the anchor's DOM, so aria-describedby and the hover/focus handlers keep working.
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [rtlSide, offset(() => px('--space-2')), flip(), shift({ padding: px('--space-2') })],
  });

  // The anchor can move or resize with CSS transitions (a collapsing sidebar) that Floating UI's
  // observers do not see: recompute when they end.
  useEffect(() => {
    if (!open) return;
    const onEnd = () => update();
    document.addEventListener('transitionend', onEnd);
    return () => document.removeEventListener('transitionend', onEnd);
  }, [open, update]);

  const show = (immediate: boolean) => {
    window.clearTimeout(timer.current);
    const recent = performance.now() - lastClosedAt < ms('--delay-tooltip-skip');
    timer.current = window.setTimeout(() => setOpen(true), immediate || recent ? 0 : ms('--delay-tooltip'));
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    if (open) lastClosedAt = performance.now();
    setOpen(false);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    // Capture phase, so a visible tooltip takes Escape before a Dialog, Sheet or Popover under it
    // closes (WCAG 1.4.13: Escape dismisses the tooltip) (#161).
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      hide();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  });

  if (!isValidElement(children)) return children;
  const childRef = children.props.ref;
  const trigger = cloneElement(children, {
    ref: mergeRefs(childRef, setReference as Ref<HTMLElement>),
    'aria-describedby': describe ? cx(children.props['aria-describedby'], id) : children.props['aria-describedby'],
  });

  return (
    <span
      className={cx('m-tooltip-anchor', className)}
      onPointerEnter={(e) => e.pointerType !== 'touch' && show(false)}
      onPointerLeave={hide}
      onFocus={(e) => (e.target as HTMLElement).matches?.(':focus-visible') && show(true)}
      onBlur={hide}
    >
      {trigger}
      {/* Portal: inside a clipping container (sidebar rail) Floating UI's collision boundary is
          that container, so flip() would send a side tooltip to the opposite side (RTL rail). */}
      <FloatingPortal key={portalRootKey(portalRoot)} root={portalRoot}>
        <span
          ref={setFloating}
          role="tooltip"
          id={id}
          className="m-tooltip"
          style={floatingStyles}
          {...dataApi({ motion, density })}
          data-open={open || undefined}
          data-side={side.split('-')[0]}
        >
          <span className="m-tooltip-body">{content}</span>
        </span>
      </FloatingPortal>
    </span>
  );
}
