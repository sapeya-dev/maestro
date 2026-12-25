import { ScrollMeter } from '../../01-atoms/01.26-ScrollMeter/ScrollMeter';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { Flip, isReduced, sec } from '../../../motion/register';
import { useMotion } from '../../../motion/useMotion';
import { joinFolder } from '../../../motion/folderJoin';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import '../../../styles/folder.css';
import './Tabs.css';

interface TabsCtx {
  value: string;
  select: (v: string) => void;
  base: string;
  activation: 'auto' | 'manual';
  variant: 'line' | 'folder';
  panels: ReadonlySet<string>;
  registerPanel: (v: string) => () => void;
  registerTab: (v: string, disabled: boolean) => () => void;
}
const Ctx = createContext<TabsCtx | null>(null);
const useTabs = () => {
  const c = use(Ctx);
  if (!c) throw new Error('Tab, TabList and TabPanel must be inside <Tabs>.');
  return c;
};
const safe = (v: string) => v.replace(/[^\w-]/g, '_');

export interface TabsProps extends Omit<ComponentProps<'div'>, 'ref' | 'defaultValue' | 'onChange'>, DataApi {
  value?: string;
  defaultValue: string;
  onValueChange?: (value: string) => void;
  /** auto (default): arrows select. manual: arrows move focus, Enter/Space select (use when panels are slow). */
  activation?: 'auto' | 'manual';
  /**
   * line (default): underline indicator. folder: the selected tab is a raised folder tab joined to
   * its panel by concave fillets; Flip slides it (fillets included) between tabs.
   */
  variant?: 'line' | 'folder';
  ref?: Ref<HTMLDivElement>;
}

/**
 * Tabs (D2, APG tabs): one tab stop, ← → Home End (mirrored in RTL), panels fade, never slide
 * (V8: switching tabs does not move through space). The indicator slides between tabs with
 * GSAP Flip (B3: Flip is a GSAP job), interruptible, and jumps under reduced motion.
 */
export function Tabs({
  value,
  defaultValue,
  onValueChange,
  activation = 'auto',
  variant = 'line',
  tone,
  size,
  density,
  motion,
  className,
  children,
  ref,
  ...rest
}: TabsProps) {
  const base = useId();
  const [stored, select] = useControllableState(value, defaultValue, onValueChange);
  const [panels, setPanels] = useState<ReadonlySet<string>>(() => new Set());
  // Tabs in DOM order, so a removed selected tab can fall back to another one (#160).
  const [tabs, setTabs] = useState<ReadonlyArray<{ value: string; disabled: boolean }>>(() => []);
  const registerTab = useCallback((tabValue: string, disabled: boolean) => {
    setTabs((prev) => {
      const at = prev.findIndex((t) => t.value === tabValue);
      if (at >= 0 && prev[at]!.disabled === disabled) return prev;
      const next = prev.filter((t) => t.value !== tabValue);
      next.push({ value: tabValue, disabled });
      return next;
    });
    return () =>
      setTabs((prev) => (prev.some((t) => t.value === tabValue) ? prev.filter((t) => t.value !== tabValue) : prev));
  }, []);
  // Registration order follows mount order, which matches DOM order for tabs rendered together;
  // a tab added later is appended, which is fine for choosing a fallback.
  const missing = tabs.length > 0 && !tabs.some((t) => t.value === stored);
  const fallback = missing ? tabs.find((t) => !t.disabled)?.value : undefined;
  const current = fallback ?? stored;
  const registerPanel = useCallback((panelValue: string) => {
    setPanels((prev) => {
      if (prev.has(panelValue)) return prev;
      const next = new Set(prev);
      next.add(panelValue);
      return next;
    });
    return () => {
      setPanels((prev) => {
        if (!prev.has(panelValue)) return prev;
        const next = new Set(prev);
        next.delete(panelValue);
        return next;
      });
    };
  }, []);
  // Uncontrolled: remember the fallback so the removed tab does not come back selected later.
  // Controlled: tell the parent so it can sync its value.
  useEffect(() => {
    if (fallback === undefined) return;
    if (value === undefined) select(fallback);
    else onValueChange?.(fallback);
  }, [fallback, value, select, onValueChange]);
  return (
    <Ctx value={{ value: current, select, base, activation, variant, panels, registerPanel, registerTab }}>
      <div
        {...rest}
        ref={ref}
        className={cx('m-tabs', className)}
        data-variant={variant}
        {...dataApi({ tone, size, density, motion })}
      >
        {children}
      </div>
    </Ctx>
  );
}

export interface TabListProps extends Omit<ComponentProps<'div'>, 'ref'> {
  /** Accessible name of the tab list. */
  label: string;
  ref?: Ref<HTMLDivElement>;
}

export function TabList({ label, className, children, onKeyDown, ref, ...rest }: TabListProps) {
  const { value, select, activation, variant, base } = useTabs();
  // Folder: the tab shares its corner budget with the active panel (geometry-driven, see folderJoin).
  const join = (animate: boolean) => {
    if (variant !== 'folder') return;
    joinFolder(bar.current, document.getElementById(`${base}-panel-${safe(value)}`), animate);
  };
  const list = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  // Writes the indicator geometry straight to the DOM (no React state: it is pure layout).
  const place = () => {
    const l = list.current;
    const el = bar.current;
    if (!l || !el) return;
    const tab = l.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    el.toggleAttribute('data-hidden', !tab);
    if (!tab) return;
    el.style.setProperty('--tab-x', `${tab.offsetLeft}px`);
    el.style.setProperty('--tab-w', `${tab.offsetWidth}px`);
  };

  useMotion(
    list,
    ({ reduce }) => {
      const el = bar.current;
      if (!el) return;
      if (!placed.current || reduce || isReduced(el)) {
        placed.current = true;
        place();
        join(false);
        return;
      }
      const state = Flip.getState(el);
      place();
      join(true);
      Flip.from(state, { duration: sec('--dur-expand', el), ease: 'm-expand' });
    },
    [value],
  );

  // A disabled selected tab cannot take focus: hand the single tab stop to the first enabled
  // tab so the list stays reachable with Tab (#149). Runs after every render, since React
  // rewrites tabIndex from the selection.
  useLayoutEffect(() => {
    const l = list.current;
    if (!l) return;
    const all = [...l.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const selected = all.find((tab) => tab.getAttribute('aria-selected') === 'true');
    if (selected && !selected.disabled) return;
    const fallback = all.find((tab) => !tab.disabled);
    all.forEach((tab) => {
      tab.tabIndex = tab === fallback ? 0 : -1;
    });
  });

  useLayoutEffect(() => {
    const l = list.current;
    if (!l || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => place());
    ro.observe(l);
    return () => ro.disconnect();
  }, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const l = list.current;
    if (e.defaultPrevented || !l) return;
    const tabs = [...l.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')];
    const at = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const rtl = getComputedStyle(l).direction === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    let next = -1;
    if (step) next = (at + step + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    tabs[next].focus();
    if (activation === 'auto') select(tabs[next].dataset.value!);
  };

  return (
    <>
      <div
        {...rest}
        ref={mergeRefs(ref, list)}
        role="tablist"
        aria-label={label}
        className={cx('m-tablist', className)}
        onKeyDown={onKey}
      >
        {children}
        <span
          ref={bar}
          className={cx('m-tabs-indicator', variant === 'folder' && 'm-folder-shape')}
          aria-hidden="true"
        />
      </div>
      {/* A sibling (a tablist only holds tabs): follows the list's horizontal scroll. */}
      <ScrollMeter target={list} axis="x" />
    </>
  );
}

export interface TabProps extends Omit<ComponentProps<'button'>, 'ref' | 'value'> {
  value: string;
  icon?: IconSource;
  /** Trailing count or badge (e.g. <Badge size="sm">3</Badge>). */
  end?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

export function Tab({ value, icon, end, className, children, onClick, ref, ...rest }: TabProps) {
  const { value: current, select, base, panels, registerTab } = useTabs();
  const selected = current === value;
  const disabled = rest.disabled === true;
  useEffect(() => registerTab(value, disabled), [registerTab, value, disabled]);
  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      role="tab"
      id={`${base}-tab-${safe(value)}`}
      aria-controls={panels.has(value) ? `${base}-panel-${safe(value)}` : undefined}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      data-value={value}
      className={cx('m-tab', 'm-focus', className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) select(value);
      }}
    >
      {icon && <Icon name={icon} size="sm" className="m-tab-icon" />}
      <span className="m-tab-text" data-text={typeof children === 'string' ? children : undefined}>
        {children}
      </span>
      {end}
    </button>
  );
}

export interface TabPanelProps extends Omit<ComponentProps<'div'>, 'ref'> {
  value: string;
  /** Keep the panel mounted while hidden (keeps form state). Default true. */
  keepMounted?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function TabPanel({ value, keepMounted = true, className, children, ref, ...rest }: TabPanelProps) {
  const { value: current, base, variant, registerPanel } = useTabs();
  const selected = current === value;
  const mounted = selected || keepMounted;
  useEffect(() => (mounted ? registerPanel(value) : undefined), [mounted, registerPanel, value]);
  if (!mounted) return null;
  return (
    <div
      {...rest}
      ref={ref}
      role="tabpanel"
      id={`${base}-panel-${safe(value)}`}
      aria-labelledby={`${base}-tab-${safe(value)}`}
      tabIndex={0}
      hidden={!selected}
      className={cx('m-tabpanel', 'm-focus', variant === 'folder' && 'm-folder-content', className)}
    >
      {children}
    </div>
  );
}
