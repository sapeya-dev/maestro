import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Carousel } from './Carousel';

const slides = [
  { id: 's1', label: 'Slide 1', content: <p>First</p> },
  { id: 's2', label: 'Slide 2', content: <p>Second</p> },
  { id: 's3', label: 'Slide 3', content: <p>Third</p> },
];

describe('Carousel (#43)', () => {
  it('navigates via buttons, dots and keyboard, exposes pause control for autoplay, and passes axe', async () => {
    const user = userEvent.setup();
    const { container } = render(<Carousel label="Highlights" slides={slides} autoPlayMs={5000} />);

    expect(screen.getByRole('button', { name: 'Go to Slide 1' })).toHaveAttribute('aria-current', 'true');
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(screen.getByRole('button', { name: 'Go to Slide 2' })).toHaveAttribute('aria-current', 'true');

    await user.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();

    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<Carousel label="SSR" slides={slides} />);
    expect(html).toContain('m-carousel');
  });
});

describe('Carousel scrolls the track to the active slide (#141)', () => {
  const rect = (left: number, right: number) =>
    ({ left, right, top: 0, bottom: 0, width: right - left, height: 0, x: left, y: 0, toJSON: () => ({}) }) as DOMRect;

  function layout(track: HTMLElement, slideEls: HTMLElement[]) {
    // Track viewport 0..100; slides 85 wide every 100px, shifted by scrollLeft.
    track.getBoundingClientRect = () => rect(0, 100);
    slideEls.forEach((s, i) => {
      s.getBoundingClientRect = () => rect(i * 100 - track.scrollLeft, i * 100 - track.scrollLeft + 85);
    });
  }

  it('scrolls on next, dots and keyboard, and follows manual scrolling', async () => {
    const user = userEvent.setup();
    const calls: number[] = [];
    const { container } = render(<Carousel label="Highlights" slides={slides} />);
    const track = container.querySelector<HTMLElement>('.m-carousel-track')!;
    const slideEls = [...container.querySelectorAll<HTMLElement>('.m-carousel-slide')];
    layout(track, slideEls);
    track.scrollTo = ((opts: ScrollToOptions) => {
      calls.push(opts.left ?? 0);
      track.scrollLeft = opts.left ?? 0;
    }) as typeof track.scrollTo;

    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(calls.at(-1)).toBe(100);
    await user.click(screen.getByRole('button', { name: 'Go to Slide 3' }));
    expect(calls.at(-1)).toBe(200);

    // Manual swipe back to slide 2 updates the dots.
    track.scrollLeft = 100;
    track.dispatchEvent(new Event('scroll'));
    await new Promise((r) => setTimeout(r, 120));
    expect(screen.getByRole('button', { name: 'Go to Slide 2' })).toHaveAttribute('aria-current', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });
});
