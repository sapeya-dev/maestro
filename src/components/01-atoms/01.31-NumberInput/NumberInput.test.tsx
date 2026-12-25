import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '../../../i18n';
import { axe } from '../../../test/axe';
import { setReducedMotion } from '../../../test/setup';
import { MASK_PATTERNS, maskValue } from './mask';
import { NumberInput } from './NumberInput';

describe('NumberInput', () => {
  it('formats with Intl on blur, sets inputMode, and passes axe', async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <LocaleProvider locale="en-US">
        <NumberInput
          label="Amount"
          variant="currency"
          currency="USD"
          defaultValue={1234.5}
          onValueChange={onValueChange}
        />
      </LocaleProvider>,
    );
    const input = screen.getByRole('spinbutton', { name: 'Amount' });
    expect(input).toHaveAttribute('inputmode', 'decimal');
    expect(input).toHaveValue('$1,234.50');

    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, '2500.75');
    fireEvent.blur(input);
    expect(onValueChange).toHaveBeenLastCalledWith(2500.75);
    expect(input).toHaveValue('$2,500.75');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('steps via labelled buttons and arrow keys within min/max, ignoring wheel', async () => {
    render(<NumberInput label="Quantity" defaultValue={5} min={0} max={10} step={2} precision={0} />);
    const input = screen.getByRole('spinbutton', { name: 'Quantity' });
    expect(input).toHaveAttribute('inputmode', 'numeric');

    await userEvent.click(screen.getByRole('button', { name: 'Increase value' }));
    expect(input).toHaveAttribute('aria-valuenow', '6');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveAttribute('aria-valuenow', '4');

    fireEvent.keyDown(input, { key: 'End' });
    expect(input).toHaveAttribute('aria-valuenow', '10');
    expect(screen.getByRole('button', { name: 'Increase value' })).toBeDisabled();

    fireEvent.keyDown(input, { key: 'Home' });
    expect(input).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByRole('button', { name: 'Decrease value' })).toBeDisabled();

    // Mouse wheel never alters value
    fireEvent.wheel(input, { deltaY: -100 });
    expect(input).toHaveAttribute('aria-valuenow', '0');
  });

  it('supports percent variant, unit suffix, RTL, reduced motion, and SSR', async () => {
    setReducedMotion(true);
    try {
      const { container } = render(
        <div dir="rtl">
          <NumberInput label="Discount" variant="percent" defaultValue={15} unit="pts" />
        </div>,
      );
      expect(screen.getByRole('spinbutton', { name: 'Discount' })).toHaveValue('15%');
      expect(await axe(container)).toHaveNoViolations();
    } finally {
      setReducedMotion(false);
    }

    const html = renderToString(<NumberInput label="Weight" defaultValue={42} unit="kg" />);
    expect(html).toContain('role="spinbutton"');
  });

  it('follows the step grid from min with arrows and stepper buttons (#201)', () => {
    const value = (c: HTMLElement) => c.querySelector('[role=spinbutton]')!.getAttribute('aria-valuenow');
    const key = (c: HTMLElement, k: string) => fireEvent.keyDown(c.querySelector('[role=spinbutton]')!, { key: k });

    const a = render(<NumberInput label="A" defaultValue={0.5} min={0.5} step={1} />);
    key(a.container, 'ArrowUp');
    expect(value(a.container)).toBe('1.5');
    key(a.container, 'ArrowUp');
    expect(value(a.container)).toBe('2.5');
    key(a.container, 'ArrowDown');
    expect(value(a.container)).toBe('1.5');
    a.unmount();

    const b = render(<NumberInput label="B" defaultValue={3} step={5} />);
    key(b.container, 'ArrowUp');
    expect(value(b.container)).toBe('5');
    key(b.container, 'ArrowDown');
    expect(value(b.container)).toBe('0');
    key(b.container, 'ArrowDown');
    expect(value(b.container)).toBe('-5');
    b.unmount();

    const c = render(<NumberInput label="C" defaultValue={7} min={0} max={10} step={3} />);
    key(c.container, 'End');
    expect(value(c.container)).toBe('10');
    key(c.container, 'ArrowDown');
    expect(value(c.container)).toBe('9');
    key(c.container, 'PageDown');
    expect(value(c.container)).toBe('0');
    c.unmount();

    const d = render(<NumberInput label="D" defaultValue={0.3} step={0.1} />);
    key(d.container, 'ArrowUp');
    expect(value(d.container)).toBe('0.4');
    d.unmount();
  });
});

describe('NumberInput locale decimals (#121)', () => {
  it.each(['es', 'de'])('keeps a decimal value after focus and blur without edits in locale=%s', async (locale) => {
    const onValueChange = vi.fn();
    render(
      <LocaleProvider locale={locale}>
        <NumberInput label="Precio" defaultValue={1234.5} onValueChange={onValueChange} />
      </LocaleProvider>,
    );
    const input = screen.getByRole('spinbutton', { name: 'Precio' });
    const shown = (input as HTMLInputElement).value;
    await userEvent.click(input);
    expect(input).toHaveValue('1234,5');
    await userEvent.tab();
    expect(input).toHaveValue(shown);
    expect(input).toHaveAttribute('aria-valuenow', '1234.5');
    expect(onValueChange).not.toHaveBeenCalledWith(12345);
  });

  it('keeps the stepped value when blurring after keyboard and button steps in locale="es"', async () => {
    render(
      <LocaleProvider locale="es">
        <NumberInput label="Importe" variant="currency" defaultValue={10.5} step={0.25} />
      </LocaleProvider>,
    );
    const input = screen.getByRole('spinbutton', { name: 'Importe' });
    await userEvent.click(input);
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(input).toHaveValue('10,75');
    await userEvent.click(screen.getByRole('button', { name: 'Reducir valor' }));
    await userEvent.tab();
    expect(input).toHaveAttribute('aria-valuenow', '10.5');
  });

  it('still parses values typed with the locale decimal separator', async () => {
    const onValueChange = vi.fn();
    render(
      <LocaleProvider locale="es">
        <NumberInput label="Descuento" variant="percent" defaultValue={15} onValueChange={onValueChange} />
      </LocaleProvider>,
    );
    const input = screen.getByRole('spinbutton', { name: 'Descuento' });
    await userEvent.click(input);
    await userEvent.clear(input);
    await userEvent.type(input, '12,5');
    await userEvent.tab();
    expect(onValueChange).toHaveBeenLastCalledWith(12.5);
    expect(input).toHaveAttribute('aria-valuenow', '12.5');
  });
});

describe('NumberInput native form value (#130)', () => {
  it('submits the raw number instead of the locale-formatted text', () => {
    const { container } = render(
      <LocaleProvider locale="es">
        <form>
          <NumberInput label="Importe" name="amount" defaultValue={1234.5} variant="currency" />
          <NumberInput label="IVA" name="vat" defaultValue={21} variant="percent" />
          <NumberInput label="Vac�o" name="empty" />
          <NumberInput label="Bloqueado" name="off" defaultValue={3} disabled />
          <NumberInput label="Lectura" name="ro" defaultValue={7.25} readOnly />
        </form>
      </LocaleProvider>,
    );
    const data = new FormData(container.querySelector('form')!);
    expect(data.getAll('amount')).toEqual(['1234.5']);
    expect(data.getAll('vat')).toEqual(['21']);
    expect(data.getAll('empty')).toEqual(['']);
    expect(data.has('off')).toBe(false);
    expect(data.getAll('ro')).toEqual(['7.25']);
    expect((screen.getByRole('spinbutton', { name: 'Importe' }) as HTMLInputElement).value).toMatch(/^1234,50/);
  });
});

describe('maskValue', () => {
  it('formats phone, postal code, and IBAN without blocking paste', () => {
    expect(maskValue('612345678', MASK_PATTERNS.phoneEs)).toBe('612 345 678');
    expect(maskValue('(555) 123-4567', MASK_PATTERNS.phoneUs)).toBe('(555) 123-4567');
    expect(maskValue('es9121000418450200051332', MASK_PATTERNS.ibanEs)).toBe('ES91 2100 0418 4502 0005 1332');
    expect(maskValue('15001', MASK_PATTERNS.postalEs)).toBe('15001');
  });
});
