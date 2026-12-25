import { useLayoutEffect, useRef, useState, type ComponentProps, type FormEvent, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { ensureMotion, Flip, isReduced, sec } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import './SearchField.css';

export interface SearchFieldProps
  extends
    Omit<ComponentProps<'input'>, 'ref' | 'size' | 'value' | 'defaultValue' | 'onSubmit'>,
    Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** Accessible name (also the placeholder): "Buscar facturas". */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Enter. */
  onSearch?: (value: string) => void;
  /** Start as a search button that morphs into the field (D2). Default false (always a field). */
  collapsible?: boolean;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  clearLabel?: string;
  /** Name of the button that collapses the expanded field (collapsible only). */
  collapseLabel?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * SearchField (D2). A role="search" form with a type=search input, a clear button and Enter to
 * search. `collapsible`: a round search button morphs into the field with GSAP Flip (shared
 * element, B3) and back. It collapses on: the toggle (the same round button, now at the start of the
 * field), Escape (the typed text is kept, the toggle shows it) and blur while empty. Toggle and Escape
 * return focus to the button; blur leaves focus where the user sent it. `aria-expanded` follows the
 * state on the toggle. Reduced motion: the swap is instant.
 */
export function SearchField({
  label,
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  collapsible = false,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  clearLabel: clearLabelProp,
  collapseLabel: collapseLabelProp,
  size,
  density,
  motion,
  className,
  onKeyDown,
  ref,
  ...rest
}: SearchFieldProps) {
  const { t } = useLocale();
  const clearLabel = clearLabelProp ?? t('search.clear');
  const collapseLabel = collapseLabelProp ?? t('search.collapse');
  const [text, setText] = useControllableState(value, defaultValue, onValueChange);
  const [openState, setOpen] = useControllableState(expanded, defaultExpanded, onExpandedChange);
  const open = !collapsible || openState;
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const [focusAfter, setFocusAfter] = useState<'input' | 'button' | null>(null);

  const toggle = (next: boolean, returnFocus = true) => {
    const from = next ? button.current : box.current;
    if (from && !isReduced(from)) {
      ensureMotion();
      flip.current = Flip.getState(from, { props: 'borderRadius' });
    }
    setFocusAfter(next ? 'input' : returnFocus ? 'button' : null);
    setOpen(next);
  };

  // FLIP: the new element (field or button) starts where the old one was, then settles.
  useLayoutEffect(() => {
    const target = open ? box.current : button.current;
    const state = flip.current;
    flip.current = null;
    if (state && target) {
      Flip.from(state, {
        targets: target,
        duration: sec(open ? '--dur-expand' : '--dur-collapse', target),
        ease: 'm-expand',
        props: 'borderRadius',
      });
    }
    if (focusAfter === 'input') input.current?.focus();
    if (focusAfter === 'button') button.current?.focus();
  }, [open, focusAfter]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Submit bubbles through React: do not submit a surrounding form (#154).
    e.stopPropagation();
    onSearch?.(text);
  };

  if (!open) {
    return (
      <button
        ref={button}
        type="button"
        className={cx('m-search-toggle', 'm-focus', className)}
        {...dataApi({ size, density, motion })}
        data-flip-id="m-search"
        data-filled={text ? '' : undefined}
        aria-label={label}
        aria-expanded={false}
        onClick={() => toggle(true)}
      >
        <Icon name="search" size="sm" />
      </button>
    );
  }

  return (
    <form
      role="search"
      aria-label={label}
      className={cx('m-search-form', className)}
      onSubmit={submit}
      onBlur={(e) => {
        // Leaving the whole field while it is empty folds it back (D2); focus stays where the user sent it.
        if (collapsible && !text && !e.currentTarget.contains(e.relatedTarget as Node | null)) toggle(false, false);
      }}
    >
      <div
        ref={box}
        className="m-search"
        {...dataApi({ size, density, motion })}
        data-flip-id="m-search"
        data-filled={text ? '' : undefined}
        data-collapsible={collapsible ? '' : undefined}
      >
        {collapsible ? (
          <button
            type="button"
            className="m-search-collapse m-focus"
            aria-label={collapseLabel}
            aria-expanded={true}
            onClick={() => toggle(false)}
          >
            <Icon name="search" size="sm" />
          </button>
        ) : (
          <Icon name="search" size="sm" className="m-search-icon" />
        )}
        <input
          {...rest}
          ref={mergeRefs(ref, input)}
          type="search"
          enterKeyHint="search"
          className="m-search-input"
          aria-label={label}
          placeholder={label}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.key === 'Escape' && !e.defaultPrevented) {
              if (collapsible) toggle(false);
              else if (text) setText('');
              else return;
              // Escape was used by the field: keep it from also closing a surrounding Dialog or Sheet (#161).
              e.stopPropagation();
            }
          }}
        />
        {text && (
          <button
            type="button"
            className="m-search-clear m-focus"
            aria-label={clearLabel}
            onClick={() => {
              setText('');
              input.current?.focus();
            }}
          >
            <Icon name="x" size="sm" />
          </button>
        )}
      </div>
    </form>
  );
}
