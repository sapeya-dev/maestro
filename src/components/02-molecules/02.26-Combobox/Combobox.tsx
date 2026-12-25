import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { useFormReset } from '../../../hooks/useFormReset';
import { Chip } from '../../01-atoms/01.12-Chip/Chip';
import { filterOptions, grouped, type ComboOption } from './options';
import './Combobox.css';

export type { ComboOption };

const WINDOW = 8;
const ROW = 44;

export interface ComboboxProps extends Pick<DataApi, 'size' | 'density' | 'motion'> {
  label: string;
  options: ComboOption[];
  multiple?: boolean;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  onSearch?: (query: string, signal: AbortSignal) => void;
  searchDelay?: number;
  creatable?: boolean;
  loading?: boolean;
  error?: string;
  empty?: string;
  /** Opt-in native select for touch. */
  native?: boolean;
  placeholder?: string;
  /** Disables the input, the chips and the list (#114). */
  disabled?: boolean;
  /** Submits the selected value(s) with a native form through hidden inputs (#114). */
  name?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Combobox (D1, C5.5). Type to filter, then pick. Multiple values show as chips.
 * Use it when the list is long or the person may type a new value. Do not use it
 * for fewer than about seven fixed options (that is a select). Motion is subtle.
 */
export function Combobox({
  label,
  options,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  onSearch,
  searchDelay = 200,
  creatable = false,
  loading = false,
  error,
  empty: emptyProp,
  native = false,
  placeholder: placeholderProp,
  disabled = false,
  name,
  size,
  density,
  motion = 'subtle',
  className,
  ref,
}: ComboboxProps) {
  const { t } = useLocale();
  const empty = emptyProp ?? t('common.noResults');
  const placeholder = placeholderProp ?? t('common.search');
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [start, setStart] = useState(0);
  const [inner, setInner] = useState<string | string[]>(defaultValue ?? (multiple ? [] : ''));
  const selected = value !== undefined ? value : inner;
  const picked = Array.isArray(selected) ? selected : selected ? [selected] : [];
  const abort = useRef<AbortController | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  // Single mode shows the selected label while the user is not typing a filter (#122).
  const [editing, setEditing] = useState(false);
  // Native form reset returns to defaultValue when uncontrolled (#131).
  useFormReset(root, () => {
    if (value === undefined) setInner(defaultValue ?? (multiple ? [] : ''));
    setQuery('');
    setEditing(false);
    setOpen(false);
  });
  const labelOf = (v: string) => options.find((option) => option.value === v)?.label ?? v;
  const selectedLabel = !multiple && picked[0] ? labelOf(picked[0]) : '';
  const inputValue = !multiple && !editing ? selectedLabel : query;

  // Close the list on an outside pointer down, like Select (#122).
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (root.current?.contains(event.target as Node)) return;
      setOpen(false);
      setEditing(false);
      setQuery('');
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && root.current?.contains(next)) return;
    setOpen(false);
    setEditing(false);
    setQuery('');
  };
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const list = useRef<HTMLUListElement>(null);
  const scrollTarget = useRef(0);
  const [scrollTick, setScrollTick] = useState(0);
  const filtered = useMemo(() => filterOptions(options, query), [options, query]);
  const withCreate =
    creatable && query.trim() && !filtered.some((option) => option.label.toLowerCase() === query.trim().toLowerCase())
      ? [{ value: query.trim(), label: t('combobox.create', { value: query.trim() }), group: '' }, ...filtered]
      : filtered;
  const visible = withCreate.slice(start, start + WINDOW);
  useLayoutEffect(() => {
    if (!scrollTick) return;
    if (list.current) list.current.scrollTop = scrollTarget.current * ROW;
  }, [scrollTick, open]);
  const choose = (option: ComboOption) => {
    if (disabled) return;
    const next = multiple
      ? picked.includes(option.value)
        ? picked.filter((item) => item !== option.value)
        : [...picked, option.value]
      : option.value;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    if (!multiple) {
      setOpen(false);
      setEditing(false);
      setQuery('');
    }
  };
  const search = (text: string) => {
    setEditing(true);
    setQuery(text);
    setOpen(true);
    setStart(0);
    if (!onSearch) return;
    if (timer.current) clearTimeout(timer.current);
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    const fire = () => onSearch(text, controller.signal);
    if (searchDelay <= 0) fire();
    else timer.current = setTimeout(fire, searchDelay);
  };
  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const down = event.key === 'ArrowDown';
      let next: number;
      if (!open) {
        // Opening with an arrow key highlights the selected option, else the first (Down) or last (Up),
        // instead of stepping away from a stale active index (#209).
        const chosen = withCreate.findIndex((option) => picked.includes(option.value));
        next = chosen >= 0 ? chosen : down ? 0 : withCreate.length - 1;
      } else {
        next = Math.max(0, Math.min(withCreate.length - 1, down ? active + 1 : active - 1));
      }
      next = Math.max(0, next);
      setOpen(true);
      setActive(next);
      // Keep the active option inside the rendered window (#139).
      let nextStart = start;
      if (next < start) nextStart = next;
      else if (next >= start + WINDOW) nextStart = next - WINDOW + 1;
      if (nextStart !== start) setStart(nextStart);
      scrollTarget.current = nextStart;
      setScrollTick((tick) => tick + 1);
    }
    if (event.key === 'Enter' && open && withCreate[active]) {
      event.preventDefault();
      choose(withCreate[active]);
    }
    if (event.key === 'Escape') {
      // An open list is the innermost layer: keep Escape from also closing a surrounding Dialog or Sheet (#161).
      if (open) event.stopPropagation();
      setOpen(false);
      setEditing(false);
      setQuery('');
    }
  };
  if (native) {
    return (
      <label
        ref={root as unknown as Ref<HTMLLabelElement>}
        className={cx('m-combo', className)}
        data-disabled={disabled || undefined}
        {...dataApi({ size, density, motion })}
      >
        <span className="m-combo-label">{label}</span>
        <select
          className="m-combo-native"
          name={name}
          disabled={disabled}
          multiple={multiple || undefined}
          value={selected as string & string[]}
          onChange={(event) => {
            const next = multiple
              ? [...event.target.selectedOptions].map((option) => option.value)
              : event.target.value;
            if (value === undefined) setInner(next);
            onValueChange?.(next);
          }}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <div
      ref={(node) => {
        root.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      onBlur={onBlur}
      className={cx('m-combo', className)}
      data-disabled={disabled || undefined}
      {...dataApi({ size, density, motion })}
    >
      <span className="m-combo-label">{label}</span>
      {name &&
        (multiple ? (
          picked.map((item) => <input key={item} type="hidden" name={name} value={item} disabled={disabled} />)
        ) : (
          <input type="hidden" name={name} value={picked[0] ?? ''} disabled={disabled} />
        ))}
      {multiple && picked.length > 0 && (
        <div className="m-combo-chips">
          {picked.map((item) => (
            <Chip
              key={item}
              disabled={disabled}
              onRemove={() => choose({ value: item, label: item })}
              removeLabel={t('common.removeItem', { item: labelOf(item) })}
            >
              {labelOf(item)}
            </Chip>
          ))}
          <button
            type="button"
            className="m-combo-text m-focus"
            disabled={disabled}
            onClick={() => {
              if (value === undefined) setInner([]);
              onValueChange?.([]);
            }}
          >
            {t('combobox.clearAll')}
          </button>
          <button
            type="button"
            className="m-combo-text m-focus"
            disabled={disabled}
            onClick={() => {
              const all = options.map((option) => option.value);
              if (value === undefined) setInner(all);
              onValueChange?.(all);
            }}
          >
            {t('combobox.selectAll')}
          </button>
        </div>
      )}
      <input
        className="m-combo-input m-focus"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && visible[active - start] ? `${listId}-${visible[active - start].value}` : undefined
        }
        aria-label={label}
        placeholder={!multiple && selectedLabel ? selectedLabel : placeholder}
        value={inputValue}
        disabled={disabled}
        onChange={(event) => search(event.target.value)}
        onKeyDown={onKey}
        onClick={() => setOpen(true)}
        onFocus={() => {
          setOpen(true);
          if (!multiple) {
            setEditing(true);
            setQuery('');
          }
        }}
      />

      {open && !disabled && (
        <ul
          id={listId}
          ref={list}
          role="listbox"
          className="m-combo-list"
          aria-multiselectable={multiple || undefined}
          style={{ blockSize: `${Math.min(withCreate.length, WINDOW) * ROW}px` }}
          onScroll={(event) => setStart(Math.floor(event.currentTarget.scrollTop / ROW))}
        >
          {loading && <li className="m-combo-note">{t('common.loadingEllipsis')}</li>}
          {error && (
            <li className="m-combo-note" role="alert">
              {error}
            </li>
          )}
          {!loading && !error && withCreate.length === 0 && <li className="m-combo-note">{empty}</li>}
          <li aria-hidden="true" style={{ blockSize: `${start * ROW}px` }} />
          {grouped(visible).map((bucket) => (
            <li key={bucket.group || 'all'} role="presentation">
              {bucket.group && (
                <span className="m-combo-group" role="group" aria-label={bucket.group}>
                  {bucket.group}
                </span>
              )}
              <ul role="group" aria-label={bucket.group || undefined}>
                {bucket.options.map((option) => {
                  const index = withCreate.indexOf(option);
                  return (
                    <li
                      key={option.value}
                      id={`${listId}-${option.value}`}
                      role="option"
                      aria-selected={picked.includes(option.value)}
                      data-active={index === active || undefined}
                      className="m-combo-option"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        choose(option);
                      }}
                    >
                      {option.label}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
