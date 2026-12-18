import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { DangerZone } from './DangerZone';

describe('DangerZone', () => {
  it('gates destructive action behind type-the-name confirmation and supports dialog confirmation', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    const { container } = render(
      <DangerZone
        title="Delete workspace"
        description="This permanently removes all projects and invoices."
        actionLabel="Delete workspace"
        confirmText="maestro-prod"
        onConfirm={onConfirm}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Delete workspace' });
    expect(trigger).toBeDisabled();

    await user.type(screen.getByLabelText('Type "maestro-prod" to unlock'), 'maestro-prod');
    expect(trigger).toBeEnabled();

    await user.click(trigger);
    expect(screen.getByRole('status')).toHaveTextContent('Delete workspace confirmation dialog opened');

    const dialogButtons = screen.getAllByRole('button', { name: 'Delete workspace' });
    await user.click(dialogButtons[dialogButtons.length - 1]);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Delete workspace confirmed');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('exposes hold-to-action button alongside an accessible non-hold dialog fallback', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <DangerZone
        title="Purge cache"
        description="Clears all cached artifacts."
        actionLabel="Hold to purge"
        holdToConfirm
        onConfirm={onConfirm}
      />,
    );

    const dialogTrigger = screen.getByRole('button', { name: 'Confirm via dialog' });
    expect(dialogTrigger).toBeEnabled();

    await user.click(dialogTrigger);
    const confirmBtns = screen.getAllByRole('button', { name: 'Hold to purge' });
    await user.click(confirmBtns[confirmBtns.length - 1]);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(
      <DangerZone
        title="Delete key"
        description="Irreversible."
        actionLabel="Delete"
        onConfirm={() => undefined}
      />,
    );
    expect(html).toContain('m-danger-zone');
  });
});
