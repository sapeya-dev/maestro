import { ScrollMeter } from '../../01-atoms/01.26-ScrollMeter/ScrollMeter';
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
import {
  cloneElement,
  isValidElement,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointer,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { ensureMotion, loadGsapPlugin, ms } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { useInitialFocusGuard } from '../../../hooks/useInitialFocusGuard';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { Surface } from '../../01-atoms/01.23-Surface/Surface';
import { releaseVelocity, resisted, settle } from './release';
import { isRtl } from '../../../utils/direction';
import { portalRootKey, usePortalRoot, type PortalContainer } from '../../../provider/portalContext';
import './Sheet.css';

export type SheetSide = 'start' | 'end' | 'bottom';

export interface SheetProps extends Pick<DataApi, 'density' | 'motion'> {
  trigger?: ReactElement<{ ref?: Ref<HTMLElement>; onClick?: (event: unknown) => void }>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  children?: ReactNode;
  /** Edge the panel sits on. Bottom is the mobile sheet. */
  side?: SheetSide;
  /** Offsets from fully open, in px. The nearest one wins unless the gesture flings shut. */
  snaps?: number[];
  closeLabel?: string;
  className?: string;
  /** Portal container for this overlay only. Overrides `PortalProvider` / `MaestroProvider portalContainer`. */
  portalContainer?: PortalContainer;
}

/**
 * Sheet (D3). An edge panel with a scrim, a focus trap and a visible close button.
 * The handle drags: a pull past open resists, a fling toward the edge closes.
 * Click or Enter on the handle closes too. Use it for a secondary flow.
 * Do not use it for a decision that must be confirmed (that is a dialog).
 */
export function Sheet({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title,
  children,
  side = 'end',
  snaps = [0],
  closeLabel: closeLabelProp,
  density,
  motion = 'subtle',
  className,
  portalContainer,
}: SheetProps) {
  const portalRoot = usePortalRoot(portalContainer);
  const { t } = useLocale();
  const closeLabel = closeLabelProp ?? t('common.close');
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  // Do not let the delayed initial focus pull focus off a control that already has it (#181).
  const focusGuard = useInitialFocusGuard<HTMLDivElement>();
  const {
    refs: { setReference, setFloating },
    context,
  } = useFloating({ open, onOpenChange: setOpen });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useDismiss(context, { outsidePress: true, outsidePressEvent: 'mousedown' }),
    useRole(context, { role: 'dialog' }),
  ]);
  const { isMounted, status } = useTransitionStatus(context, {
    duration: { open: ms('--dur-expand'), close: ms('--dur-fast') },
  });
  const drag = useDrag(side, snaps, () => setOpen(false));
  const opener =
    trigger && isValidElement(trigger)
      ? cloneElement(trigger, {
          ref: mergeRefs(trigger.props.ref, setReference as Ref<HTMLElement>),
          ...getReferenceProps({ onClick: () => setOpen(true) }),
          'aria-haspopup': 'dialog',
        } as Record<string, unknown>)
      : null;

  return (
    <>
      {opener}
      {isMounted && (
        <FloatingPortal key={portalRootKey(portalRoot)} root={portalRoot}>
          <FloatingOverlay lockScroll className="m-sheet-scrim" data-status={status} {...dataApi({ motion })}>
            <FloatingFocusManager context={context} modal outsideElementsInert>
              <Surface
                ref={mergeRefs(setFloating, panel, focusGuard)}
                variant="raised"
                padding="lg"
                className={cx('m-sheet', className)}
                density={density}
                data-status={status}
                data-side={side}
                data-motion={motion}
                data-dragging={drag.dragging || undefined}
                style={drag.offset ? { translate: shift(side, drag.offset, drag.rtl) } : undefined}
                aria-modal="true"
                aria-labelledby={titleId}
                {...getFloatingProps()}
              >
                <ScrollMeter />
                <button
                  type="button"
                  className="m-sheet-handle m-focus"
                  aria-label={t('sheet.dragToClose')}
                  onPointerDown={drag.down}
                  onPointerMove={drag.move}
                  onPointerUp={drag.up}
                  onClick={drag.click}
                >
                  <span className="m-sheet-grip" />
                </button>
                <h2 id={titleId} className="m-sheet-title">
                  {title}
                </h2>
                <div className="m-sheet-body">{children}</div>
                <IconButton
                  icon="x"
                  label={closeLabel}
                  size="sm"
                  variant="ghost"
                  tooltip={false}
                  className="m-sheet-close"
                  onClick={() => setOpen(false)}
                />
              </Surface>
            </FloatingFocusManager>
          </FloatingOverlay>
        </FloatingPortal>
      )}
    </>
  );
}

function useDrag(side: SheetSide, snaps: number[], close: () => void) {
  const trail = useRef<Array<{ at: number; t: number }>>([]);
  const dragged = useRef(false);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [rtl, setRtl] = useState(false);
  // Positive means toward the edge the sheet is attached to. In RTL the inline sides swap:
  // "end" sits on the left and "start" on the right (#142).
  const point = (event: ReactPointer) => {
    if (side === 'bottom') return event.clientY;
    const rtl = isRtl(event.currentTarget);
    const towardRight = (side === 'end') !== rtl;
    return towardRight ? event.clientX : -event.clientX;
  };
  const down = (event: ReactPointer<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    trail.current = [{ at: point(event), t: performance.now() }];
    dragged.current = false;
    setDragging(true);
    setRtl(isRtl(event.currentTarget));
    void loadDrag();
  };
  const move = (event: ReactPointer) => {
    if (trail.current.length === 0) return;
    const raw = point(event) - trail.current[0]!.at;
    if (Math.abs(raw) > 4) dragged.current = true;
    trail.current.push({ at: point(event), t: performance.now() });
    setOffset(resisted(raw));
  };
  const up = (event: ReactPointer<HTMLButtonElement>) => {
    const samples = trail.current;
    const origin = samples[0]?.at ?? 0;
    const last = samples[samples.length - 1]?.at ?? origin;
    const velocity = releaseVelocity(samples);
    trail.current = [];
    setDragging(false);
    if (!dragged.current) {
      setOffset(0);
      return;
    }
    const host = event.currentTarget.closest('.m-sheet');
    const landing = settle(
      Math.max(0, last - origin),
      velocity,
      host instanceof HTMLElement ? sizeOf(host, side) : 320,
      snaps,
    );
    setOffset(landing ?? 0);
    if (landing == null) close();
  };
  return {
    offset,
    dragging,
    rtl,
    down,
    move,
    up,
    click: () => {
      if (!dragged.current) close();
    },
  };
}

function shift(side: SheetSide, offset: number, rtl: boolean) {
  if (side === 'bottom') return `0 ${offset}px`;
  // Move toward the attached edge: right for "end" in LTR, mirrored in RTL (#142).
  const towardRight = (side === 'end') !== rtl;
  return `${towardRight ? offset : -offset}px 0`;
}

function sizeOf(el: HTMLElement, side: SheetSide) {
  const measured = side === 'bottom' ? el.offsetHeight : el.offsetWidth;
  return measured > 0 ? measured : 320;
}

async function loadDrag() {
  const Draggable = await loadGsapPlugin('Draggable');
  return [{ default: ensureMotion() }, { Draggable }] as const;
}
