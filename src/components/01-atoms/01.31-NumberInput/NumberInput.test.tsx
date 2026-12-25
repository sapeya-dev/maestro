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
    expect(input).toHaveAttribute('aria-valuenow', '7');

    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(input).toHaveAttribute('aria-valuenow', '5');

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
