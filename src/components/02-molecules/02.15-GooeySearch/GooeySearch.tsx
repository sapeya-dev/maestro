import { useEffect, useId, useRef, type CSSProperties, type FormEvent, type KeyboardEvent, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { isReduced, sec } from '../../../motion/register';
import { gooEnabled, gooIntensity, gooOn } from '../../../motion/goo';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import './GooeySearch.css';

export interface GooeySearchProps extends Pick<DataApi, 'tone' | 'size' | 'density' | 'motion'> {
  /** Accessible name of the search (also the placeholder and the button's name). */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Enter. */
  onSearch?: (value: string) => void;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Width of the input pill (CSS length). The button keeps its place; the pill sits beside it. */
  fieldWidth?: string;
  closeLabel?: string;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/**
 * GooeySearch (molecule): the round search button never moves or changes; the input buds out of its
 * inline-end side as a liquid blob. A neck stretches between them, thins and snaps, then the blob
 * swells into the pill input beside the button, a small gap away. Closing absorbs it back.
 *
 * Layers: goo layer (aria-hidden, filtered ONLY during the move): the button's blob + one capsule
 * whose two edges (--bud-l, --bud-r, registered numbers) and squeeze (--bud-sq) are tweened and
 * revealed with clip-path (no layout animation). Controls layer (never filtered): button, input,
 * close button, so text and icons stay crisp. The filter goes off right after the snap and the
 * capsule settles to its final gap unfiltered.
 * Reduced motion / data-motion="none": the pill appears, no goo.
 * A11y: the button has aria-expanded + aria-controls and toggles; opening focuses the input; Esc,
 * the close button or blur-when-empty collapse it and return focus to the button.
 */
export function GooeySearch({
  label,
  value,
  defaultValue = '',
  onValueChange,
  onSearch,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  fieldWidth = '14rem',
  closeLabel: closeLabelProp,
  tone,
  size,
  density,
  motion,
  ref,
  className,
}: GooeySearchProps) {
  const { t } = useLocale();
  const closeLabel = closeLabelProp ?? t('search.close');
  const [expanded, setExpanded] = useControllableState(expandedProp, defaultExpanded, onExpandedChange);
  const [text, setText] = useControllableState(value, defaultValue, onValueChange);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const placed = useRef(false);

  useMotion(
    root,
    ({ reduce, gsap }) => {
      const el = root.current;
      const goo = layer.current;
      if (!el || !goo) return;
      const bud = goo.querySelector<HTMLElement>('.m-gooey-search-bud');
      const field = el.querySelector<HTMLElement>('.m-gooey-search-field');
      if (!bud || !field) return;
      const quiet = reduce || isReduced(el);
      const first = !placed.current;
      placed.current = true;
      // All measures in px along the inline axis, from the inline-start edge of the layer.
      const size = el.offsetWidth; // the button (the root keeps its size)
      const total = goo.offsetWidth;
      // Where the pill settles = where the (laid out, still transparent) field is: a rect, so rem tokens
      // and RTL need no parsing.
      const rr = el.getBoundingClientRect();
      const fr = field.getBoundingClientRect();
      const rest = Math.max(size, getComputedStyle(el).direction === 'rtl' ? rr.right - fr.right : fr.left - rr.left);
      const gap = rest - size;
      gsap.killTweensOf([bud, field]);
      const set = (l: number, r: number, sq: number) => gsap.set(bud, { '--bud-l': l, '--bud-r': r, '--bud-sq': sq });
      if (first || quiet) {
        if (expanded) set(rest, total, 0);
        else set(0, size, 0);
        gsap.set(field, { opacity: expanded ? 1 : 0 });
        return;
      }
      const d = sec('--dur-expand-fluid', el);
      // Gap at which the neck is certainly broken for the blur in use (≈ 1.9 σ, plus a margin).
      const sigma = (parseFloat(getComputedStyle(goo).getPropertyValue('--goo-blur')) || 12) * gooIntensity(goo);
      const snap = Math.min(1.9 * sigma + 6, total - size - 4 * gap);
      let off: (() => void) | null = expanded && gooEnabled(goo) ? gooOn(goo) : null;
      const tl = gsap.timeline({ onComplete: () => off?.() });
      const drop = size * 0.9; // diameter of the detached droplet
      if (expanded) {
        // 1 · Bud: a bulge swells out of the button's side, the neck behind it is still thick.
        tl.fromTo(
          bud,
          { '--bud-l': 0, '--bud-r': size, '--bud-sq': 0 },
          { '--bud-r': size * 1.55, '--bud-sq': size * 0.08, duration: d * 0.28, ease: 'm-fluid' },
          0,
        );
        // 2 · Neck: the droplet pulls away from the button; the neck stretches, thins and snaps.
        tl.to(
          bud,
          {
            '--bud-l': size + snap,
            '--bud-r': size + snap + drop,
            '--bud-sq': size * 0.05,
            duration: d * 0.34,
            ease: 'm-fluid',
          },
          d * 0.22,
        );
        // The filter goes off the moment the neck is broken: what follows is a plain shape.
        tl.call(
          () => {
            off?.();
          },
          [],
          d * 0.56,
        );
        // 3 · Swell: the droplet grows into the input pill and settles at its gap from the button.
        tl.to(bud, { '--bud-l': rest, '--bud-r': total, '--bud-sq': 0, duration: d * 0.5, ease: 'm-fluid' }, d * 0.5);
        tl.to(field, { opacity: 1, duration: sec('--dur-expand-content', el), ease: 'm-out' }, d * 0.75);
      } else {
        const c = sec('--dur-collapse-fluid', el);
        tl.to(field, { opacity: 0, duration: sec('--dur-collapse-content', el), ease: 'm-collapse-content' }, 0);
        // The goo comes back on only for the absorb (the pill first shrinks to a droplet, unfiltered).
        tl.to(
          bud,
          {
            '--bud-l': size + snap,
            '--bud-r': size + snap + drop,
            '--bud-sq': size * 0.05,
            duration: c * 0.4,
            ease: 'm-fluid',
          },
          0,
        );
        tl.call(
          () => {
            if (gooEnabled(goo)) off = gooOn(goo);
          },
          [],
          c * 0.4,
        );
        // The droplet is drawn back: the neck re-forms and the blob melts into the button.
        tl.to(
          bud,
          {
            '--bud-l': size * 0.1,
            '--bud-r': size * 1.15,
            '--bud-sq': size * 0.06,
            duration: c * 0.4,
            ease: 'm-fluid',
          },
          c * 0.4,
        );
        tl.to(bud, { '--bud-l': 0, '--bud-r': size, '--bud-sq': 0, duration: c * 0.25, ease: 'm-fluid' }, c * 0.75);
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
    // Submit bubbles through React: do not submit a surrounding form (#154).
    e.stopPropagation();
    onSearch?.(text);
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape key bubbles from search input
    <div
      ref={mergeRefs(ref, root)}
      className={cx('m-gooey', 'm-gooey-search', className)}
      data-expanded={expanded || undefined}
      {...dataApi({ tone, size, density, motion })}
      style={{ '--gs-field': fieldWidth } as CSSProperties}
      onKeyDown={onKey}
      onBlur={(e) => {
        if (expanded && !e.currentTarget.contains(e.relatedTarget as Node) && text === '') setExpanded(false);
      }}
    >
      <div ref={layer} className="m-goo-layer m-gooey-search-layer" aria-hidden="true">
        <span className="m-gooey-search-base" />
        <span className="m-gooey-search-bud" />
      </div>
      <form role="search" className="m-gooey-search-controls" onSubmit={submit}>
        <button
          ref={button}
          type="button"
          className="m-gooey-search-button m-focus"
          aria-label={label}
          aria-expanded={expanded}
          aria-controls={id}
          // While open the input holds focus: keep it there on press so the blur-when-empty rule
          // cannot close the field before this click toggles it (Safari gives a clicked button no focus).
          onMouseDown={(e) => {
            if (expanded) e.preventDefault();
          }}
          onClick={() => (expanded ? collapse(true) : setExpanded(true))}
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
          <button
            type="button"
            className="m-gooey-search-close m-focus"
            aria-label={closeLabel}
            onClick={() => collapse(true)}
          >
            <Icon name="x" size="sm" />
          </button>
        </div>
      </form>
    </div>
  );
}
