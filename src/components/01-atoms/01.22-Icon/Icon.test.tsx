import { render, screen } from '@testing-library/react';
import { Bell } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Icon } from './Icon';

describe('Icon', () => {
  it('renders a real svg, decorative by default', () => {
    const { container } = render(<Icon name="check" />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('m-icon');
  });

  it('is informative with a label, accepts Lucide components and passes axe', async () => {
    const { container } = render(<Icon name={Bell} label="Avisos" size="lg" />);
    expect(screen.getByRole('img', { name: 'Avisos' })).toHaveAttribute('data-size', 'lg');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('nudges off-balance glyphs optically (E8)', () => {
    const { container } = render(<Icon name="play" />);
    expect(container.querySelector('svg')).toHaveAttribute('data-optical', 'x');
  });
});
