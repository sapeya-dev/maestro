import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { Popover } from './Popover';

describe('Popover', () => {
  it('opens a named, non-modal dialog anchored to its trigger and passes axe', async () => {
    const { baseElement } = render(
      <Popover trigger={<Button>Detalles</Button>} title="Factura 2026-014">
        Vence el 30 de diciembre.
      </Popover>,
    );
    const btn = screen.getByRole('button', { name: 'Detalles' });
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    const dlg = await screen.findByRole('dialog', { name: 'Factura 2026-014' });
    expect(dlg).not.toHaveAttribute('aria-modal');
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('keyboard: Enter opens and focuses inside, Escape closes and returns focus', async () => {
    render(
      <Popover trigger={<Button>Detalles</Button>} title="Info">
        Texto
      </Popover>,
    );
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Detalles' })).toHaveFocus();
  });

  it('outside click closes', async () => {
    render(
      <div>
        <p>fuera</p>
        <Popover trigger={<Button>Detalles</Button>} title="Info">
          Texto
        </Popover>
      </div>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Detalles' }));
    await screen.findByRole('dialog');
    await userEvent.click(screen.getByText('fuera'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
