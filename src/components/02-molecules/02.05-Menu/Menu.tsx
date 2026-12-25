import { ScrollMeter } from '../../01-atoms/01.26-ScrollMeter/ScrollMeter';
import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingList,
  FloatingNode,
  FloatingPortal,
  FloatingTree,
  offset,
  safePolygon,
  shift,
  size as sizeMw,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useFloatingTree,
  useHover,
  useInteractions,
  useListItem,
  useListNavigation,
  useMergeRefs,
  useRole,
  useTransitionStatus,
  useTypeahead,
  type Placement,
} from '@floating-ui/react';
import {
  cloneElement,
  createContext,
  isValidElement,
  use,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { ms, px } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import { Kbd } from '../../01-atoms/01.19-Kbd/Kbd';
import { portalRootKey, usePortalRoot, type PortalContainer } from '../../../provider/portalContext';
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
  /** Current location / active choice: highlight + a bar on the inline-start edge, aria-current. */
  current?: boolean;
  /** In a `selection` group: checked state (menuitemradio / menuitemcheckbox). */
  checked?: boolean;
  /** Submenu: → / Enter / Space open it, ← or Escape close it (U7: safe polygon on hover). */
  items?: MenuEntry[];
  onSelect?: () => void;
  /** Renders the item as a link to this URL instead of a button (ignored when renderLink is set). */
  href?: string;
  /**
   * Renders the item as a custom link (e.g. a router link). Receives the item props (role,
   * className, ref, keyboard and pointer handlers) to spread on the link element, and the label
   * content to render inside it.
   */
  renderLink?: (props: MenuItemLinkProps, children: ReactNode) => ReactNode;
}

export interface MenuItemLinkProps {
  role: 'menuitem';
  tabIndex: number;
  className: string;
  ref: Ref<HTMLElement>;
  [key: string]: unknown;
}
export interface MenuSeparator {
  type: 'separator';
  id: string;
}
export interface MenuGroup {
  type: 'group';
  id: string;
  /** Visible group heading; also the group's name. */
  label: string;
  /** single → menuitemradio, multiple → menuitemcheckbox. */
  selection?: 'single' | 'multiple';
  items: MenuAction[];
}
export type MenuEntry = MenuAction | MenuSeparator | MenuGroup;

export interface MenuProps extends Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** The menu button (a Button, IconButton, Avatar button…). Gets aria-haspopup / aria-expanded. */
  trigger: ReactElement<{ ref?: Ref<HTMLElement> }>;
  items: MenuEntry[];
  /** Accessible name of the menu. Default: the trigger's name. */
  label?: string;
  placement?: Placement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** Portal container for this overlay only. Overrides `PortalProvider` / `MaestroProvider portalContainer`. */
  portalContainer?: PortalContainer;
}

interface Ctx {
  activeIndex: number | null;
  rtl: boolean;
  /** Resolved portal root shared by the root menu and its submenus (#101). */
  portalRoot: HTMLElement | undefined;
  getItemProps: (p?: HTMLProps<HTMLElement>) => Record<string, unknown>;
}
const MenuCtx = createContext<Ctx>({ activeIndex: null, rtl: false, portalRoot: undefined, getItemProps: () => ({}) });

/**
 * Menu (D2, APG menu button). Enter / Space / ↓ open on the first item, ↑ on the last;
 * ↑ ↓ Home End move, letters jump (typeahead), Enter selects. Submenus: → opens (← in RTL),
 * ← / Escape close and return to the parent item; hover uses a safe polygon (U7).
 * Groups with headings, separators, a current item (bar + highlight, aria-current) and
 * radio/checkbox groups. Grows from its trigger (M11), closes faster (M18).
 */
export function Menu(props: MenuProps) {
  const parentId = useFloatingParentNodeId();
  if (parentId === null) {
    return (
      <FloatingTree>
        <MenuPanel {...props} />
      </FloatingTree>
    );
  }
  return <MenuPanel {...props} />;
}

interface PanelProps extends Omit<MenuProps, 'trigger'> {
  trigger?: MenuProps['trigger'];
  /** Nested: the parent item that opens this submenu. */
  parentItem?: MenuAction;
}

function MenuPanel({
  trigger,
  parentItem,
  items,
  label,
  placement = 'bottom-start',
  open: openProp,
  onOpenChange,
  size,
  density,
  motion,
  className,
  portalContainer,
}: PanelProps) {
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const [active, setActive] = useState<number | null>(null);
  const [rootRtl, setRtl] = useState(false);
  const elements = useRef<Array<HTMLElement | null>>([]);
  const labels = useRef<Array<string | null>>([]);
  const parent = use(MenuCtx);
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();
  const nested = parentItem != null;
  const ownPortalRoot = usePortalRoot(portalContainer);
  // Submenus portal where their root menu does, so the whole tree shares one container.
  const portalRoot = nested ? parent.portalRoot : ownPortalRoot;
  // Direction is read from the root trigger when it opens and shared down the tree, so a
  // submenu already knows which arrow opens it.
  const rtl = nested ? parent.rtl : rootRtl;
  const item = useListItem({ label: nested && !parentItem.disabled ? parentItem.label : null });

  const {
    refs: { setReference, setFloating },
    elements: els,
    floatingStyles,
    context,
    placement: side,
  } = useFloating({
    nodeId,
    open,
    onOpenChange: (next) => {
      if (next && !nested) {
        const ref = els.domReference as Element | null;
        setRtl(ref ? getComputedStyle(ref).direction === 'rtl' : false);
      }
      setOpen(next);
    },
    placement: nested ? (rtl ? 'left-start' : 'right-start') : placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(nested ? { mainAxis: 0, alignmentAxis: -px('--space-1') - 1 } : () => px('--space-1')),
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

  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    useHover(context, { enabled: nested, delay: { open: 75 }, handleClose: safePolygon({ blockPointerEvents: true }) }),
    useClick(context, { toggle: !nested, ignoreMouse: nested }),
    useRole(context, { role: 'menu' }),
    useDismiss(context, { bubbles: { escapeKey: false, outsidePress: true } }),
    useListNavigation(context, {
      listRef: elements,
      activeIndex: active,
      nested,
      onNavigate: setActive,
      loop: true,
      rtl,
    }),
    useTypeahead(context, { listRef: labels, activeIndex: active, onMatch: open ? setActive : undefined }),
  ]);
  const { isMounted, status } = useTransitionStatus(context, {
    duration: { open: ms('--dur-expand'), close: ms('--dur-collapse') },
  });

  // Selecting anywhere closes the whole tree; opening a submenu closes its siblings.
  useEffect(() => {
    if (!tree) return;
    const onClick = () => setOpen(false);
    const onSub = (e: { nodeId: string; parentId: string | null }) => {
      if (e.nodeId !== nodeId && e.parentId === tree.nodesRef.current.find((n) => n.id === nodeId)?.parentId)
        setOpen(false);
    };
    tree.events.on('click', onClick);
    tree.events.on('menuopen', onSub);
    return () => {
      tree.events.off('click', onClick);
      tree.events.off('menuopen', onSub);
    };
  });
  useEffect(() => {
    if (open && tree)
      tree.events.emit('menuopen', {
        nodeId,
        parentId: tree.nodesRef.current.find((n) => n.id === nodeId)?.parentId ?? null,
      });
  }, [open, tree, nodeId]);

  const itemRef = useMergeRefs([setReference, item.ref]);

  let opener: ReactElement | null = null;
  if (nested) {
    const highlighted = parent.activeIndex === item.index;
    opener = (
      <button
        type="button"
        ref={itemRef}
        role="menuitem"
        tabIndex={highlighted ? 0 : -1}
        aria-disabled={parentItem.disabled || undefined}
        data-active={highlighted || undefined}
        data-open={open || undefined}
        className="m-menu-item"
        {...getReferenceProps(parent.getItemProps())}
      >
        <ItemBody item={parentItem} submenu />
      </button>
    );
  } else if (isValidElement(trigger)) {
    opener = cloneElement(trigger, {
      ref: mergeRefs(trigger.props.ref, setReference as Ref<HTMLElement>),
      ...getReferenceProps(),
    } as Record<string, unknown>);
  }

  const [s, align] = side.split('-');
  return (
    <FloatingNode id={nodeId}>
      {opener}
      <MenuCtx value={{ activeIndex: active, rtl, portalRoot, getItemProps }}>
        <FloatingList elementsRef={elements} labelsRef={labels}>
          {isMounted && (
            <FloatingPortal key={portalRootKey(portalRoot)} preserveTabOrder={!nested} root={portalRoot}>
              <FloatingFocusManager
                context={context}
                modal={false}
                initialFocus={nested ? -1 : 0}
                returnFocus={!nested}
              >
                <div
                  ref={setFloating}
                  style={floatingStyles}
                  className={cx('m-overlay', 'm-menu', className)}
                  {...dataApi({ size, density, motion })}
                  data-status={status}
                  data-side={s}
                  data-align={align}
                  data-nested={nested || undefined}
                  aria-label={nested ? parentItem.label : label}
                  {...getFloatingProps()}
                >
                  <ScrollMeter />
                  <Entries items={items} />
                </div>
              </FloatingFocusManager>
            </FloatingPortal>
          )}
        </FloatingList>
      </MenuCtx>
    </FloatingNode>
  );
}

function Entries({ items, selection }: { items: MenuEntry[]; selection?: MenuGroup['selection'] }) {
  return items.map((it) => {
    if (it.type === 'separator') return <div key={it.id} role="separator" className="m-menu-separator" />;
    if (it.type === 'group') return <Group key={it.id} group={it} />;
    if (it.items?.length) return <MenuPanel key={it.id} parentItem={it} items={it.items} />;
    return <Item key={it.id} item={it} selection={selection} />;
  });
}

function Group({ group }: { group: MenuGroup }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="m-menu-group">
      <div id={id} role="presentation" className="m-menu-group-label">
        {group.label}
      </div>
      <Entries items={group.items} selection={group.selection} />
    </div>
  );
}

function Item({ item, selection }: { item: MenuAction; selection?: MenuGroup['selection'] }) {
  const menu = use(MenuCtx);
  const tree = useFloatingTree();
  const { ref, index } = useListItem({ label: item.disabled ? null : item.label });
  const highlighted = menu.activeIndex === index;
  const role = selection === 'single' ? 'menuitemradio' : selection === 'multiple' ? 'menuitemcheckbox' : 'menuitem';
  const linkProps = {
    ref,
    role: 'menuitem' as const,
    tabIndex: highlighted ? 0 : -1,
    'aria-disabled': item.disabled || undefined,
    'aria-current': item.current ? 'page' : undefined,
    'data-tone': item.tone,
    'data-active': highlighted || undefined,
    className: 'm-menu-item',
    ...menu.getItemProps({
      onClick(event) {
        // aria-disabled links still follow their href unless the activation is cancelled (#162).
        if (item.disabled) {
          event.preventDefault();
          return;
        }
        item.onSelect?.();
        tree?.events.emit('click');
      },
    }),
  };
  if (!selection && (item.renderLink || item.href != null)) {
    const content = <ItemBody item={item} />;
    if (item.renderLink) return <>{item.renderLink(linkProps as unknown as MenuItemLinkProps, content)}</>;
    return (
      <a href={item.href} {...(linkProps as HTMLProps<HTMLAnchorElement>)} ref={ref as Ref<HTMLAnchorElement>}>
        {content}
      </a>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      role={role}
      tabIndex={highlighted ? 0 : -1}
      aria-checked={selection ? !!item.checked : undefined}
      aria-current={item.current ? 'page' : undefined}
      aria-disabled={item.disabled || undefined}
      data-tone={item.tone}
      data-active={highlighted || undefined}
      className="m-menu-item"
      {...menu.getItemProps({
        onClick() {
          if (item.disabled) return;
          item.onSelect?.();
          tree?.events.emit('click');
        },
      })}
    >
      <ItemBody item={item} checkable={!!selection} />
    </button>
  );
}

function ItemBody({ item, submenu, checkable }: { item: MenuAction; submenu?: boolean; checkable?: boolean }) {
  const lead = checkable ? (item.checked ? 'check' : undefined) : item.icon;
  return (
    <>
      {lead ? (
        <Icon name={lead} size="sm" className="m-menu-icon" />
      ) : (
        <span className="m-menu-icon" aria-hidden="true" />
      )}
      <span className="m-menu-label">{item.label}</span>
      {item.shortcut && (
        <span className="m-menu-shortcut" aria-hidden="true">
          <Kbd keys={item.shortcut} size="sm" />
        </span>
      )}
      {submenu && <Icon name="chevron-right" size="sm" className="m-menu-chevron" />}
    </>
  );
}
