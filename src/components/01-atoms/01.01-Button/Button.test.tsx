import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Button } from './Button';

describe('Button', () => {
  it('renders a named button with the B7 data API and no axe violations', async () => {
    const { container } = render(
      <Button
        tone="accent"
        size="lg"
        density="compact"
        motion="expressive"
        variant="soft"
        shape="rounded"
        iconStart="plus"
      >
        Añadir
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Añadir' });
    expect(btn).toHaveAttribute('data-tone', 'accent');
    expect(btn).toHaveAttribute('data-size', 'lg');
    expect(btn).toHaveAttribute('data-density', 'compact');
    expect(btn).toHaveAttribute('data-motion', 'expressive');
    expect(btn).toHaveAttribute('data-variant', 'soft');
    expect(btn).toHaveAttribute('data-shape', 'rounded');
    expect(btn).toHaveAttribute('data-icon-start');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('fires onClick from mouse and keyboard', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Guardar</Button>);
    const btn = screen.getByRole('button');
    await userEvent.click(btn);
    btn.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('blocks double submit while loading and marks aria-busy', async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Enviar
      </Button>,
    );
    const btn = screen.getByRole('button', { name: 'Enviar' });
    expect(btn).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows the success result and announces it', () => {
    vi.useFakeTimers();
    const { rerender } = render(<Button>Pagar</Button>);
    rerender(<Button status="success">Pagar</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-result', 'success');
    expect(screen.getByText('Done')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('is disabled without losing its name', () => {
    render(<Button disabled>Borrar</Button>);
    expect(screen.getByRole('button', { name: 'Borrar' })).toBeDisabled();
  });

  it('asChild renders the child element with button styles', () => {
    render(
      <Button asChild tone="accent">
        <a href="/x">Ir</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Ir' });
    expect(link).toHaveClass('m-btn');
    expect(link).toHaveAttribute('data-tone', 'accent');
  });

  describe('important-action (hold-to-action, E4)', () => {
    it('has a hold hint, does not confirm on a short click and offers the fallback', async () => {
      const onConfirm = vi.fn();
      const onHoldFallback = vi.fn();
      render(
        <Button importantAction tone="danger" iconStart="trash" onConfirm={onConfirm} onHoldFallback={onHoldFallback}>
          Eliminar proyecto
        </Button>,
      );
      const btn = screen.getByRole('button', { name: /Eliminar proyecto/ });
      expect(btn).toHaveAccessibleDescription('Hold to confirm');
      fireEvent.pointerDown(btn, { button: 0 });
      fireEvent.pointerUp(btn);
      expect(onConfirm).not.toHaveBeenCalled();
      expect(onHoldFallback).toHaveBeenCalledTimes(1);
      expect(screen.getAllByText('Hold to confirm').length).toBeGreaterThan(1);
    });

    it('confirms after a full keyboard hold', async () => {
      const onConfirm = vi.fn();
      render(
        <Button importantAction onConfirm={onConfirm}>
          Eliminar
        </Button>,
      );
      const btn = screen.getByRole('button');
      fireEvent.keyDown(btn, { key: 'Enter' });
      expect(btn).toHaveAttribute('data-hold', 'holding');
      await act(async () => {
        window.__motionDone?.();
      });
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(btn).toHaveAttribute('data-hold', 'confirmed');
      expect(screen.getByText('Confirmed')).toBeInTheDocument();
    });
  });
});
