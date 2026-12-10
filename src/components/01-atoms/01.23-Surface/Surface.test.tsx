import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Surface } from './Surface';

describe('Surface', () => {
  it('nested surfaces get radius = outer − border − padding (E7)', () => {
    const { container } = render(<Surface padding="md"><Surface data-testid="in">x</Surface></Surface>);
    const inner = screen.getByTestId('in');
    expect(inner.style.getPropertyValue('--surface-radius')).toBe('max(0px, calc(var(--radius-2xl) - var(--space-0) - var(--space-4)))');
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue('--surface-radius')).toBe('var(--radius-2xl)');
  });
  it('danger zone has icon + title, not stripes alone (E2)', async () => {
    const { container } = render(<Surface as="section" aria-label="Zona peligrosa" danger="full" dangerTitle="Eliminar cuenta"><p>Esto no se puede deshacer.</p></Surface>);
    const s = screen.getByRole('region', { name: 'Zona peligrosa' });
    expect(s).toHaveAttribute('data-danger', 'full');
    expect(s.querySelector('.m-surface-danger-title svg')).not.toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('stripes are solid SVG pattern shapes, no gradient (E2)', () => {
    const { container } = render(<><Surface danger="full">a</Surface><Surface danger="band">b</Surface></>);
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
