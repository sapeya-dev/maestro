import {
  Children,
  isValidElement,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Menu } from '../../02-molecules/02.05-Menu/Menu';
import './Toolbar.css';

const OVERFLOW_RESERVE = 48;

export interface ToolbarProps extends Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** Accessible name, e.g. "Formato". */
  label: string;
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Toolbar (D3). One tab stop; arrows, Home and End move between tools.
 * What does not fit collapses into Más. Use it for a row of actions on a surface.
 * Do not use it for navigation (that is a bar or tabs).
 */
export function Toolbar({ label, children, size, density, motion = 'subtle', className, ref }: ToolbarProps) {
  const { t } = useLocale();
  const local = useRef<HTMLDivElement>(null);
  const barId = useId();
  const slots = readSlots(children);
  const items = slots.filter((slot): slot is Item => slot.kind === 'item');
  const fit = useFit(local, items.length);
  const hidden = new Set(items.slice(fit ?? items.length).map((item) => item.key));
  // Last control focused inside the toolbar, to recover focus when a resize hides it (#203).
  const lastFocused = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const bar = local.current;
    if (!bar) return;
    assignTab(bar);
    const prev = lastFocused.current;
    if (!prev) return;
    const active = document.activeElement;
    // Only recover focus that was lost to the body; never steal it from somewhere else.
    if (active && active !== document.body && active !== prev) return;
    if (active === prev && prev.isConnected && !prev.closest('[hidden]')) return;
    const more = bar.querySelector<HTMLElement>('.m-toolbar-more');
    let target: HTMLElement | null | undefined;
    if (prev.classList.contains('m-toolbar-more')) {
      // The More button went away because every tool fits again.
      if (more) return;
      target = controls(bar)[0];
    } else if (prev.closest('[hidden]')) {
      // The focused tool moved into the overflow menu.
      target = more;
    } else {
      return;
    }
    if (!target) return;
    const list = controls(bar);
    list.forEach((node) => {
      node.tabIndex = node === target ? 0 : -1;
    });
    target.focus();
    lastFocused.current = target;
  }, [fit]);
  return (
    <div
      ref={mergeRefs(local, ref)}
      data-toolbar={barId}
      role="toolbar"
      aria-label={label}
      aria-orientation="horizontal"
      className={cx('m-toolbar', className)}
      {...dataApi({ size, density, motion })}
      onKeyDown={onKey}
      onFocus={(e) => {
        lastFocused.current = e.target as HTMLElement;
      }}
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null;
        // Focus moved somewhere else on purpose: forget the toolbar control.
        if (next && !e.currentTarget.contains(next)) lastFocused.current = null;
      }}
    >
      {slots.map((slot) =>
        slot.kind === 'rule' ? (
          <div key={slot.key} role="separator" className="m-toolbar-rule" />
        ) : (
          <div
            key={slot.key}
            data-toolbar-slot
            data-key={slot.key}
            hidden={hidden.has(slot.key) || undefined}
            className="m-toolbar-item"
          >
            {slot.node}
          </div>
        ),
      )}
      {hidden.size > 0 && (
        <Menu
          label={t('common.more')}
          items={[...hidden].map((key) => ({
            id: key,
            label: items.find((item) => item.key === key)?.label ?? t('common.action'),
            onSelect: () => clickHidden(barId, key),
          }))}
          trigger={
            <button type="button" className="m-toolbar-more m-focus">
              {t('common.more')}
            </button>
          }
        />
      )}
    </div>
  );
}

/** Marker. The toolbar draws the rule; this renders nothing on its own. */
export function ToolbarSeparator() {
  return null;
}

function useFit(bar: Ref<HTMLDivElement | null>, count: number) {
  const [fit, setFit] = useState<number | null>(null);
  const widths = useRef<number[]>([]);
  useLayoutEffect(() => {
    const el = typeof bar === 'object' && bar ? bar.current : null;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => setFit(countFit(el, count, widths.current));
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, [bar, count]);
  return fit;
}

function countFit(bar: HTMLElement, count: number, widths: number[]) {
  const room = bar.clientWidth;
  if (room <= 0) return count;
  const nodes = [...bar.querySelectorAll<HTMLElement>('[data-toolbar-slot]')];
  nodes.forEach((node, index) => {
    if (node.offsetWidth > 0) widths[index] = node.offsetWidth;
  });
  let used = 0;
  for (let index = 0; index < nodes.length; index += 1) {
    const width = widths[index] ?? 0;
    const reserve = index < nodes.length - 1 ? OVERFLOW_RESERVE : 0;
    if (used + width + reserve > room) return index;
    used += width;
  }
  return count;
}

function onKey(event: KeyboardEvent<HTMLDivElement>) {
  const target = event.target as HTMLElement;
  if (target.closest('input, textarea, select, [role="combobox"], [role="listbox"]')) return;
  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    focusAt(event.currentTarget, event.key === 'Home' ? 'home' : 'end');
  }
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  focusAt(event.currentTarget, (event.key === 'ArrowRight') !== rtl ? 1 : -1);
}

function focusAt(bar: HTMLElement, to: number | 'home' | 'end') {
  const list = controls(bar);
  if (!list.length) return;
  const at = list.findIndex((node) => node === document.activeElement || node.contains(document.activeElement));
  const next = to === 'home' ? 0 : to === 'end' ? list.length - 1 : clamp((at < 0 ? 0 : at) + to, list.length);
  list.forEach((node, index) => {
    node.tabIndex = index === next ? 0 : -1;
  });
  list[next]?.focus();
}

function assignTab(bar: HTMLElement) {
  const list = controls(bar);
  const current = list.findIndex((node) => node === document.activeElement);
  const on = current >= 0 ? current : 0;
  list.forEach((node, index) => {
    node.tabIndex = index === on ? 0 : -1;
  });
}

function controls(bar: HTMLElement) {
  const found: HTMLElement[] = [];
  for (const slot of bar.querySelectorAll<HTMLElement>('[data-toolbar-slot]:not([hidden])')) {
    const inner = [
      ...slot.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled)',
      ),
    ];
    if (inner.length > 0) found.push(...inner);
    else found.push(slot);
  }
  const more = bar.querySelector<HTMLElement>('.m-toolbar-more');
  if (more) found.push(more);
  return found;
}

function clickHidden(barId: string, key: string) {
  const bar = document.querySelector(`[data-toolbar="${CSS.escape(barId)}"]`);
  bar?.querySelector<HTMLElement>(`[data-key="${key}"] button, [data-key="${key}"] a`)?.click();
}

type Item = { kind: 'item'; key: string; label: string; node: ReactElement };
type Slot = Item | { kind: 'rule'; key: string };

function readSlots(children: ReactNode): Slot[] {
  return Children.toArray(children).map((child, index) => {
    if (isValidElement(child) && child.type === ToolbarSeparator) return { kind: 'rule', key: `rule-${index}` };
    const node = isValidElement(child) ? child : <span>{child}</span>;
    return { kind: 'item', key: `item-${index}`, label: labelOf(node), node };
  });
}

function labelOf(node: ReactElement) {
  const props = node.props as { label?: unknown; 'aria-label'?: unknown; children?: ReactNode };
  if (typeof props['aria-label'] === 'string') return props['aria-label'];
  if (typeof props.label === 'string') return props.label;
  if (typeof props.children === 'string') return props.children;
  return '';
}

function clamp(value: number, length: number) {
  return Math.min(length - 1, Math.max(0, value));
}
