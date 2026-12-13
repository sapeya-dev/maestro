import { render, screen } from '@testing-library/react';
import { Bell, Star } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { icons, registerIcons, type IconName } from '../../../icons/registry';
import css from './Icon.css?raw';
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

  it('renders every registry glyph decorative, and a label removes aria-hidden (#7)', () => {
    for (const name of ['calendar', 'upload', 'filter', 'sort'] as const) expect(icons).toHaveProperty(name);
    for (const name of Object.keys(icons) as IconName[]) {
      const { container, unmount } = render(<Icon name={name} />);
      const svg = container.querySelector('svg');
      expect(svg, name).not.toBeNull();
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      unmount();
    }
    const { container } = render(<Icon name="check" label="Hecho" />);
    expect(container.querySelector('svg')).not.toHaveAttribute('aria-hidden');
    expect(screen.getByRole('img', { name: 'Hecho' })).toBeInTheDocument();
  });

  it('mirrors arrows and chevrons in RTL, not clocks or media controls', () => {
    const { container, rerender } = render(<Icon name="chevron-right" />);
    expect(container.querySelector('svg')).toHaveAttribute('data-mirror', 'true');
    rerender(<Icon name="arrow-right" />);
    expect(container.querySelector('svg')).toHaveAttribute('data-mirror', 'true');
    rerender(<Icon name="clock" />);
    expect(container.querySelector('svg')).not.toHaveAttribute('data-mirror');
    rerender(<Icon name="play" />);
    expect(container.querySelector('svg')).not.toHaveAttribute('data-mirror');
    rerender(<Icon name="chevron-down" />);
    expect(container.querySelector('svg')).toHaveAttribute('data-mirror', 'true');
    expect(css).toMatch(/\.m-icon\[data-mirror\]:dir\(rtl\)\s*\{[^}]*scale:\s*-1 1/);
  });

  it('registerIcons adds a glyph without widening IconName', () => {
    registerIcons({ brand: Star });
    const { container } = render(<Icon name="brand" />);
    expect(container.querySelector('svg')).toHaveClass('lucide-star');
    registerIcons({ check: Star });
    const swapped = render(<Icon name="check" />);
    expect(swapped.container.querySelector('svg')).toHaveClass('lucide-star');
    registerIcons({ check: icons.check });
  });
});
