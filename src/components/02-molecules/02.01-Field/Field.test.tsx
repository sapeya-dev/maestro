import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Input } from '../../01-atoms/01.02-Input/Input';
import { Select } from '../../01-atoms/01.04-Select/Select';
import { Textarea } from '../../01-atoms/01.03-Textarea/Textarea';
import { Field } from './Field';

function Email() {
  const [v, setV] = useState('');
  const [touched, setTouched] = useState(false);
  const error = touched && !v.includes('@') ? 'Falta la @: escribe un correo como ana@empresa.es' : undefined;
  return (
    <Field hint="Te enviaremos la factura aquí" error={error} required>
      <Input
        label="Correo"
        type="email"
        value={v}
        onChange={(e) => setV(e.target.value)}
        onBlur={() => setTouched(true)}
      />
    </Field>
  );
}

describe('Field', () => {
  it('wires hint to the control and passes axe', async () => {
    const { container } = render(
      <Field hint="Como aparece en el DNI">
        <Input label="Nombre" />
      </Field>,
    );
    const input = screen.getByLabelText('Nombre');
    expect(input).toHaveAccessibleDescription('Como aparece en el DNI');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('error replaces the hint in the same reserved line, marks invalid and is a live region', async () => {
    const { container } = render(<Email />);
    const input = screen.getByLabelText(/Correo/);
    expect(input).toBeRequired();
    const line = container.querySelector('.m-field-message')!;
    expect(line).toHaveAttribute('aria-live', 'polite');
    await userEvent.type(input, 'ana');
    await userEvent.tab();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(/Falta la @/);
    expect(container.querySelectorAll('.m-field-message')).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps the line when empty (no jump) and drops aria-describedby', () => {
    const { container } = render(
      <Field>
        <Input label="Ciudad" />
      </Field>,
    );
    expect(container.querySelector('.m-field-message')).toHaveAttribute('data-reserve');
    expect(screen.getByLabelText('Ciudad')).not.toHaveAttribute('aria-describedby');
  });

  it('works with Select (keyboard reachable, described)', async () => {
    render(
      <Field error="Elige un país">
        <Select
          label="País"
          options={[
            { value: 'es', label: 'España' },
            { value: 'pt', label: 'Portugal' },
          ]}
        />
      </Field>,
    );
    await userEvent.tab();
    const combo = screen.getByRole('combobox', { name: 'País' });
    expect(combo).toHaveFocus();
    expect(combo).toHaveAccessibleDescription('Elige un país');
    expect(combo).toHaveAttribute('aria-invalid', 'true');
  });

  it('required: native required on the control and a visible star hidden from AT (name stays clean)', async () => {
    const { container } = render(
      <>
        <Field required>
          <Input label="NIF" />
        </Field>
        <Field required>
          <Textarea label="Dirección" />
        </Field>
        <Field required>
          <Select label="Provincia" options={[{ value: 'c', label: 'A Coruña' }]} />
        </Field>
        <Field>
          <Input label="Teléfono" optional />
        </Field>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'NIF' })).toBeRequired();
    expect(screen.getByRole('textbox', { name: 'Dirección' })).toBeRequired();
    expect(screen.getByRole('combobox', { name: 'Provincia' })).toHaveAttribute('aria-required', 'true');
    expect(container.querySelectorAll('.m-field-required[aria-hidden="true"]')).toHaveLength(3);
    expect(screen.getByRole('textbox', { name: /Teléfono\s*\(optional\)/ })).not.toBeRequired();
    expect(await axe(container)).toHaveNoViolations();
  });
});
