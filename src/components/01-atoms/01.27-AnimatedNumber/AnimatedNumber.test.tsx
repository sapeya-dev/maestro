import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { AnimatedNumber } from './AnimatedNumber';
import { LocaleProvider } from '../../../i18n';

describe('AnimatedNumber', () => {
  it('announces the formatted value once, hides the drums and passes axe', async () => {
    const { container } = render(<AnimatedNumber value={1234} locale="en-US" />);
    expect(screen.getByText('1,234')).toHaveClass('m-sr-only');
    expect(container.querySelector('.m-num-track')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.m-num-digit')).toHaveLength(4);
    expect(await axe(container)).toHaveNoViolations();
  });
  it('keeps digit nodes keyed from the right so the units drum rolls instead of remounting', () => {
    const { container, rerender } = render(<AnimatedNumber value={9} />);
    const units = container.querySelector('.m-num-digit');
    rerender(<AnimatedNumber value={10} />);
    const digits = container.querySelectorAll('.m-num-digit');
    expect(digits).toHaveLength(2);
    expect(digits[1]).toBe(units);
    expect(digits[1]).toHaveAttribute('data-digit', '0');
  });
  it('uses the LocaleProvider locale unless a locale prop is given (#182)', () => {
    const { container, rerender } = render(
      <LocaleProvider locale="es">
        <AnimatedNumber value={1234567.5} />
      </LocaleProvider>,
    );
    expect(container.querySelector('.m-sr-only')).toHaveTextContent('1.234.567,5');
    rerender(
      <LocaleProvider locale="es">
        <AnimatedNumber value={1234567.5} locale="en-US" />
      </LocaleProvider>,
    );
    expect(container.querySelector('.m-sr-only')).toHaveTextContent('1,234,567.5');
  });
  it('defaults to en without a LocaleProvider (#182)', () => {
    const { container } = render(<AnimatedNumber value={1234567.5} />);
    expect(container.querySelector('.m-sr-only')).toHaveTextContent('1,234,567.5');
  });
});

describe('AnimatedNumber non-finite values (#190)', () => {
  it.each([NaN, Infinity, -Infinity])('renders nothing for %s instead of NaN or infinity', (value) => {
    const { container } = render(<AnimatedNumber value={value} locale="en" />);
    expect(container.textContent).toBe('');
    expect(container.querySelector('.m-num-track')?.children).toHaveLength(0);
  });
});
