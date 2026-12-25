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
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { ms } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { useInitialFocusGuard } from '../../../hooks/useInitialFocusGuard';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { Surface } from '../../01-atoms/01.23-Surface/Surface';
import { portalRootKey, usePortalRoot, type PortalContainer } from '../../../provider/portalContext';
import './Dialog.css';

export interface DialogProps extends Pick<DataApi, 'density' | 'motion'> {
  /** Optional opener. It also gives the dialog its origin (grows from it, M11) and gets focus back. */
  trigger?: ReactElement<{ ref?: Ref<HTMLElement>; onClick?: (e: unknown) => void }>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Names the decision (V5): "¿Eliminar el proyecto?" */
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode | ((close: () => void) => ReactNode);
  /** Actions row (e.g. Cancel + the named primary action). Receives `close`. */
  footer?: ReactNode | ((close: () => void) => ReactNode);
  /** danger: alertdialog + danger zone band (E2) for irreversible decisions. */
  tone?: 'neutral' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  /** Scrim click closes. Turn off when the dialog holds unsaved work (U10). Escape always closes. */
  dismissible?: boolean;
  closeLabel?: string;
  className?: string;
  /** Portal container for this overlay only. Overrides `PortalProvider` / `MaestroProvider portalContainer`. */
  portalContainer?: PortalContainer;
}

/**
 * Dialog (D3, C6, U10). A decision that blocks the task: scrim, scroll lock, background inert,
 * focus moves in and is trapped, Escape closes, focus returns to the trigger. Grows from its
 * trigger (M11) and closes faster than it opens (M18); without motion it only fades.
 */
export function Dialog({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  title,
  description,
  children,
  footer,
  tone = 'neutral',
  size = 'md',
  dismissible = true,
  closeLabel: closeLabelProp,
  density,
  motion,
  className,
  portalContainer,
}: DialogProps) {
  const portalRoot = usePortalRoot(portalContainer);
  const { t } = useLocale();
  const closeLabel = closeLabelProp ?? t('common.close');
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const close = () => setOpen(false);
  const titleId = useId();
  const descId = useId();
  const panel = useRef<HTMLDivElement>(null);
  // Do not let the delayed initial focus pull focus off a control that already has it (#181).
  const focusGuard = useInitialFocusGuard<HTMLDivElement>();
  const {
    refs: { setReference, setFloating },
    elements,
    context,
  } = useFloating({ open, onOpenChange: setOpen });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useDismiss(context, { outsidePress: dismissible, outsidePressEvent: 'mousedown' }),
    useRole(context, { role: tone === 'danger' ? 'alertdialog' : 'dialog' }),
  ]);
  const { isMounted, status } = useTransitionStatus(context, {
    duration: { open: ms('--dur-expand'), close: ms('--dur-collapse') },
  });

  // M11: scale from the trigger. The origin is the trigger's centre in the panel's own box.
  useLayoutEffect(() => {
    const el = panel.current;
    const from = elements.domReference;
    if (!el || status !== 'initial') return;
    if (!from) {
      el.style.removeProperty('--dialog-origin');
      return;
    }
    const a = from.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    el.style.setProperty('--dialog-origin', `${a.left + a.width / 2 - b.left}px ${a.top + a.height / 2 - b.top}px`);
  }, [status, elements.domReference]);

  const opener =
    trigger && isValidElement(trigger)
      ? cloneElement(trigger, {
          ref: mergeRefs(trigger.props.ref, setReference as Ref<HTMLElement>),
          ...getReferenceProps({ onClick: () => setOpen(true) }),
          'aria-haspopup': 'dialog',
        } as Record<string, unknown>)
      : null;
  const run = (n: ReactNode | ((c: () => void) => ReactNode)) => (typeof n === 'function' ? n(close) : n);

  return (
    <>
      {opener}
      {isMounted && (
        <FloatingPortal key={portalRootKey(portalRoot)} root={portalRoot}>
          <FloatingOverlay lockScroll className="m-dialog-scrim" data-status={status} {...dataApi({ motion })}>
            <FloatingFocusManager context={context} modal outsideElementsInert>
              <Surface
                ref={mergeRefs(setFloating, panel, focusGuard)}
                variant="raised"
                padding="lg"
                danger={tone === 'danger' ? 'band' : undefined}
                className={cx('m-dialog', className)}
                density={density}
                data-status={status}
                data-size={size}
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={description != null ? descId : undefined}
                {...getFloatingProps()}
              >
                <ScrollMeter />
                <header className="m-dialog-head">
                  <h2 id={titleId} className="m-dialog-title">
                    {tone === 'danger' && <Icon name="warning" size="md" className="m-dialog-title-icon" />}
                    <span>{title}</span>
                  </h2>
                </header>
                {description != null && (
                  <p id={descId} className="m-dialog-description">
                    {description}
                  </p>
                )}
                {children != null && <div className="m-dialog-body">{run(children)}</div>}
                {footer != null && <footer className="m-dialog-footer">{run(footer)}</footer>}
                {/* Last in the DOM, top-end on screen: focus lands on the first real control
                    (or Cancel in a danger dialog) instead of the close button (C6). */}
                <IconButton
                  icon="x"
                  label={closeLabel}
                  size="sm"
                  variant="ghost"
                  tooltip={false}
                  className="m-dialog-close"
                  onClick={close}
                />
              </Surface>
            </FloatingFocusManager>
          </FloatingOverlay>
        </FloatingPortal>
      )}
    </>
  );
}
