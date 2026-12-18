import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { cssPx } from '../../../test/cssCalc';
import { nestedRadius } from '../../../utils/nestedRadius';
import { Surface } from './Surface';

describe('Surface', () => {
  it('nested surfaces get radius = outer − padding (− border when bordered), never 0 (E7)', () => {
    const { container } = render(
      <Surface padding="md">
        <Surface data-testid="in" padding="sm">
          x
        </Surface>
      </Surface>,
    );
    const inner = screen.getByTestId('in');
    const outer = container.firstElementChild as HTMLElement;
    expect(outer.style.getPropertyValue('--surface-radius')).toBe('var(--radius-2xl)');
    // No border on a solid surface: the border term is 0px (a unitless 0 would invalidate the calc and square the corners).
    expect(outer.style.getPropertyValue('--border-w')).toBe('0px');
    const r = cssPx(inner.style.getPropertyValue('--surface-radius'));
    expect(r).toBeGreaterThan(0);
    expect(r).toBe(cssPx('var(--radius-2xl)') - cssPx('var(--space-4)')); // 24 − 16 = 8
  });
  it('a bordered variant subtracts its real border width', () => {
    const { container } = render(
      <Surface variant="outline" padding="md">
        <Surface data-testid="in">x</Surface>
      </Surface>,
    );
    const outer = container.firstElementChild as HTMLElement;
    expect(outer.style.getPropertyValue('--border-w')).toBe('var(--border-width)');
    const r = cssPx(screen.getByTestId('in').style.getPropertyValue('--surface-radius'));
    expect(r).toBe(24 - 16 - 1);
  });
  it('never clamps to a square corner: floor is --radius-min', () => {
    expect(cssPx(nestedRadius('var(--radius-lg)', 'var(--space-6)'))).toBe(cssPx('var(--radius-min)'));
    expect(cssPx('var(--radius-min)')).toBeGreaterThan(0);
  });
  it('the CSS uses the same formula (Surface panel, Menu item, Select option, Segmented, Notch)', async () => {
    const files = import.meta.glob('../../**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<
      string,
      string
    >;
    const all = Object.entries(files).filter(([k]) => /Surface|Menu|Select|Segmented|NotchPanel/.test(k));
    expect(all.length).toBeGreaterThanOrEqual(5);
    for (const [k, css] of all) {
      expect(css, k).not.toMatch(/max\(0px,\s*calc/);
    }
    const menu = all.find(([k]) => k.includes('Menu.css'))![1];
    expect(menu).toMatch(
      /max\(calc\(var\(--menu-radius\) - var\(--menu-pad\) - var\(--border-width\)\), var\(--radius-min\)\)/,
    );
  });
  it('danger zone has icon + title, not stripes alone (E2)', async () => {
    const { container } = render(
      <Surface as="section" aria-label="Zona peligrosa" danger="full" dangerTitle="Eliminar cuenta">
        <p>Esto no se puede deshacer.</p>
      </Surface>,
    );
    const s = screen.getByRole('region', { name: 'Zona peligrosa' });
    expect(s).toHaveAttribute('data-danger', 'full');
    expect(s.querySelector('.m-surface-danger-title svg')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('stripes are solid SVG pattern shapes, no gradient (E2)', () => {
    const { container } = render(
      <>
        <Surface danger="full">a</Surface>
        <Surface danger="band">b</Surface>
      </>,
    );
    const stripes = container.querySelectorAll('svg.m-surface-stripes');
    expect(stripes).toHaveLength(2);
    stripes.forEach((svg) => {
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg.querySelector('pattern')?.getAttribute('patternTransform')).toBe('rotate(45)');
    });
  });
  it('notch badge slot (E11)', () => {
    const { container } = render(<Surface notchBadge={<span>✓</span>}>Plan</Surface>);
    expect(container.querySelector('[data-notch] .m-surface-notch-badge')).toHaveTextContent('✓');
  });
});
