import { useEffect, useId, useRef, type FormEvent, type KeyboardEvent, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { isReduced, sec } from '../../../motion/register';
import { gooEnabled, gooOn } from '../../../motion/goo';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import './GooeySearch.css';

export interface GooeySearchProps extends Pick<DataApi, 'tone' | 'size' | 'density' | 'motion'> {
  /** Accessible name of the search (also the placeholder and the collapsed button's name). */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Enter. */
  onSearch?: (value: string) => void;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Expanded width (CSS length). */
  expandedWidth?: string;
  closeLabel?: string;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/**
 * GooeySearch (molecule): a round search button that stretches into a text field and melts back.
 * Shape layer (filtered only while it changes): a blob pinned at the button end and a "head" blob
 * that travels to the far end; between them the goo filter draws the liquid neck, so the circle
 * stretches into a pill. Controls layer (never filtered): the search / close button and the input.
 * Reduced motion / data-motion="none": the field appears at full width, no goo.
 * A11y: collapsed button has aria-expanded=false and aria-controls; opening focuses the input;
 * Escape (or the close button, or blur when empty) collapses and returns focus to the button.
 */
export function GooeySearch({
  label, value, defaultValue = '', onValueChange, onSearch, expanded: expandedProp, defaultExpanded = false, onExpandedChange,
  expandedWidth = '18rem', closeLabel = 'Cerrar búsqueda', tone, size, density, motion, ref, className,
}: GooeySearchProps) {
  const [expanded, setExpanded] = useControllableState(expandedProp, defaultExpanded, onExpandedChange);
  const [text, setText] = useControllableState(value, defaultValue, onValueChange);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const wasExpanded = useRef(expanded);

  useMotion(
    root,
    ({ reduce, gsap }) => {
      const el = root.current;
      const goo = layer.current;
      if (!el || !goo) return;
      const controls = el.querySelector<HTMLElement>('.m-gooey-search-controls');
      const head = goo.querySelector<HTMLElement>('.m-gooey-search-head');
      const bridge = goo.querySelector<HTMLElement>('.m-gooey-search-bridge');
      const field = el.querySelector<HTMLElement>('.m-gooey-search-field');
      if (!head || !field || !controls || !bridge) return;
      const quiet = reduce || isReduced(el);
      const first = wasExpanded.current === expanded && !el.dataset.placed;
      el.dataset.placed = '1';
      wasExpanded.current = expanded;
      const rtl = getComputedStyle(el).direction === 'rtl';
      // The root keeps its collapsed size; the expanded width is animated on the absolutely
      // positioned layers, so neighbours never move (no layout shift).
      // No layout animation: the layers are laid out once at full expanded width (absolute, so
      // neighbours never move) and a clip-path mask driven by registered numbers (--gooey-open,
      // --gooey-head) reveals them. Only transform (the head's travel), opacity and the mask change.
      const target = parseFloat(expandedWidth) * (expandedWidth.endsWith('rem') ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1);
      gsap.set([goo, controls], { width: target });
      gsap.set(bridge, { width: target });
      gsap.killTweensOf([head, field, goo, controls, bridge]);
      const travel = () => Math.max(0, target - head.offsetWidth) * (rtl ? -1 : 1);
      if (first || quiet) {
        gsap.set([goo, controls], { '--gooey-open': expanded ? 1 : 0 });
        gsap.set(bridge, { '--gooey-head': expanded ? 1 : 0 });
        gsap.set(head, { x: expanded ? travel() : 0 });
        gsap.set(field, { opacity: expanded ? 1 : 0 });
        if (expanded) el.dataset.settled = '1';
        return;
      }
      const off = gooEnabled(goo) ? gooOn(goo) : null;
      // The pill focus ring appears only once the stretch has settled (mid-stretch the reveal mask
      // would cut it with a straight edge).
      delete el.dataset.settled;
      const tl = gsap.timeline({ onComplete: () => { off?.(); if (expanded) el.dataset.settled = '1'; } });
      if (expanded) {
        tl.to([goo, controls], { '--gooey-open': 1, duration: sec('--dur-slow', el), ease: 'm-hero' }, 0);
        tl.to(head, { x: () => travel(), duration: sec('--dur-slow', el), ease: 'm-hero' }, 0);
        tl.to(bridge, { '--gooey-head': 1, duration: sec('--dur-slow', el), ease: 'm-hero' }, 0);
        tl.to(field, { opacity: 1, duration: sec('--dur-base', el), ease: 'm-out' }, sec('--dur-fast', el));
      } else {
        tl.to(field, { opacity: 0, duration: sec('--dur-instant', el), ease: 'm-in' }, 0);
        tl.to(head, { x: 0, duration: sec('--dur-base', el), ease: 'm-in' }, 0);
        tl.to(bridge, { '--gooey-head': 0, duration: sec('--dur-base', el), ease: 'm-in' }, 0);
        tl.to([goo, controls], { '--gooey-open': 0, duration: sec('--dur-base', el), ease: 'm-in' }, 0);
      }
    },
    [expanded],
  );

  useEffect(() => {
    if (expanded) input.current?.focus();
  }, [expanded]);

  const collapse = (focusButton: boolean) => {
    setExpanded(false);
    // After React re-enables the field (inert removed) so the button can take focus.
    if (focusButton) setTimeout(() => button.current?.focus(), 0);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && expanded) {
      e.stopPropagation();
      collapse(true);
    }
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch?.(text);
  };

  return (
    <div
      ref={mergeRefs(ref, root)}
      className={cx('m-gooey', 'm-gooey-search', className)}
      data-expanded={expanded || undefined}
      {...dataApi({ tone, size, density, motion })}
      onKeyDown={onKey}
      onBlur={(e) => {
        if (expanded && !e.currentTarget.contains(e.relatedTarget as Node) && text === '') setExpanded(false);
      }}
    >
      <div ref={layer} className="m-goo-layer m-gooey-search-layer" aria-hidden="true">
        <span className="m-gooey-search-bridge" />
        <span className="m-gooey-search-base" />
        <span className="m-gooey-search-head" />
      </div>
      <form role="search" className="m-gooey-search-controls" onSubmit={submit}>
        <button
          ref={button}
          type={expanded ? 'submit' : 'button'}
          className="m-gooey-search-button m-focus"
          aria-label={label}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => { if (!expanded) setExpanded(true); }}
        >
          <Icon name="search" />
        </button>
        <div id={id} className="m-gooey-search-field" inert={!expanded || undefined}>
          <input
            ref={input}
            type="search"
            className="m-gooey-search-input"
            aria-label={label}
            placeholder={label}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="button" className="m-gooey-search-close m-focus" aria-label={closeLabel} onClick={() => collapse(true)}>
            <Icon name="x" size="sm" />
          </button>
        </div>
      </form>
    </div>
  );
}
