import { useCallback, useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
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

/**
 * Accessible CSS scroll-snap carousel organism (D3 / V1 / U12):
 * - Next card partly visible (85% slide basis) for the illusion of completeness.
 * - Prev/next buttons, per-slide dots, ArrowLeft/Right/Home/End keyboard navigation.
 * - Mandatory visible Pause/Play control whenever `autoPlayMs` is enabled.
 */
export function Carousel({ label, slides, autoPlayMs, density, motion, className }: CarouselProps) {
  const { t } = useLocale();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex((next + count) % count);
    },
    [count],
  );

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
      <div className="m-carousel-track" aria-live={autoPlayMs && !paused ? 'off' : 'polite'}>
        {slides.map((slide, i) => (
          <div
            key={slide.id}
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
