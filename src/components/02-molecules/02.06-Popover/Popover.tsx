import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
  useTransitionStatus,
  type Placement,
} from '@floating-ui/react';
import { cloneElement, isValidElement, useId, useState, type ReactElement, type ReactNode, type Ref } from 'react';
import { ms, px } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { portalRootKey, usePortalRoot, type PortalContainer } from '../../../provider/portalContext';
import { useInitialFocusGuard } from '../../../hooks/useInitialFocusGuard';
import '../../../styles/overlay.css';
import './Popover.css';

export interface PopoverProps extends Pick<DataApi, 'density' | 'motion'> {
  /** The button that opens it. Gets aria-expanded / aria-controls. */
  trigger: ReactElement<{ ref?: Ref<HTMLElement> }>;
  /** Heading of the popover; also its accessible name. */
  title?: ReactNode;
  /** Name when there is no visible title. */
  label?: string;
  children: ReactNode | ((close: () => void) => ReactNode);
  placement?: Placement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeLabel?: string;
  className?: string;
  /** Portal container for this overlay only. Overrides `PortalProvider` / `MaestroProvider portalContainer`. */
  portalContainer?: PortalContainer;
}

/**
 * Popover (D2, C6): extra detail or controls for one item. Anchored (Floating UI), no scrim,
 * not modal. Focus moves in on open, Escape and outside click close it and focus returns to
 * the trigger. Grows from its trigger (M11), closes faster (M18).
 */
export function Popover({
  trigger,
  title,
  label,
  children,
  placement = 'bottom',
  open: openProp,
  onOpenChange,
  closeLabel: closeLabelProp,
  density,
  motion,
  className,
  portalContainer,
}: PopoverProps) {
  const portalRoot = usePortalRoot(portalContainer);
  const { t } = useLocale();
  const closeLabel = closeLabelProp ?? t('common.close');
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const titleId = useId();
  // Do not let the delayed initial focus pull focus off a control that already has it (#189).
  const focusGuard = useInitialFocusGuard<HTMLDivElement>();
  const {
    refs: { setReference, setFloating },
    floatingStyles,
    context,
    placement: side,
  } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(() => px('--space-2')),
      flip({ padding: px('--space-2') }),
      shift({ padding: px('--space-2') }),
    ],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context),
    useRole(context, { role: 'dialog' }),
  ]);
  const { isMounted, status } = useTransitionStatus(context, {
    duration: { open: ms('--dur-expand'), close: ms('--dur-collapse') },
  });

  if (!isValidElement(trigger)) return null;
  const button = cloneElement(trigger, {
    ref: mergeRefs(trigger.props.ref, setReference as Ref<HTMLElement>),
    ...getReferenceProps(),
  } as Record<string, unknown>);
  const close = () => setOpen(false);
  const [s, align] = side.split('-');

  return (
    <>
      {button}
      {isMounted && (
        <FloatingPortal key={portalRootKey(portalRoot)} root={portalRoot}>
          <FloatingFocusManager context={context} modal={false}>
            <div
              ref={mergeRefs(setFloating, focusGuard)}
              style={floatingStyles}
              className={cx('m-overlay', 'm-popover', className)}
              {...dataApi({ density, motion })}
              data-status={status}
              data-side={s}
              data-align={align}
              aria-labelledby={title != null ? titleId : undefined}
              aria-label={title == null ? label : undefined}
              {...getFloatingProps()}
            >
              <div className="m-popover-head">
                {title != null && (
                  <h2 id={titleId} className="m-popover-title">
                    {title}
                  </h2>
                )}
                <IconButton
                  icon="x"
                  label={closeLabel}
                  size="sm"
                  variant="ghost"
                  tooltip={false}
                  className="m-popover-close"
                  onClick={close}
                />
              </div>
              <div className="m-popover-body">{typeof children === 'function' ? children(close) : children}</div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}
