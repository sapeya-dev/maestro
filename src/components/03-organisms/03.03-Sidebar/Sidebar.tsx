import { useId, useRef, useState, type MouseEvent, type ReactNode, type Ref } from 'react';
import { useFlipIndicator } from '../../../motion/useFlipIndicator';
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
  className?: string;
  ref?: Ref<HTMLElement>;
}

const read = (key: string | null | undefined, fallback: boolean) => {
  if (!key || typeof localStorage === 'undefined') return fallback;
  const v = localStorage.getItem(key);
  return v === null ? fallback : v === 'collapsed';
};

/**
 * Sidebar (D3 nav bar / sidebar): a labelled <nav> of links, current page marked (aria-current,
 * indicator, weight), collapsible to an icon rail whose labels become tooltips, with the state
 * remembered. Sections can fold (Accordion, native <details>). Width animates with CSS; the
 * folder tab moves with Flip; reduced motion jumps.
 */
export function Sidebar({
  label, sections, current, onNavigate, variant = 'bar', header, footer, collapsible = true,
  collapsed: collapsedProp, defaultCollapsed = false, onCollapsedChange, storageKey = 'maestro.sidebar',
  density, motion, className, ref,
}: SidebarProps) {
  const id = useId();
  const [inner, setInner] = useState(() => read(storageKey, defaultCollapsed));
  const collapsed = collapsedProp ?? inner;
  const setCollapsed = (next: boolean) => {
    if (collapsedProp === undefined) setInner(next);
    if (storageKey && typeof localStorage !== 'undefined') localStorage.setItem(storageKey, next ? 'collapsed' : 'expanded');
    onCollapsedChange?.(next);
  };

  const body = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [openSections, setOpenSections] = useState(() => new Set(sections.filter((s) => s.defaultOpen !== false).map((s) => s.id)));
  // Re-place when the current item, the rail or a folded section changes what is visible.
  useFlipIndicator(body, bar, '[aria-current="page"]', `${current}|${collapsed}|${[...openSections].join()}`, 'y');

  const link = (it: SidebarItem) => {
    const a = (
      <a
        href={it.disabled ? undefined : it.href}
        aria-current={it.id === current ? 'page' : undefined}
        aria-disabled={it.disabled || undefined}
        className="m-sidebar-link m-focus"
        onClick={(e) => {
          if (it.disabled) return e.preventDefault();
          onNavigate?.(it.id, e);
        }}
      >
        <Icon name={it.icon} size="md" className="m-sidebar-icon" />
        <span className="m-sidebar-text" data-text={it.label}>{it.label}</span>
        {it.end != null && <span className="m-sidebar-end">{it.end}</span>}
      </a>
    );
    return (
      <li key={it.id}>
        {collapsed && !it.disabled ? (
          <Tooltip content={it.label} placement="right" describe={false}>{a}</Tooltip>
        ) : a}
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
            label={collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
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
        {sections.map((s) =>
          s.label && s.collapsible && !collapsed ? (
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
              items={[{ id: s.id, title: s.label, content: list(s) }]}
            />
          ) : (
            <section key={s.id} className="m-sidebar-section" aria-labelledby={s.label && !collapsed ? `${id}-${s.id}` : undefined}>
              {s.label && !collapsed && <h2 id={`${id}-${s.id}`} className="m-sidebar-heading">{s.label}</h2>}
              {list(s)}
            </section>
          ),
        )}
        <span ref={bar} className={cx('m-sidebar-current', variant === 'folder' && 'm-folder-shape')} data-orient="vertical" aria-hidden="true" />
      </div>
      {footer && <div className="m-sidebar-footer">{footer}</div>}
    </nav>
  );
}
