import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type Ref, type RefObject } from 'react';
import { joinFolder } from '../../../motion/folderJoin';
import { useFlipIndicator } from '../../../motion/useFlipIndicator';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import { Menu } from '../../02-molecules/02.05-Menu/Menu';
import '../../../styles/folder.css';
import './Topbar.css';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: IconSource;
  disabled?: boolean;
}

export interface TopbarProps extends Pick<DataApi, 'density' | 'motion'> {
  /**
   * folder: a rail of links where the current one is a raised folder tab joined to the content
   * below (inverse fillets), Flip-moved. pill: a floating, fully rounded bar with a hover
   * indicator sliding between links and an inverse CTA pill.
   */
  variant?: 'folder' | 'pill';
  /** Accessible name of the <nav>. */
  label: string;
  /** Start: logo / product. In folder, an icon link (compass); in pill, a circular logo button. */
  brand: { label: string; href: string; icon?: IconSource; logo?: ReactNode };
  items: NavItem[];
  /** Id of the current page: aria-current="page" + indicator. */
  current?: string;
  /** Client-side routing hook. Called with the click event (links) or without it (compact menu). */
  onNavigate?: (id: string, e?: MouseEvent<HTMLAnchorElement>) => void;
  /** Folder: links after a vertical divider (final group). */
  endItems?: NavItem[];
  /** Pill: inverse CTA at the end (e.g. the e-mail address). */
  cta?: { label: string; href: string; icon?: IconSource };
  /** Account area at the far end ("+ Crear", AccountMenu). */
  actions?: ReactNode;
  /**
   * Folder: the content panel the current tab joins (below the bar). The links start at the panel's
   * start edge and the tab's fillets share the panel's corners (folderJoin), all from live geometry,
   * so it composes with a sidebar beside the panel, in LTR and RTL.
   */
  joinTo?: RefObject<HTMLElement | null>;
  /** Label of the menu button shown when the bar is too narrow for the links. */
  menuLabel?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
}

/**
 * Topbar (D3 nav bar): a <header> with a labelled <nav> of links (C5.4: navigation is links with
 * aria-current, not tabs). The current page is always marked (indicator + weight + aria-current).
 * When the bar is narrow (container query) the links fold into a Menu button; wide screens keep
 * every link visible (C5.8). No links: the nav is omitted (no empty list, no menu that opens nothing).
 * Motion: Flip for the folder tab, CSS for the pill hover indicator.
 */
export function Topbar({
  variant = 'folder',
  label,
  brand,
  items,
  current,
  onNavigate,
  endItems = [],
  cta,
  actions,
  joinTo,
  menuLabel: menuLabelProp,
  density,
  motion,
  className,
  ref,
}: TopbarProps) {
  const { t } = useLocale();
  const menuLabel = menuLabelProp ?? t('topbar.menu');
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const hover = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const join = (animate: boolean) => variant === 'folder' && joinTo && joinFolder(bar.current, joinTo.current, animate);
  const replace = useFlipIndicator(list, bar, '[aria-current="page"]', current, 'x', join);

  // Align the first link with the panel's start edge, and follow the panel while it moves
  // (e.g. a sidebar collapsing beside it): measured, never a fixed offset.
  // Passive effect: the panel is usually a later sibling, its ref is attached after our layout effects.
  useEffect(() => {
    const track = list.current;
    const panel = joinTo?.current;
    const nav = track?.parentElement;
    if (variant !== 'folder' || !track || !panel || !nav || typeof ResizeObserver === 'undefined') return;
    const align = () => {
      const rtl = getComputedStyle(nav).direction === 'rtl';
      const n = nav.getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      track.style.marginInlineStart = `${Math.max(0, rtl ? n.right - p.right : p.left - n.left)}px`;
      replace();
    };
    align();
    const ro = new ResizeObserver(align);
    ro.observe(panel);
    ro.observe(nav);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refs and layout only
  }, [variant, joinTo]);

  // Pill hover indicator: geometry written to the DOM, CSS transitions move it (B3: CSS first).
  const point = (el: HTMLElement | null, id: string | null) => {
    const h = hover.current;
    setHovered(id);
    if (!h || !el) return;
    h.style.setProperty('--hov-x', `${el.offsetLeft}px`);
    h.style.setProperty('--hov-w', `${el.offsetWidth}px`);
  };

  const link = (it: NavItem) => (
    <li key={it.id}>
      <a
        href={it.disabled ? undefined : it.href}
        aria-current={it.id === current ? 'page' : undefined}
        aria-disabled={it.disabled || undefined}
        data-hovered={hovered === it.id || undefined}
        className="m-topbar-link m-focus"
        onClick={(e) => {
          if (it.disabled) return e.preventDefault();
          onNavigate?.(it.id, e);
        }}
        onPointerEnter={(e) => variant === 'pill' && !it.disabled && point(e.currentTarget, it.id)}
        onFocus={(e) => variant === 'pill' && point(e.currentTarget, it.id)}
      >
        {it.icon && <Icon name={it.icon} size="sm" />}
        <span className="m-topbar-text" data-text={it.label}>
          {it.label}
        </span>
      </a>
    </li>
  );

  const all = [...items, ...endItems];
  return (
    <header ref={ref} className={cx('m-topbar', className)} data-variant={variant} {...dataApi({ density, motion })}>
      <div className="m-topbar-inner">
        <a href={brand.href} className="m-topbar-brand m-focus" aria-label={brand.label}>
          {brand.logo ?? <Icon name={brand.icon ?? 'compass'} size="md" />}
        </a>
        {all.length > 0 && (
          <nav aria-label={label} className="m-topbar-nav">
            <div
              ref={list}
              className="m-topbar-track"
              onPointerLeave={() => setHovered(null)}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHovered(null)}
              data-hovering={hovered != null || undefined}
            >
              <ul className="m-topbar-links">
                {items.map(link)}
                {endItems.length > 0 && <li className="m-topbar-divider" aria-hidden="true" />}
                {endItems.map(link)}
              </ul>
              <span
                ref={bar}
                className={cx('m-topbar-current', variant === 'folder' && 'm-folder-shape')}
                aria-hidden="true"
              />
              {variant === 'pill' && <span ref={hover} className="m-topbar-hover" aria-hidden="true" />}
            </div>
            <div className="m-topbar-compact">
              <Menu
                placement="bottom-start"
                label={label}
                trigger={<IconButton icon="menu" label={menuLabel} variant="ghost" />}
                items={all.map((it) => ({
                  id: it.id,
                  label: it.label,
                  icon: it.icon,
                  disabled: it.disabled,
                  current: it.id === current,
                  onSelect: () => (onNavigate ? onNavigate(it.id) : window.location.assign(it.href)),
                }))}
              />
            </div>
          </nav>
        )}
        {(cta || actions) && (
          <div className="m-topbar-end">
            {cta && (
              <a href={cta.href} className="m-topbar-cta m-focus" aria-label={cta.label}>
                {cta.icon && <Icon name={cta.icon} size="sm" />}
                <span>{cta.label}</span>
              </a>
            )}
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
