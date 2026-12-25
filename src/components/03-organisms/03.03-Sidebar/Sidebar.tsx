import { ScrollMeter } from '../../01-atoms/01.26-ScrollMeter/ScrollMeter';
import {
  useId,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { useFlipIndicator } from '../../../motion/useFlipIndicator';
import { joinFolder } from '../../../motion/folderJoin';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { Tooltip } from '../../01-atoms/01.20-Tooltip/Tooltip';
import { Accordion } from '../../02-molecules/02.08-Accordion/Accordion';
import '../../../styles/folder.css';
import './Sidebar.css';

export interface SidebarItem {
  id: string;
  label: string;
  href: string;
  icon: IconSource;
  /** Trailing count/badge (hidden in the rail). */
  end?: ReactNode;
  disabled?: boolean;
}
export interface SidebarSection {
  id: string;
  /** Visible heading. Without it the section is a plain list. */
  label?: string;
  /** Fold the section with an Accordion (needs a label). */
  collapsible?: boolean;
  defaultOpen?: boolean;
  items: SidebarItem[];
}

export interface SidebarProps extends Pick<DataApi, 'density' | 'motion'> {
  /** Accessible name of the <nav>. */
  label: string;
  sections: SidebarSection[];
  current?: string;
  onNavigate?: (id: string, e: MouseEvent<HTMLAnchorElement>) => void;
  /**
   * folder: the current item is a folder tab joined to the content at the inline end (inverse
   * fillets above and below), Flip-moved. bar: rounded highlight + a bar on the inline-start edge.
   */
  variant?: 'folder' | 'bar';
  /** Top slot (product, workspace switcher). */
  header?: ReactNode;
  /** Bottom slot (AccountMenu). */
  footer?: ReactNode;
  /** Show the collapse button. Default true. */
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** localStorage key that remembers the collapsed state (D3). Default "maestro.sidebar". null = do not remember. */
  storageKey?: string | null;
  /**
   * Media query under which the sidebar becomes the rail on its own (not remembered). The toggle
   * still expands it there for the moment. Default "(max-width: 48rem)"; null = never.
   */
  collapseQuery?: string | null;
  /** Folder: the content panel the current item joins (beside the bar); corners shared via folderJoin. */
  joinTo?: RefObject<HTMLElement | null>;
  className?: string;
  ref?: Ref<HTMLElement>;
}

const noSubscription = () => () => {};
const serverSnapshot = () => null;

/**
 * Sidebar (D3 nav bar / sidebar): a labelled <nav> of links, current page marked (aria-current,
 * indicator, weight), collapsible to an icon rail whose labels become tooltips, with the state
 * remembered. Sections can fold (Accordion, native <details>). Width animates with CSS; the
 * folder tab moves with Flip; reduced motion jumps.
 */
export function Sidebar({
  label,
  sections,
  current,
  onNavigate,
  variant = 'bar',
  header,
  footer,
  collapsible = true,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  storageKey = 'maestro.sidebar',
  collapseQuery = '(max-width: 48rem)',
  joinTo,
  density,
  motion,
  className,
  ref,
}: SidebarProps) {
  const { t } = useLocale();
  const id = useId();
  // The stored state is an external store whose server snapshot is null, so hydration renders the
  // default and React then re-renders with the stored state, without losing it (#166).
  const stored = useSyncExternalStore(
    noSubscription,
    () => (storageKey && typeof localStorage !== 'undefined' ? localStorage.getItem(storageKey) : null),
    serverSnapshot,
  );
  const [innerState, setInner] = useState<boolean | null>(null);
  const inner = innerState ?? (stored === null ? defaultCollapsed : stored === 'collapsed');
  const narrow = useMediaQuery(collapseQuery ?? 'not all');
  // On narrow screens the rail is forced; opening it there is momentary (never stored).
  const [narrowOpen, setNarrowOpen] = useState<{ q: boolean; open: boolean }>({ q: narrow, open: false });
  if (narrowOpen.q !== narrow) setNarrowOpen({ q: narrow, open: false });
  const collapsed = narrow ? !narrowOpen.open : (collapsedProp ?? inner);
  const setCollapsed = (next: boolean) => {
    if (narrow) {
      setNarrowOpen({ q: narrow, open: !next });
      onCollapsedChange?.(next);
      return;
    }
    if (collapsedProp === undefined) setInner(next);
    if (storageKey && typeof localStorage !== 'undefined')
      localStorage.setItem(storageKey, next ? 'collapsed' : 'expanded');
    onCollapsedChange?.(next);
  };
  let order = 0; // reading order of rows: drives the top-to-bottom stagger when expanding

  const body = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [openSections, setOpenSections] = useState(
    () => new Set(sections.filter((s) => s.defaultOpen !== false).map((s) => s.id)),
  );
  // Re-place when the current item, the rail or a folded section changes what is visible.
  const join = (animate: boolean) => variant === 'folder' && joinTo && joinFolder(bar.current, joinTo.current, animate);
  const replace = useFlipIndicator(
    body,
    bar,
    '[aria-current="page"]',
    `${current}|${[...openSections].join()}`,
    'y',
    join,
  );
  // Passive effect: the panel is usually a later sibling, its ref is attached after our layout effects.
  useEffect(() => {
    const panel = joinTo?.current;
    if (!panel || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => replace());
    ro.observe(panel);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refs and layout only
  }, [joinTo]);

  const link = (it: SidebarItem) => {
    const i = order++;
    const a = (
      <a
        href={it.disabled ? undefined : it.href}
        aria-current={it.id === current ? 'page' : undefined}
        aria-disabled={it.disabled || undefined}
        className="m-sidebar-link m-focus"
        style={{ '--i': i } as CSSProperties}
        onClick={(e) => {
          if (it.disabled) return e.preventDefault();
          onNavigate?.(it.id, e);
        }}
      >
        <Icon name={it.icon} size="md" className="m-sidebar-icon" />
        <span className="m-sidebar-text" data-text={it.label}>
          {it.label}
        </span>
        {it.end != null && <span className="m-sidebar-end">{it.end}</span>}
      </a>
    );
    return (
      <li key={it.id}>
        {/* Always wrapped (same element tree in both states, so the label transitions run);
            the tooltip only speaks in the rail, where the label is clipped. */}
        <Tooltip
          content={it.label}
          placement="right"
          describe={false}
          open={collapsed && !it.disabled ? undefined : false}
        >
          {a}
        </Tooltip>
      </li>
    );
  };
  const list = (s: SidebarSection) => <ul className="m-sidebar-list">{s.items.map(link)}</ul>;

  return (
    <nav
      ref={ref}
      aria-label={label}
      className={cx('m-sidebar', className)}
      data-variant={variant}
      data-collapsed={collapsed || undefined}
      {...dataApi({ density, motion })}
    >
      <div className="m-sidebar-head">
        {header && <div className="m-sidebar-header">{header}</div>}
        {collapsible && (
          <IconButton
            icon="panel-left"
            label={collapsed ? t('sidebar.expand') : t('sidebar.collapse')}
            variant="ghost"
            size="sm"
            aria-expanded={!collapsed}
            aria-controls={`${id}-body`}
            className="m-sidebar-toggle"
            onClick={() => setCollapsed(!collapsed)}
          />
        )}
      </div>
      <div ref={body} id={`${id}-body`} className="m-sidebar-body">
        <ScrollMeter />
        {sections.map((s) =>
          s.label && s.collapsible ? (
            <Accordion
              key={s.id}
              className="m-sidebar-section"
              level={2}
              size="sm"
              defaultOpen={openSections.has(s.id) ? [s.id] : []}
              onToggle={(sid, open) =>
                setOpenSections((prev) => {
                  const next = new Set(prev);
                  if (open) next.add(sid);
                  else next.delete(sid);
                  return next;
                })
              }
              style={{ '--i': order++ } as CSSProperties}
              items={[{ id: s.id, title: s.label, content: list(s) }]}
            />
          ) : (
            <section key={s.id} className="m-sidebar-section" aria-labelledby={s.label ? `${id}-${s.id}` : undefined}>
              {s.label && (
                <h2 id={`${id}-${s.id}`} className="m-sidebar-heading" style={{ '--i': order++ } as CSSProperties}>
                  {s.label}
                </h2>
              )}
              {list(s)}
            </section>
          ),
        )}
        <span
          ref={bar}
          className={cx('m-sidebar-current', variant === 'folder' && 'm-folder-shape')}
          data-orient="vertical"
          aria-hidden="true"
        />
      </div>
      {footer && <div className="m-sidebar-footer">{footer}</div>}
    </nav>
  );
}
