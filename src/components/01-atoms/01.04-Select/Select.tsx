import { autoUpdate, flip, FloatingPortal, offset, size as sizeMw, useFloating } from '@floating-ui/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useFieldFeedback } from '../../../hooks/useFieldFeedback';
import { ms, px } from '../../../motion/register';
import { dataApi, type DataApi, type Shape } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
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
  className?: string;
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
  className,
  'aria-describedby': describedBy,
  ref,
}: SelectProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-listbox`;
  const labelId = `${id}-label`;
  const [value, setValue] = useControllableState<string | null>(valueProp, defaultValue, (v) => v !== null && onValueChange?.(v));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const field = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const typed = useRef({ text: '', at: 0 });
  useFieldFeedback(field, invalid);

  const { refs: { setReference, setFloating }, elements, floatingStyles, placement } = useFloating({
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

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const enabled = (i: number) => i >= 0 && i < options.length && !options[i].disabled;
  const step = (from: number, dir: 1 | -1, count = 1) => {
    let i = from;
    let moved = 0;
    let last = from;
    while (moved < count) {
      i += dir;
      if (i < 0 || i >= options.length) break;
      if (enabled(i)) {
        last = i;
        moved++;
      }
    }
    return last;
  };
  const first = () => step(-1, 1);
  const lastIdx = () => step(options.length, -1);

  const openAt = (index: number) => {
    if (disabled) return;
    setActive(index >= 0 ? index : first());
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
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
    const order = [...options.keys()].map((k) => (k + Math.max(start, 0) + (query.length === 1 ? 1 : 0)) % options.length);
    const hit = order.find((i) => enabled(i) && options[i].label.toLowerCase().startsWith(query));
    if (hit !== undefined) openAt(hit);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (k === 'ArrowDown' || k === 'Enter' || k === ' ') { e.preventDefault(); openAt(selectedIndex >= 0 ? selectedIndex : first()); }
      else if (k === 'ArrowUp') { e.preventDefault(); openAt(selectedIndex >= 0 ? selectedIndex : lastIdx()); }
      else if (k === 'Home') { e.preventDefault(); openAt(first()); }
      else if (k === 'End') { e.preventDefault(); openAt(lastIdx()); }
      else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); typeahead(k); }
      return;
    }
    switch (k) {
      case 'ArrowDown': e.preventDefault(); setActive((a) => step(a, 1)); break;
      case 'ArrowUp':
        e.preventDefault();
        if (e.altKey) choose(active);
        else setActive((a) => step(a, -1));
        break;
      case 'Home': e.preventDefault(); setActive(first()); break;
      case 'End': e.preventDefault(); setActive(lastIdx()); break;
      case 'PageDown': e.preventDefault(); setActive((a) => step(a, 1, PAGE)); break;
      case 'PageUp': e.preventDefault(); setActive((a) => step(a, -1, PAGE)); break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (k === ' ' && performance.now() - typed.current.at < ms('--dur-hold') && typed.current.text) { typeahead(' '); break; }
        choose(active);
        break;
      case 'Escape': e.preventDefault(); close(); break;
      case 'Tab': close(); break;
      default:
        if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) typeahead(k);
    }
  };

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
          aria-activedescendant={open && active >= 0 ? `${id}-opt-${active}` : undefined}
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
        </span>
      </div>
      <Icon name="chevron-down" className="m-field-icon m-select-chevron" />
      {name && <input type="hidden" name={name} value={value ?? ''} />}
      <FloatingPortal>
        <ul
          ref={setFloating}
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          tabIndex={-1}
          className="m-select-list"
          style={floatingStyles}
          {...dataApi({ size, density, motion })}
          data-open={open || undefined}
          data-side={placement.split('-')[0]}
        >
          {options.map((o, i) => (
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
              <span className="m-select-option-label">{o.label}</span>
              <Icon name="check" size="sm" className="m-select-check" />
            </li>
          ))}
        </ul>
      </FloatingPortal>
    </div>
  );
}
