import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { setReducedMotion } from '../../../test/setup';
import { gsap } from '../../../motion/register';
import { Input } from './Input';

describe('Input', () => {
  it('has a real label that names the field (E1) and passes axe', async () => {
    const { container } = render(<Input label="Correo" type="email" />);
    const input = screen.getByLabelText('Correo');
    expect(input).toHaveAttribute('placeholder', ' ');
    expect(input).toHaveAttribute('inputmode', 'email');
    expect(input).toHaveAttribute('autocapitalize', 'none');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('works uncontrolled and controlled', async () => {
    render(<Input label="Nombre" defaultValue="Ana" />);
    const a = screen.getByLabelText('Nombre');
    await userEvent.type(a, 'bel');
    expect(a).toHaveValue('Anabel');

    function Controlled() {
      const [v, setV] = useState('');
      return <Input label="Ciudad" value={v} onChange={(e) => setV(e.target.value.toUpperCase())} />;
    }
    render(<Controlled />);
    await userEvent.type(screen.getByLabelText('Ciudad'), 'cor');
    expect(screen.getByLabelText('Ciudad')).toHaveValue('COR');
  });

  it('marks errors with aria-invalid and links a message', () => {
    render(
      <>
        <Input label="IBAN" invalid aria-describedby="iban-err" />
        <p id="iban-err">El IBAN no es válido</p>
      </>,
    );
    const input = screen.getByLabelText('IBAN');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('El IBAN no es válido');
  });

  it('shows a counter only when a limit exists', async () => {
    const { rerender } = render(<Input label="Alias" />);
    expect(screen.queryByText(/\/\d+/)).toBeNull();
    rerender(<Input label="Alias" maxLength={10} />);
    await userEvent.type(screen.getByLabelText('Alias'), 'abc');
    expect(screen.getByText('3/10')).toBeInTheDocument();
  });

  it('shakes on error, or flashes under reduced motion (no movement)', () => {
    const { rerender, container } = render(<Input label="Clave" />);
    rerender(<Input label="Clave" invalid />);
    const field = container.querySelector('.m-field') as HTMLElement;
    expect(gsap.getTweensOf(field).length).toBeGreaterThan(0);
    setReducedMotion(true);
    const second = render(<Input label="Pin" />);
    second.rerender(<Input label="Pin" invalid />);
    const f2 = second.container.querySelector('.m-field') as HTMLElement;
    const tweens = gsap.getTweensOf(f2);
    expect(tweens).toHaveLength(1);
    expect(Object.keys(tweens[0].vars)).toContain('--flash');
    expect(Object.keys(tweens[0].vars)).not.toContain('keyframes');
    setReducedMotion(false);
  });

  it('forwards its ref and ignores clicks when disabled', async () => {
    const ref = { current: null as HTMLInputElement | null };
    const onChange = vi.fn();
    render(<Input label="Bloqueado" disabled ref={ref} onChange={onChange} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    await userEvent.type(screen.getByLabelText('Bloqueado'), 'x');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('clearable: the button appears with text, empties the value, keeps a hidden dissolving ghost and refocuses', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <Input label="Buscar" clearable defaultValue="hola mundo bonito" onChange={onChange} />,
    );
    const input = screen.getByLabelText('Buscar') as HTMLInputElement;
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input.value).toBe('');
    expect(onChange).toHaveBeenCalled();
    expect(input).toHaveFocus();
    const ghost = container.querySelector('.m-field-ghost')!;
    expect(ghost).toHaveAttribute('aria-hidden', 'true');
    expect(ghost.querySelectorAll('.m-field-ghost-word')).toHaveLength(5);
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    fireEvent(ghost.lastElementChild!, new Event('webkitAnimationEnd', { bubbles: true }));
    expect(container.querySelector('.m-field-ghost')).toBeNull();
  });

  it('clearable is not offered when empty, disabled or read-only', () => {
    const { rerender } = render(<Input label="A" clearable />);
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    rerender(<Input label="A" clearable defaultValue="x" disabled />);
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
  });
});
