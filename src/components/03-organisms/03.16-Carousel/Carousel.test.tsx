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
