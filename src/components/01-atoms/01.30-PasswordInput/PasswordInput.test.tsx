import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { setReducedMotion } from '../../../test/setup';
import { PasswordInput, type PasswordRule } from './PasswordInput';

const sampleRules: readonly PasswordRule[] = [
  { id: 'len', label: 'Al menos 8 caracteres', test: (v) => v.length >= 8 },
  { id: 'num', label: 'Un número', test: (v) => /\d/.test(v) },
];

describe('PasswordInput', () => {
  it('toggles visibility with a real button, aria-pressed, and passes axe', async () => {
    const { container } = render(<PasswordInput label="Contraseña" />);
    const input = screen.getByLabelText('Contraseña');
    const toggle = screen.getByRole('button', { name: 'Mostrar contraseña' });

    expect(input).toHaveAttribute('type', 'password');
    expect(input).toHaveAttribute('autocomplete', 'current-password');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(toggle);
    expect(input).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(toggle).toHaveAccessibleName('Ocultar contraseña');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('never blocks paste and defaults to new-password when rules are provided', async () => {
    const onChange = vi.fn();
    render(<PasswordInput label="Nueva contraseña" rules={sampleRules} onChange={onChange} />);
    const input = screen.getByLabelText('Nueva contraseña');
    expect(input).toHaveAttribute('autocomplete', 'new-password');

    await userEvent.click(input);
    await userEvent.paste('Secreta123');
    expect(input).toHaveValue('Secreta123');
    expect(onChange).toHaveBeenCalled();
  });

  it('shows rules up front, ticks them as met, and announces progress politely', async () => {
    const { container } = render(<PasswordInput label="Nueva contraseña" rules={sampleRules} />);
    const items = container.querySelectorAll('.m-pw-rule');
    expect(items).toHaveLength(2);
    expect(items[0]).not.toHaveAttribute('data-met');
    expect(items[1]).not.toHaveAttribute('data-met');
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('0 de 2 requisitos cumplidos');

    await userEvent.type(screen.getByLabelText('Nueva contraseña'), 'abcdefg1');
    expect(items[0]).toHaveAttribute('data-met');
    expect(items[1]).toHaveAttribute('data-met');
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('2 de 2 requisitos cumplidos');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows a Caps Lock hint on modifier key state and clears it on blur', () => {
    render(<PasswordInput label="Contraseña" />);
    const input = screen.getByLabelText('Contraseña');
    fireEvent.keyDown(input, { key: 'A', modifierCapsLock: true });
    expect(screen.getByText('Bloq Mayús activado')).toBeInTheDocument();

    fireEvent.blur(input);
    expect(screen.queryByText('Bloq Mayús activado')).not.toBeInTheDocument();
  });

  it('renders an optional strength meter with visible text (not colour-only)', async () => {
    const { container } = render(<PasswordInput label="Contraseña" showStrength />);
    expect(container.querySelector('.m-pw-strength')).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Contraseña'), 'abc');
    expect(screen.getByText('Débil')).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Contraseña'));
    await userEvent.type(screen.getByLabelText('Contraseña'), 'Str0ng!Pass123');
    expect(screen.getByText('Fuerte')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('supports controlled state, RTL, reduced motion, and SSR', async () => {
    setReducedMotion(true);
    try {
      const onRevealedChange = vi.fn();
      const { container } = render(
        <div dir="rtl">
          <PasswordInput
            label="Contraseña"
            value="abc"
            onChange={() => {}}
            revealed={false}
            onRevealedChange={onRevealedChange}
            loading
          />
        </div>,
      );
      expect(screen.getByLabelText('Contraseña')).toHaveAttribute('aria-busy', 'true');
      await userEvent.click(screen.getByRole('button', { name: 'Mostrar contraseña' }));
      expect(onRevealedChange).toHaveBeenCalledWith(true);
      expect(await axe(container)).toHaveNoViolations();
    } finally {
      setReducedMotion(false);
    }

    const html = renderToString(<PasswordInput label="SSR" rules={sampleRules} showStrength />);
    expect(html).toContain('type="password"');
  });
});
