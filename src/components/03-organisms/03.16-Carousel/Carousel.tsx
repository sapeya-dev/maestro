import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
import { isReduced } from '../../../motion/register';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { isRtl } from '../../../utils/direction';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { IconButton } from '../../01-atoms/01.25-IconButton/IconButton';
import './Carousel.css';

export interface CarouselSlide {
  readonly id: string;
  readonly label: string;
  readonly content: ReactNode;
}

export interface CarouselProps extends Pick<DataApi, 'density' | 'motion'> {
  /** Accessible name of the carousel region. */
  label: string;
  slides: ReadonlyArray<CarouselSlide>;
  /** Optional autoplay interval in ms; always paired with a visible Pause/Play toggle (U12). */
  autoPlayMs?: number;
  className?: string;
}

/** Distance between the start edge of the track's content box and the start edge of a slide. */
function startOffset(track: HTMLElement, slide: HTMLElement, rtl: boolean) {
  const t = track.getBoundingClientRect();
  const s = slide.getBoundingClientRect();
  return rtl ? t.right - track.clientLeft - s.right : s.left - t.left - track.clientLeft;
}

/**
 * Accessible CSS scroll-snap carousel organism (D3 / V1 / U12):
 * - Next card partly visible (85% slide basis) for the illusion of completeness.
 * - Prev/next buttons, per-slide dots, ArrowLeft/Right/Home/End keyboard navigation.
 * - Mandatory visible Pause/Play control whenever `autoPlayMs` is enabled.
 * - Buttons, dots, keyboard and autoplay scroll the track to the active slide, and swiping
 *   the track updates the active slide (#141).
 */
export function Carousel({ label, slides, autoPlayMs, density, motion, className }: CarouselProps) {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const slideEls = useRef<Array<HTMLDivElement | null>>([]);
  // Scroll position requested by the controls, and where the track was before; the scroll it
  // causes must not be read back as a swipe.
  const programmatic = useRef<{ target: number; from: number } | null>(null);
  const scrollTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const count = slides.length;
  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex((next + count) % count);
    },
    [count],
  );

  // Scroll the track so the active slide sits at the start edge (#141).
  useEffect(() => {
    const el = track.current;
    const slide = slideEls.current[index];
    if (!el || !slide) return;
    const delta = startOffset(el, slide, isRtl(el));
    if (Math.abs(delta) < 1) return;
    const left = el.scrollLeft + delta;
    programmatic.current = { target: left, from: el.scrollLeft };
    if (typeof el.scrollTo === 'function') el.scrollTo({ left, behavior: isReduced(el) ? 'auto' : 'smooth' });
    else el.scrollLeft = left;
  }, [index]);

  useEffect(() => () => clearTimeout(scrollTimer.current), []);

  // A swipe or manual scroll makes the slide nearest the start edge the active one (#141).
  const onScroll = () => {
    clearTimeout(scrollTimer.current);
    scrollTimer.current = setTimeout(() => {
      const el = track.current;
      if (!el) return;
      const rtl = isRtl(el);
      let best = 0;
      let bestDistance = Infinity;
      slideEls.current.slice(0, count).forEach((slide, i) => {
        if (!slide) return;
        const d = Math.abs(startOffset(el, slide, rtl));
        if (d < bestDistance - 0.5) {
          best = i;
          bestDistance = d;
        }
      });
      const pending = programmatic.current;
      if (pending) {
        const atTarget = Math.abs(el.scrollLeft - pending.target) < 2;
        const moved = Math.abs(el.scrollLeft - pending.from) >= 1;
        // Still travelling to the requested slide: wait. A track that never moved (no scroll
        // support) does not block later swipes.
        if (!atTarget && moved) return;
        programmatic.current = null;
        if (atTarget) return;
      }
      setIndex(best);
    }, 80);
  };

  useEffect(() => {
    if (!autoPlayMs || paused || count <= 1) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), autoPlayMs);
    return () => window.clearInterval(id);
  }, [autoPlayMs, paused, count]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const rtl = isRtl(event.currentTarget);
      if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
        event.preventDefault();
        goTo(index + 1);
      } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
        event.preventDefault();
        goTo(index - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(count - 1);
      }
    },
    [goTo, index, count],
  );

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- carousel container listens for arrow keys from child controls
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cx('m-carousel', className)}
      {...dataApi({ density, motion })}
      onKeyDown={onKeyDown}
    >
      <div
        ref={track}
        className="m-carousel-track"
        aria-live={autoPlayMs && !paused ? 'off' : 'polite'}
        onScroll={onScroll}
      >
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            ref={(node) => {
              slideEls.current[i] = node;
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={t('carousel.slide', { label: slide.label, index: i + 1, count })}
            data-active={i === index || undefined}
            className="m-carousel-slide"
          >
            {slide.content}
          </div>
        ))}
      </div>

      <div className="m-carousel-controls">
        <div className="m-carousel-nav">
          <IconButton
            size="sm"
            variant="outline"
            icon="chevron-left"
            label={t('carousel.previous')}
            onClick={() => goTo(index - 1)}
          />
          <IconButton
            size="sm"
            variant="outline"
            icon="chevron-right"
            label={t('carousel.next')}
            onClick={() => goTo(index + 1)}
          />
          {autoPlayMs !== undefined && autoPlayMs > 0 && (
            <Button size="sm" variant="ghost" onClick={() => setPaused((p) => !p)}>
              {paused ? t('carousel.play') : t('carousel.pause')}
            </Button>
          )}
        </div>

        <div className="m-carousel-dots" role="group" aria-label={t('carousel.pagination')}>
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              className="m-carousel-dot m-focus"
              aria-label={t('carousel.goTo', { label: slide.label })}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
