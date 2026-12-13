import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import css from './Textarea.css?raw';
import { Textarea } from './Textarea';

const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
  sel: m[1].trim(),
  body: m[2],
}));
const rule = (sel: string) => rules.filter((r) => r.sel === sel).at(-1);

describe('Textarea', () => {
  it('has a floating label and passes axe', async () => {
    const { container } = render(<Textarea label="Comentario" />);
    expect(screen.getByLabelText('Comentario').tagName).toBe('TEXTAREA');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('counts characters against maxLength and supports invalid', async () => {
    render(<Textarea label="Bio" maxLength={20} invalid />);
    const area = screen.getByLabelText('Bio');
    await userEvent.type(area, 'Hola');
    expect(screen.getByText('4/20')).toBeInTheDocument();
    expect(area).toHaveAttribute('aria-invalid', 'true');
  });

  it('is never resized by hand; grows between minRows and maxRows, or fills its container', () => {
    const { container, rerender } = render(<Textarea label="Nota" minRows={2} maxRows={6} />);
    const area = screen.getByLabelText('Nota');
    expect(getComputedStyle(area).resize).toBe('none');
    expect(area).toHaveAttribute('rows', '2');
    const wrap = container.querySelector('.m-textarea') as HTMLElement;
    expect(wrap.style.getPropertyValue('--ta-min-rows')).toBe('2');
    expect(wrap.style.getPropertyValue('--ta-max-rows')).toBe('6');
    expect(wrap).not.toHaveAttribute('data-fill');
    rerender(<Textarea label="Nota" fill />);
    expect(container.querySelector('.m-textarea')).toHaveAttribute('data-fill');
  });

  it('label band: an opaque strip covers the control padding so scrolled lines stay under the label (#64)', () => {
    const band = /--ta-label-band:\s*([^;]+)/.exec(rule('.m-textarea')?.body ?? '')?.[1].trim();
    const control = rule('.m-textarea .m-field-control');
    const strip = rule('.m-textarea .m-field-stack::after');
    const label = rule('.m-textarea .m-field-label');
    expect(band).toMatch(/^calc\(/);
    expect(control?.body).toContain('padding-block-start: var(--ta-label-band)');
    expect(strip?.body).toContain('block-size: var(--ta-label-band)');
    expect(strip?.body).toContain('var(--field-bg)');
    expect(strip?.body).toMatch(/pointer-events:\s*none/);
    expect(strip?.body).toMatch(/z-index:\s*1/);
    expect(label?.body).toMatch(/z-index:\s*2/);
    expect(label?.body).toContain('align-self: start');
    expect(label?.body).toContain('margin-block-start:');
  });
});
