import {
  autoUpdate, flip, FloatingFocusManager, FloatingPortal, offset, shift, size as sizeMw,
  useClick, useDismiss, useFloating, useInteractions, useListNavigation, useRole,
  useTransitionStatus, useTypeahead, type Placement,
} from '@floating-ui/react';
import {
  cloneElement, isValidElement, useLayoutEffect, useRef, useState,
  type ReactElement, type Ref,
} from 'react';
import type { IconSource } from '../../01-atoms/01.22-Icon/Icon';
import { ms, px } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { Kbd } from '../../01-atoms/01.19-Kbd/Kbd';
import '../../../styles/overlay.css';
import './Menu.css';

export interface MenuAction {
  type?: 'item';
  id: string;
  label: string;
  icon?: IconSource;
  /** Keys shown on the right, e.g. ['mod', 'D'] (Kbd). Decorative: the item's name stays the label. */
  shortcut?: string[];
  tone?: 'danger';
  disabled?: boolean;
  onSelect?: () => void;
}
export interface MenuSeparator {
  type: 'separator';
  id: string;
}
export type MenuEntry = MenuAction | MenuSeparator;

export interface MenuProps extends Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** The menu button (a Button or IconButton). Gets aria-haspopup / aria-expanded. */
  trigger: ReactElement<{ ref?: Ref<HTMLElement> }>;
  items: MenuEntry[];
  /** Accessible name of the menu. Default: the trigger's name (aria-labelledby). */
  label?: string;
  placement?: Placement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * Menu (D2, APG menu button). Enter / Space / ↓ open on the first item, ↑ on the last;
 * ↑ ↓ Home End move, letters jump (typeahead), Enter selects, Escape closes and returns focus
 * to the button, Tab closes. Grows from its trigger (M11), closes faster (M18).
 */
export function Menu({ trigger, items, label, placement = 'bottom-start', open: openProp, onOpenChange, size, density, motion, className }: MenuProps) {
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const [active, setActive] = useState<number | null>(null);
  const elements = useRef<Array<HTMLElement | null>>([]);
  const labels = useRef<Array<string | null>>([]);

  const { refs: { setReference, setFloating }, floatingStyles, context, placement: side } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(() => px('--space-1')),
      flip({ padding: px('--space-2') }),
      shift({ padding: px('--space-2') }),
      sizeMw({
        padding: px('--space-2'),
        apply({ availableHeight, elements: el }) {
          el.floating.style.maxBlockSize = `${Math.max(160, availableHeight)}px`;
        },
      }),
    ],
  });

  const actions = items.map((it) => (it.type === 'separator' ? null : it));
  useLayoutEffect(() => {
    labels.current = actions.map((a) => (a && !a.disabled ? a.label : null));
  });
  const disabledIndices = actions.flatMap((a, i) => (!a || a.disabled ? [i] : []));
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    useClick(context),
    useDismiss(context),
    useRole(context, { role: 'menu' }),
    useListNavigation(context, { listRef: elements, activeIndex: active, onNavigate: setActive, loop: true, disabledIndices }),
    useTypeahead(context, { listRef: labels, activeIndex: active, onMatch: open ? setActive : undefined }),
  ]);
  const { isMounted, status } = useTransitionStatus(context, {
    duration: { open: ms('--dur-base'), close: ms('--dur-fast') },
  });

  if (!isValidElement(trigger)) return null;
  const button = cloneElement(trigger, {
    ref: mergeRefs(trigger.props.ref, setReference as Ref<HTMLElement>),
    ...getReferenceProps(),
  } as Record<string, unknown>);

  const [s, align] = side.split('-');
  return (
    <>
      {button}
      {isMounted && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false} initialFocus={0}>
            <div
              ref={setFloating}
              style={floatingStyles}
              className={cx('m-overlay', 'm-menu', className)}
              {...dataApi({ size, density, motion })}
              data-status={status}
              data-side={s}
              data-align={align}
              aria-label={label}
              {...getFloatingProps()}
            >
                {items.map((it, i) =>
                  it.type === 'separator' ? (
                    <div key={it.id} role="separator" className="m-menu-separator" />
                  ) : (
                    <MenuItem
                      key={it.id}
                      item={it}
                      active={active === i}
                      register={(n) => {
                        elements.current[i] = n;
                      }}
                      props={getItemProps({
                        onClick() {
                          if (it.disabled) return;
                          it.onSelect?.();
                          setOpen(false);
                        },
                      })}
                    />
                  ),
                )}
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}

function MenuItem({ item, active, register, props }: { item: MenuAction; active: boolean; register: (n: HTMLButtonElement | null) => void; props: Record<string, unknown> }) {
  return (
    <button
      {...props}
      ref={register}
      type="button"
      role="menuitem"
      tabIndex={active ? 0 : -1}
      aria-disabled={item.disabled || undefined}
      data-tone={item.tone}
      data-active={active || undefined}
      className="m-menu-item"
    >
      {item.icon ? <Icon name={item.icon} size="sm" className="m-menu-icon" /> : <span className="m-menu-icon" aria-hidden="true" />}
      <span className="m-menu-label">{item.label}</span>
      {item.shortcut && (
        <span className="m-menu-shortcut" aria-hidden="true">
          <Kbd keys={item.shortcut} size="sm" />
        </span>
      )}
    </button>
  );
}
