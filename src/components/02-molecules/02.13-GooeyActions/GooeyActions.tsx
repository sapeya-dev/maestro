import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from 'react';
import { isReduced, sec } from '../../../motion/register';
import { gooEnabled, gooOn } from '../../../motion/goo';
import { useMotion } from '../../../motion/useMotion';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { mergeRefs } from '../../../utils/mergeRefs';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import './GooeyActions.css';

export interface GooeyAction {
  id: string;
  /** Accessible name (shown in a tooltip-like label beside the blob on hover / focus). */
  label: string;
  icon: IconSource;
  onSelect?: () => void;
  disabled?: boolean;
}

export interface GooeyActionsProps extends Pick<DataApi, 'tone' | 'size' | 'density' | 'motion'> {
  /** Accessible name of the main button ("Crear"). */
  label: string;
  icon?: IconSource;
  actions: GooeyAction[];
  /** Where the actions bud out. up / down are vertical; start / end follow the direction. */
  direction?: 'up' | 'down' | 'start' | 'end';
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  ref?: Ref<HTMLDivElement>;
  className?: string;
}

/**
 * GooeyActions (molecule): a round action button whose secondary actions bud out of it like
 * metaballs and merge back on close. Two layers: a shape layer (one blob per button, same fill)
 * under the SVG goo filter, and a controls layer with the real buttons (icons, labels) that is
 * never filtered, so icons stay crisp. The filter is on only while the blobs move.
 * Reduced motion / data-motion="none": the actions fade in place, no goo, no travel.
 * A11y: the main button has aria-expanded / aria-controls; opening moves focus to the first action,
 * arrows move between actions, Escape closes and returns focus to the main button; choosing an
 * action closes. Outside pointerdown closes.
 */
export function GooeyActions({
  label,
  icon = 'plus',
  actions,
  direction = 'up',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  tone,
  size,
  density,
  motion,
  ref,
  className,
}: GooeyActionsProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const first = useRef(true);

  useMotion(
    root,
    ({ reduce, gsap }) => {
      const el = root.current;
      const goo = layer.current;
      if (!el || !goo) return;
      const blobs = [...goo.querySelectorAll<HTMLElement>('.m-gooey-blob:not(.m-gooey-blob-main)')];
      const ctrls = [...el.querySelectorAll<HTMLElement>('.m-gooey-action')];
      const rtl = getComputedStyle(el).direction === 'rtl';
      const gap =
        parseFloat(getComputedStyle(el).getPropertyValue('--gooey-gap')) *
        (getComputedStyle(el).getPropertyValue('--gooey-gap').includes('rem')
          ? parseFloat(getComputedStyle(document.documentElement).fontSize)
          : 1);
      // Measured, not read from the token: --gooey-step is a calc() that getComputedStyle may not resolve.
      const mainBlob = goo.querySelector<HTMLElement>('.m-gooey-blob-main')!;
      const d = (mainBlob.offsetHeight + (blobs[0]?.offsetHeight ?? 0)) / 2;
      const axis = direction === 'up' || direction === 'down' ? 'y' : 'x';
      const sign = direction === 'up' ? -1 : direction === 'down' ? 1 : (direction === 'end') !== rtl ? 1 : -1;
      const quiet = reduce || isReduced(el);
      const instant = first.current || quiet;
      first.current = false;
      gsap.killTweensOf([...blobs, ...ctrls]);
      const targets = (i: number) => ({ [axis]: open ? sign * (d + gap) * (i + 1) : 0 });
      if (instant) {
        blobs.forEach((b, i) => {
          gsap.set(b, { ...targets(i), scale: open ? 1 : 0.4, opacity: open ? 1 : 0 });
        });
        ctrls.forEach((c, i) => {
          gsap.set(c, { ...targets(i), opacity: open ? 1 : 0 });
        });
        return;
      }
      const off = gooEnabled(goo) ? gooOn(goo) : null;
      const tl = gsap.timeline({ onComplete: () => off?.() });
      const stag = sec('--dur-stagger', el);
      if (open) {
        tl.to(
          blobs,
          {
            ...{ [axis]: (i: number) => sign * (d + gap) * (i + 1) },
            scale: 1,
            opacity: 1,
            duration: sec('--dur-expand-fluid', el),
            ease: 'm-fluid',
            stagger: stag,
          },
          0,
        );
        tl.to(
          ctrls,
          {
            ...{ [axis]: (i: number) => sign * (d + gap) * (i + 1) },
            opacity: 1,
            duration: sec('--dur-expand-fluid', el),
            ease: 'm-fluid',
            stagger: stag,
          },
          0,
        );
      } else {
        // Close: faster, ease-in (M18); last action returns first.
        tl.to(
          blobs,
          {
            [axis]: 0,
            scale: 0.4,
            opacity: 0,
            duration: sec('--dur-collapse-fluid', el),
            ease: 'm-fluid',
            stagger: { each: stag, from: 'end' },
          },
          0,
        );
        tl.to(
          ctrls,
          {
            [axis]: 0,
            opacity: 0,
            duration: sec('--dur-collapse-fluid', el),
            ease: 'm-fluid',
            stagger: { each: stag, from: 'end' },
          },
          0,
        );
      }
    },
    [open, direction, actions.length],
  );

  // Focus: into the first action on open, back to the main button on close (only if focus was inside).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (open) {
      el.querySelector<HTMLElement>('.m-gooey-action:not(:disabled)')?.focus();
    } else if (el.contains(document.activeElement) && document.activeElement !== main.current) {
      main.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  });

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setOpen(false);
      main.current?.focus();
      return;
    }
    const items = [...(root.current?.querySelectorAll<HTMLElement>('.m-gooey-action:not(:disabled)') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    const vertical = direction === 'up' || direction === 'down';
    const rtl = getComputedStyle(root.current!).direction === 'rtl';
    const fwd = vertical
      ? direction === 'up'
        ? 'ArrowUp'
        : 'ArrowDown'
      : (direction === 'end') !== rtl
        ? 'ArrowRight'
        : 'ArrowLeft';
    const back = vertical
      ? direction === 'up'
        ? 'ArrowDown'
        : 'ArrowUp'
      : (direction === 'end') !== rtl
        ? 'ArrowLeft'
        : 'ArrowRight';
    let next = -1;
    if (e.key === fwd) next = (at + 1) % items.length;
    else if (e.key === back) next = (at - 1 + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next < 0) return;
    e.preventDefault();
    items[next].focus();
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape key bubbles from child controls
    <div
      ref={mergeRefs(ref, root)}
      className={cx('m-gooey', 'm-gooey-actions', className)}
      data-open={open || undefined}
      data-direction={direction}
      {...dataApi({ tone, size, density, motion })}
      onKeyDown={onKey}
    >
      <div ref={layer} className="m-goo-layer m-gooey-layer" aria-hidden="true">
        <span className="m-gooey-blob m-gooey-blob-main" />
        {actions.map((a) => (
          <span key={a.id} className="m-gooey-blob" />
        ))}
      </div>
      <div className="m-gooey-controls">
        <button
          ref={main}
          type="button"
          className="m-gooey-main m-focus"
          aria-label={label}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            // A toggle: clicking the main button while open reabsorbs the actions. Focus is set
            // explicitly (Safari does not focus a clicked button).
            main.current?.focus();
            setOpen(!open);
          }}
        >
          <Icon name={open ? 'x' : icon} />
        </button>
        <div id={id} role="group" aria-label={label} className="m-gooey-list" inert={!open || undefined}>
          {actions.map((a) => (
            <button
              key={a.id}
              type="button"
              className="m-gooey-action m-focus"
              aria-label={a.label}
              disabled={a.disabled}
              onClick={() => {
                a.onSelect?.();
                setOpen(false);
              }}
            >
              <Icon name={a.icon} size="sm" />
              <span className="m-gooey-action-label" aria-hidden="true">
                {a.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
