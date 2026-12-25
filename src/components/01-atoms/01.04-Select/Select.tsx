import { ScrollMeter } from '../01.26-ScrollMeter/ScrollMeter';
import { autoUpdate, flip, FloatingPortal, offset, size as sizeMw, useFloating } from '@floating-ui/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFormReset } from '../../../hooks/useFormReset';
import { useCoarsePointer } from '../../../hooks/useMediaQuery';
import { useFieldFeedback } from '../../../hooks/useFieldFeedback';
import { useLocale } from '../../../i18n';
import { ms, px } from '../../../motion/register';
import { dataApi, type DataApi, type Shape } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { matchRanges } from '../../../utils/text';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import { portalRootKey, usePortalRoot, type PortalContainer } from '../../../provider/portalContext';
import '../../../styles/field.css';
import './Select.css';

export interface SelectOption {
  value: string;
  label: string;
  icon?: IconSource;
  disabled?: boolean;
}

export interface SelectProps extends Omit<DataApi, 'tone'> {
  /** Floating label (E1), also the listbox name. */
  label: string;
  options: SelectOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  name?: string;
  id?: string;
  shape?: Shape;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  iconStart?: IconSource;
  /**
   * Filter field inside the listbox. `true`/`false` forces it; `'auto'` (default) turns it on
   * from `searchThreshold` options. Ignored by the native picker.
   */
  searchable?: boolean | 'auto';
  searchThreshold?: number;
  searchLabel?: string;
  emptyText?: string;
  /**
   * Opt-in OS picker (E5: our own select is the standard everywhere, touch included).
   * `true`: always the native <select>. `'touch'`: native only on coarse pointers.
   * Same field surface, floating label and API either way.
   */
  native?: boolean | 'touch';
  className?: string;
  /** Portal container for this overlay only. Overrides `PortalProvider` / `MaestroProvider portalContainer`. */
  portalContainer?: PortalContainer;
  'aria-describedby'?: string;
  ref?: Ref<HTMLButtonElement>;
}

const PAGE = 10;

/**
 * Own select (E5, B4.3): select-only combobox + listbox (WAI-ARIA APG).
 * Focus stays on the combobox; the active option is exposed with aria-activedescendant.
 * Keys: ↑ ↓ Home End PageUp PageDown, typeahead, Enter/Space select, Escape closes,
 * Tab closes and keeps the value. Opens from its trigger (M11), closes faster (M18).
 */
export function Select({
  label,
  options,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  name,
  id: idProp,
  shape,
  size,
  density,
  motion,
  invalid = false,
  disabled = false,
  required,
  iconStart,
  searchable = 'auto',
  searchThreshold = 8,
  searchLabel: searchLabelProp,
  emptyText: emptyTextProp,
  native = false,
  className,
  portalContainer,
  'aria-describedby': describedBy,
  ref,
}: SelectProps) {
  const portalRoot = usePortalRoot(portalContainer);
  const { t } = useLocale();
  const searchLabel = searchLabelProp ?? t('common.searchEllipsis');
  const emptyText = emptyTextProp ?? t('common.noResults');
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-listbox`;
  const labelId = `${id}-label`;
  const [value, setValue] = useControllableState<string | null>(
    valueProp,
    defaultValue,
    (v) => v !== null && onValueChange?.(v),
  );
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const field = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const optionsRef = useRef<HTMLUListElement>(null);
  const coarse = useCoarsePointer();
  const withSearch = searchable === 'auto' ? options.length >= searchThreshold : searchable;
  useFieldFeedback(field, invalid);
  // Native form reset returns to defaultValue when uncontrolled (#131).
  useFormReset(field, () => {
    if (valueProp === undefined) setValue(defaultValue);
    setOpen(false);
  });

  const {
    refs: { setReference, setFloating },
    elements,
    floatingStyles,
    placement,
  } = useFloating({
    open,
    placement: 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(() => px('--space-1')),
      flip({ padding: px('--space-2') }),
      sizeMw({
        apply({ rects, elements, availableHeight }) {
          elements.floating.style.minInlineSize = `${rects.reference.width}px`;
          elements.floating.style.maxBlockSize = `${Math.max(availableHeight - px('--space-2'), px('--control-lg') * 3)}px`;
        },
      }),
    ],
  });

  // Visible options: original indices, filtered by the search query.
  const ranges = withSearch && query.trim() ? options.map((o) => matchRanges(o.label, query)) : null;
  const items = options.map((_, i) => i).filter((i) => !ranges || ranges[i].length > 0);
  const posOf = (orig: number) => items.indexOf(orig);

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const enabled = (i: number) => i >= 0 && i < options.length && !options[i].disabled;
  /** Next enabled option `dir` steps away within the visible `items`. */
  const step = (from: number, dir: 1 | -1, count = 1) => {
    let p = posOf(from);
    let moved = 0;
    let last = from;
    for (;;) {
      p += dir;
      if (p < 0 || p >= items.length) break;
      if (enabled(items[p])) {
        last = items[p];
        if (++moved >= count) break;
      }
    }
    return last;
  };
  const first = () => {
    const hit = items.find((i) => enabled(i));
    return hit ?? -1;
  };
  const lastIdx = () => {
    const hit = [...items].reverse().find((i) => enabled(i));
    return hit ?? -1;
  };

  const openAt = (index: number) => {
    if (disabled) return;
    setActive(index >= 0 ? index : first());
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const choose = (i: number) => {
    if (!enabled(i)) return;
    setValue(options[i].value);
    close();
    trigger.current?.focus();
  };

  // Close on outside pointer down (popover rule: Escape and outside click).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (field.current?.contains(t) || elements.floating?.contains(t)) return;
      close();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, elements.floating]);

  // Searchable: focus moves to the filter input (editable combobox), so typing filters.
  useEffect(() => {
    if (open && withSearch) search.current?.focus();
  }, [open, withSearch]);

  // When the filter changes, put the active option on the first visible enabled one.
  const onQuery = (q: string) => {
    setQuery(q);
    // Reset the active option to the first match (render-time, no extra effect).
    const rangesNext = options.map((o) => matchRanges(o.label, q));
    const hit = options.findIndex((o, i) => (!q.trim() || rangesNext[i].length > 0) && !o.disabled);
    setActive(hit);
  };

  // Keep the active option in view.
  useEffect(() => {
    if (!open || active < 0) return;
    document.getElementById(`${id}-opt-${active}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active, id]);

  const typeahead = (char: string) => {
    const now = performance.now();
    const t = typed.current;
    t.text = now - t.at > ms('--dur-hold') ? char : t.text + char;
    t.at = now;
    const query = t.text.toLowerCase();
    const start = open ? active : selectedIndex;
    const order = [...options.keys()].map(
      (k) => (k + Math.max(start, 0) + (query.length === 1 ? 1 : 0)) % options.length,
    );
    const hit = order.find((i) => enabled(i) && options[i].label.toLowerCase().startsWith(query));
    if (hit !== undefined) openAt(hit);
  };

  /** Keys shared by the trigger and the search input while the list is open. */
  const onOpenKey = (e: KeyboardEvent<HTMLElement>, editable: boolean) => {
    const k = e.key;
    switch (k) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((a) => step(a, 1));
        return true;
      case 'ArrowUp':
        e.preventDefault();
        if (e.altKey) choose(active);
        else setActive((a) => step(a, -1));
        return true;
      case 'Home':
        if (editable) return false;
        e.preventDefault();
        setActive(first());
        return true;
      case 'End':
        if (editable) return false;
        e.preventDefault();
        setActive(lastIdx());
        return true;
      case 'PageDown':
        e.preventDefault();
        setActive((a) => step(a, 1, PAGE));
        return true;
      case 'PageUp':
        e.preventDefault();
        setActive((a) => step(a, -1, PAGE));
        return true;
      case 'Enter':
        e.preventDefault();
        if (active >= 0) choose(active);
        return true;
      case ' ':
        if (editable) return false;
        e.preventDefault();
        if (performance.now() - typed.current.at < ms('--dur-hold') && typed.current.text) {
          typeahead(' ');
          return true;
        }
        if (active >= 0) choose(active);
        return true;
      case 'Escape':
        e.preventDefault();
        // The list is the innermost layer: keep Escape from also closing a surrounding Dialog or Sheet (#161).
        e.stopPropagation();
        close();
        trigger.current?.focus();
        return true;
      case 'Tab':
        // Tab from the search input: close, and let focus continue from the trigger.
        if (editable) trigger.current?.focus();
        close();
        return true;
      default:
        return false;
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (k === 'ArrowDown' || k === 'Enter' || k === ' ') {
        e.preventDefault();
        openAt(selectedIndex >= 0 ? selectedIndex : first());
      } else if (k === 'ArrowUp') {
        e.preventDefault();
        openAt(selectedIndex >= 0 ? selectedIndex : lastIdx());
      } else if (k === 'Home') {
        e.preventDefault();
        openAt(first());
      } else if (k === 'End') {
        e.preventDefault();
        openAt(lastIdx());
      } else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        typeahead(k);
      }
      return;
    }
    if (onOpenKey(e, false)) return;
    if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) typeahead(k);
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    onOpenKey(e, true);
  };

  const activeId = open && active >= 0 ? `${id}-opt-${active}` : undefined;

  // Opt-in OS picker (native, or native on touch): same field surface and floating label (E1).
  if (native === true || (native === 'touch' && coarse)) {
    return (
      <div
        ref={field}
        className={cx('m-field', 'm-select', className)}
        {...dataApi({ size, density, motion }, shape)}
        data-native=""
        data-filled={selected ? true : undefined}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
      >
        {iconStart && <Icon name={selected?.icon ?? iconStart} className="m-field-icon" />}
        <div className="m-field-stack">
          <select
            ref={ref as unknown as Ref<HTMLSelectElement>}
            id={id}
            name={name}
            className="m-field-control m-select-trigger m-select-native"
            value={value ?? ''}
            disabled={disabled}
            required={required}
            aria-labelledby={labelId}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            onChange={(e) => setValue(e.target.value)}
          >
            {!selected && <option value="" disabled hidden />}
            {options.map((o) => (
              <option key={o.value} value={o.value} disabled={o.disabled}>
                {o.label}
              </option>
            ))}
          </select>
          <span id={labelId} className="m-field-label">
            {label}
            {required && (
              <span className="m-field-required" aria-hidden="true">
                *
              </span>
            )}
          </span>
        </div>
        <Icon name="chevron-down" className="m-field-icon m-select-chevron" />
      </div>
    );
  }

  const searchOpen = open && withSearch;

  return (
    <div
      ref={mergeRefs(field, setReference)}
      className={cx('m-field', 'm-select', className)}
      {...dataApi({ size, density, motion }, shape)}
      data-open={open || undefined}
      data-filled={selected ? true : undefined}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      onPointerDown={(e) => {
        if (disabled || e.button !== 0) return;
        if (elements.floating?.contains(e.target as Node)) return;
        e.preventDefault();
        trigger.current?.focus();
        if (open) close();
        else openAt(selectedIndex >= 0 ? selectedIndex : first());
      }}
    >
      {iconStart && <Icon name={selected?.icon ?? iconStart} className="m-field-icon" />}
      <div className="m-field-stack">
        <button
          ref={mergeRefs(ref, trigger)}
          id={id}
          type="button"
          role="combobox"
          className="m-field-control m-select-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-labelledby={labelId}
          aria-activedescendant={searchOpen ? undefined : activeId}
          aria-invalid={invalid || undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy}
          disabled={disabled}
          onKeyDown={onKeyDown}
          onClick={(e) => {
            // Keyboard "click" (Enter/Space) is handled in onKeyDown; pointer is handled on the field.
            if (e.detail === 0) e.preventDefault();
          }}
        >
          <span className="m-select-value">{selected?.label ?? '\u00a0'}</span>
        </button>
        <span id={labelId} className="m-field-label">
          {label}
          {required && (
            <span className="m-field-required" aria-hidden="true">
              *
            </span>
          )}
        </span>
      </div>
      <Icon name="chevron-down" className="m-field-icon m-select-chevron" />
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      <FloatingPortal key={portalRootKey(portalRoot)} root={portalRoot}>
        <div
          ref={setFloating}
          className="m-select-list"
          style={floatingStyles}
          {...dataApi({ size, density, motion })}
          data-open={open || undefined}
          data-search={withSearch || undefined}
          data-side={placement.split('-')[0]}
        >
          {/* Search mode scrolls the options list inside a fixed frame (overlay); otherwise the list box itself scrolls (sticky). */}
          {!withSearch && <ScrollMeter />}
          {withSearch && (
            <div className="m-select-search">
              <Icon name="search" size="sm" className="m-select-search-icon" />
              <input
                ref={search}
                type="text"
                role="combobox"
                className="m-select-search-input"
                placeholder={searchLabel}
                aria-label={`${searchLabel.replace(/…$/, '')}: ${label}`}
                aria-autocomplete="list"
                aria-expanded={open}
                aria-controls={listId}
                aria-activedescendant={searchOpen ? activeId : undefined}
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => onQuery(e.target.value)}
                onKeyDown={onSearchKey}
                onBlur={(e) => {
                  // Leaving the popup (e.g. Shift+Tab) closes it.
                  const next = e.relatedTarget as Node | null;
                  if (next && !elements.floating?.contains(next) && !field.current?.contains(next)) close();
                }}
              />
              <span className="m-sr-only" role="status">
                {open ? (items.length ? t('select.results', { count: items.length }) : emptyText) : ''}
              </span>
            </div>
          )}
          <ul
            ref={optionsRef}
            id={listId}
            role="listbox"
            aria-labelledby={labelId}
            tabIndex={-1}
            className="m-select-options"
          >
            {items.map((i) => {
              const o = options[i];
              return (
                // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- APG aria-activedescendant handles keyboard on trigger
                <li
                  key={o.value}
                  id={`${id}-opt-${i}`}
                  role="option"
                  aria-selected={o.value === value}
                  aria-disabled={o.disabled || undefined}
                  data-active={i === active || undefined}
                  className="m-select-option"
                  onPointerMove={() => enabled(i) && active !== i && setActive(i)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => choose(i)}
                >
                  {o.icon && <Icon name={o.icon} size="sm" className="m-select-option-icon" />}
                  <span className="m-select-option-label">
                    <Highlight text={o.label} ranges={ranges?.[i] ?? []} />
                  </span>
                  <Icon name="check" size="sm" className="m-select-check" />
                </li>
              );
            })}
            {items.length === 0 && (
              <li role="presentation" aria-hidden="true" className="m-select-empty">
                {emptyText}
              </li>
            )}
          </ul>
          {withSearch && <ScrollMeter target={optionsRef} />}
        </div>
      </FloatingPortal>
    </div>
  );
}

/** Bolds the matched part of an option (accent-insensitive). */
function Highlight({ text, ranges }: { text: string; ranges: [number, number][] }) {
  if (!ranges.length) return <>{text}</>;
  const out: ReactNode[] = [];
  let at = 0;
  for (const [a, b] of ranges) {
    if (a > at) out.push(text.slice(at, a));
    out.push(
      <mark key={a} className="m-select-mark">
        {text.slice(a, b)}
      </mark>,
    );
    at = b;
  }
  if (at < text.length) out.push(text.slice(at));
  return <>{out}</>;
}
