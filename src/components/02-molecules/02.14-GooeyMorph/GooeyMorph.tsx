import { useLayoutEffect, useRef, type KeyboardEvent, type Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { ensureMotion, isReduced, sec } from '../../../motion/register';
import { gooEnabled, gooOn } from '../../../motion/goo';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import './GooeyMorph.css';

export interface GooeyMorphOption {
  value: string;
  label: string;
  icon?: IconSource;
  disabled?: boolean;
}

export interface GooeyMorphProps extends Pick<DataApi, 'tone' | 'size' | 'density' | 'motion'> {
  /** Accessible name of the radiogroup. */
  label: string;
  options: GooeyMorphOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/**
 * GooeyMorph (molecule): morph-move selection. A liquid drop marks the chosen option of a
 * radiogroup; when the choice changes, the drop at the old place stays behind and shrinks while the
 * new drop grows at the target, and the goo filter joins them with a neck that stretches and snaps.
 * Only the drops (shapes) are filtered; labels and icons sit in a layer above, crisp.
 * The filter is on only during the move. Reduced motion / data-motion="none": the drop jumps, no goo.
 * Keyboard: radiogroup pattern, one tab stop, ← → (mirrored in RTL) Home End.
 */
export function GooeyMorph({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  tone,
  size,
  density,
  motion,
  ref,
  className,
}: GooeyMorphProps) {
  const [current, setCurrent] = useControllableState(value, defaultValue ?? options[0]?.value ?? '', onValueChange);
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const prev = useRef<string | null>(null);
  const moving = useRef(false);

  const dropRect = (v: string) => {
    const el = root.current!;
    const item = el.querySelector<HTMLElement>(`[data-value="${CSS.escape(v)}"]`);
    if (!item) return null;
    const r = item.getBoundingClientRect();
    const base = el.getBoundingClientRect();
    return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
  };

  useMotion(
    root,
    ({ reduce, gsap }) => {
      const goo = layer.current;
      const el = root.current;
      if (!goo || !el) return;
      const drop = goo.querySelector<HTMLElement>('.m-gooey-drop');
      const to = dropRect(current);
      if (!drop || !to) return;
      const before = prev.current;
      prev.current = current;
      const quiet = reduce || isReduced(el);
      gsap.killTweensOf(drop);
      goo.querySelectorAll('.m-gooey-drop-ghost').forEach((g) => g.remove());
      if (before === null || before === current || quiet) {
        gsap.set(drop, { x: to.x, y: to.y, width: to.w, height: to.h, scale: 1, opacity: 1 });
        return;
      }
      const from = dropRect(before);
      const off = gooEnabled(goo) ? gooOn(goo) : null;
      const d = sec('--dur-expand-fluid', el);
      // While the drop travels, the ResizeObserver must not snap it to the target.
      moving.current = true;
      // Old drop: stays, shrinks and fades (the tail).
      if (from) {
        const ghost = drop.cloneNode(false) as HTMLElement;
        ghost.classList.add('m-gooey-drop-ghost');
        goo.append(ghost);
        gsap.set(ghost, { x: from.x, y: from.y, width: from.w, height: from.h });
        gsap.to(ghost, {
          scale: 0.2,
          opacity: 0,
          duration: d * 0.8,
          ease: 'm-fluid',
          onComplete: () => ghost.remove(),
        });
      }
      // New drop: leaves the old place stretched along the travel axis (anticipation), then moves
      // to the target and settles; the goo joins it to the shrinking ghost with a neck.
      const horiz = !from || Math.abs(to.x - from.x) >= Math.abs(to.y - from.y);
      const tl = gsap.timeline({
        onComplete: () => {
          moving.current = false;
          goo.querySelectorAll('.m-gooey-drop-ghost').forEach((g) => g.remove());
          off?.();
        },
      });
      const start = from ?? to;
      tl.set(drop, { x: start.x, y: start.y, width: start.w, height: start.h, opacity: 1, scale: 1 });
      tl.to(
        drop,
        {
          [horiz ? 'scaleX' : 'scaleY']: 1.25,
          [horiz ? 'scaleY' : 'scaleX']: 0.85,
          duration: d * 0.25,
          ease: 'm-fluid',
        },
        0,
      );
      tl.to(drop, { x: to.x, y: to.y, width: to.w, height: to.h, duration: d * 0.6, ease: 'm-fluid' }, d * 0.15);
      tl.to(drop, { scaleX: 1, scaleY: 1, duration: d * 0.35, ease: 'm-fluid' }, d * 0.65);
    },
    [current],
  );

  // Resize: keep the drop on its option.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      if (moving.current) return;
      const drop = layer.current?.querySelector<HTMLElement>('.m-gooey-drop');
      const to = dropRect(current);
      if (drop && to) ensureMotion().set(drop, { x: to.x, y: to.y, width: to.w, height: to.h });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [current]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const el = root.current!;
    const radios = [...el.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')];
    const at = radios.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const rtl = getComputedStyle(el).direction === 'rtl';
    const step = { ArrowRight: rtl ? -1 : 1, ArrowDown: 1, ArrowLeft: rtl ? 1 : -1, ArrowUp: -1 }[e.key];
    let next = -1;
    if (step) next = (at + step + radios.length) % radios.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = radios.length - 1;
    if (next < 0) return;
    e.preventDefault();
    radios[next].focus();
    setCurrent(radios[next].dataset.value!);
  };
  const focusable = options.some((o) => o.value === current && !o.disabled)
    ? current
    : options.find((o) => !o.disabled)?.value;

  return (
    <div
      ref={mergeRefs(ref, root)}
      role="radiogroup"
      aria-label={label}
      className={cx('m-gooey', 'm-gooey-morph', className)}
      {...dataApi({ tone, size, density, motion })}
      onKeyDown={onKey}
    >
      <div ref={layer} className="m-goo-layer m-gooey-morph-layer" aria-hidden="true">
        <span className="m-gooey-drop" />
      </div>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === current}
          tabIndex={o.value === focusable ? 0 : -1}
          disabled={o.disabled}
          data-value={o.value}
          className="m-gooey-morph-item m-focus"
          onClick={() => setCurrent(o.value)}
        >
          {o.icon && <Icon name={o.icon} size="sm" />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}
