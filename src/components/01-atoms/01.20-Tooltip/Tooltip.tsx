import { autoUpdate, flip, offset, shift, useFloating, type Placement } from '@floating-ui/react';
import {
  cloneElement, isValidElement, useCallback, useEffect, useId, useRef, useState,
  type ReactElement, type ReactNode, type Ref,
} from 'react';
import { ms, px } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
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
}

// V6 hover delay: once one tooltip closed, neighbours open instantly for --delay-tooltip-skip.
let lastClosedAt = -Infinity;

/**
 * Tooltip (D1): first one waits --delay-tooltip, neighbours open at once, appears on keyboard
 * focus, closes on Escape, grows from its anchor (M11) and closes faster than it opens (M18).
 * Never the only home for information: touch has no hover.
 */
export function Tooltip({ content, children, placement = 'top', describe = true, open: openProp, onOpenChange, motion, density, className }: TooltipProps) {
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

  const { refs: { setReference, setFloating }, floatingStyles, placement: side } = useFloating({
    open,
    placement,
    // fixed: escapes overflow clipping of scroll containers (sidebar rail, menus) while staying in
    // the anchor's DOM, so aria-describedby and the hover/focus handlers keep working.
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [offset(() => px('--space-2')), flip(), shift({ padding: px('--space-2') })],
  });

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
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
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
    </span>
  );
}
