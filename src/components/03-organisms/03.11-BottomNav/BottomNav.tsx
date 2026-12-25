import { useEffect, useRef, useState, type FocusEvent, type Ref } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import './BottomNav.css';

const MAX_ITEMS = 5;

export interface BottomNavItem {
  id: string;
  label: string;
  icon: IconSource;
  href: string;
  badge?: number | string;
}

export interface BottomNavProps extends Pick<DataApi, 'tone' | 'density' | 'motion'> {
  /** Accessible name of the bar. */
  label: string;
  items: BottomNavItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Slide away when the page scrolls down. */
  hideOnScroll?: boolean;
  className?: string;
  ref?: Ref<HTMLElement>;
}

/**
 * Bottom nav (D3). Up to five items, each an icon and a label. The current item
 * is `aria-current` and a bar. Use it on a narrow screen. Do not use it for
 * a desktop sidebar. The shell that swaps the top bar for this one is still #51.
 */
export function BottomNav({
  label,
  items,
  value,
  defaultValue,
  onValueChange,
  hideOnScroll = false,
  tone = 'accent',
  density,
  motion = 'subtle',
  className,
  ref,
}: BottomNavProps) {
  const shown = items.slice(0, MAX_ITEMS);
  const [inner, setInner] = useState(defaultValue ?? shown[0]?.id);
  const current = value ?? inner;
  const nav = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useHideOnScroll(hideOnScroll, nav);
  // A hidden bar is translated off-screen but its links stay tabbable: bring it back when
  // focus lands inside, so keyboard focus is never left off-screen (#176).
  const revealOnFocus = (event: FocusEvent<HTMLElement>) => {
    if (hidden && event.currentTarget.contains(event.target)) setHidden(false);
  };
  useEffect(() => {
    if (items.length > MAX_ITEMS) console.warn(`BottomNav: ${items.length} items. Only ${MAX_ITEMS} are shown.`);
  }, [items.length]);
  const pick = (id: string) => {
    if (value === undefined) setInner(id);
    onValueChange?.(id);
  };
  return (
    <nav
      ref={mergeRefs(ref, nav)}
      aria-label={label}
      className={cx('m-bottom-nav', className)}
      data-hidden={hidden || undefined}
      onFocus={revealOnFocus}
      {...dataApi({ tone, density, motion })}
    >
      {shown.map((item) => (
        <a
          key={item.id}
          href={item.href}
          aria-current={item.id === current ? 'page' : undefined}
          className="m-bottom-item m-focus"
          onClick={() => pick(item.id)}
        >
          <Icon name={item.icon} />
          <span>{item.label}</span>
          {item.badge != null && item.badge !== 0 && <span className="m-bottom-badge">{item.badge}</span>}
        </a>
      ))}
    </nav>
  );
}

function useHideOnScroll(enabled: boolean, nav: { current: HTMLElement | null }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let last = window.scrollY;
    const onScroll = () => {
      const next = window.scrollY;
      const down = next > last && next > 8;
      // Keep the bar visible while it holds keyboard focus (#176).
      const holdsFocus = nav.current?.contains(document.activeElement) ?? false;
      setHidden(down && !holdsFocus);
      last = next;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [enabled, nav]);
  return [hidden, setHidden] as const;
}
