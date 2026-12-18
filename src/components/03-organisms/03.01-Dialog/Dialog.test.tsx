import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { setReducedMotion } from '../../../test/setup';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { Dialog } from './Dialog';

function Demo({ dismissible, onConfirm = () => {} }: { dismissible?: boolean; onConfirm?: () => void }) {
  return (
    <div>
      <button type="button">Antes</button>
      <Dialog
        trigger={<Button>Eliminar proyecto</Button>}
        title="¿Eliminar el proyecto?"
        description="Se borrarán 42 facturas."
        tone="danger"
        dismissible={dismissible}
        footer={(close) => (
          <>
            <Button variant="ghost" onClick={close}>
              Cancelar
            </Button>
            <Button
              tone="danger"
              onClick={() => {
                onConfirm();
                close();
              }}
            >
              Eliminar proyecto
            </Button>
          </>
        )}
      />
    </div>
  );
}

describe('Dialog', () => {
  it('danger dialog is a named, described alertdialog, modal, and passes axe', async () => {
    const { baseElement } = render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar proyecto' }));
    const dlg = await screen.findByRole('alertdialog', { name: /Eliminar el proyecto/ });
    expect(dlg).toHaveAccessibleDescription('Se borrarán 42 facturas.');
    expect(dlg).toHaveAttribute('aria-modal', 'true');
    expect(dlg.querySelector('.m-surface-stripes')).toBeInTheDocument();
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('focus moves in, is trapped, background is inert, scroll locked; Escape closes and returns focus', async () => {
    render(<Demo />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const dlg = await screen.findByRole('alertdialog');
    await waitFor(() => expect(dlg.contains(document.activeElement)).toBe(true));
    // Danger dialog: focus starts on the safe choice, not on the close button.
    expect(document.activeElement).toHaveTextContent('Cancelar');
    // Floating UI's guards send focus back in (in jsdom one tick later).
    for (let i = 0; i < 6; i++) {
      await userEvent.tab();
      await waitFor(() =>
        expect(
          dlg.contains(document.activeElement) || document.activeElement?.hasAttribute('data-floating-ui-focus-guard'),
        ).toBe(true),
      );
    }
    // Background: inert where supported, aria-hidden as the fallback (jsdom has no inert).
    const before = screen.getByText('Antes');
    expect(before.hasAttribute('inert') || before.getAttribute('aria-hidden') === 'true').toBe(true);
    expect(
      document.body.style.overflow === 'hidden' ||
        document.documentElement.style.overflow === 'hidden' ||
        document.body.hasAttribute('data-floating-ui-scroll-lock'),
    ).toBe(true);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Eliminar proyecto' })).toHaveFocus();
  });

  it('scrim click closes unless it holds work (dismissible=false)', async () => {
    const { unmount } = render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar proyecto' }));
    await screen.findByRole('alertdialog');
    await userEvent.click(document.querySelector('.m-dialog-scrim')!);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    unmount();
    render(<Demo dismissible={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar proyecto' }));
    await screen.findByRole('alertdialog');
    await userEvent.click(document.querySelector('.m-dialog-scrim')!);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });

  it('runs the named action; reduced motion still opens and closes', async () => {
    setReducedMotion(true);
    const onConfirm = vi.fn();
    render(<Demo onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar proyecto' }));
    const dlg = await screen.findByRole('alertdialog');
    const buttons = dlg.querySelectorAll<HTMLButtonElement>('.m-dialog-footer button');
    await userEvent.click(buttons[buttons.length - 1]);
    expect(onConfirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    setReducedMotion(false);
  });
});
