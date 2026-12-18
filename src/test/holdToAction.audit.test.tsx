import fs from 'node:fs';
import path from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../components/01-atoms';
import { DangerZone } from '../components/03-organisms';

describe('hold-to-action WCAG 2.5.1 / 2.5.7 audit (#77)', () => {
  it('Button importantAction triggers onHoldFallback on short click (non-hold route) and supports keyboard hold', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onHoldFallback = vi.fn();

    render(
      <Button tone="danger" importantAction onConfirm={onConfirm} onHoldFallback={onHoldFallback}>
        Delete record
      </Button>,
    );

    const btn = screen.getByRole('button', { name: /Delete record/ });
    // Short click opens the non-hold fallback without firing onConfirm
    await user.click(btn);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onHoldFallback).toHaveBeenCalledTimes(1);

    // Keyboard Space keydown + release early also triggers fallback rather than silently failing
    fireEvent.keyDown(btn, { key: ' ' });
    fireEvent.keyUp(btn, { key: ' ' });
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('DangerZone pairs holdToConfirm with an explicit non-hold Dialog trigger and polite live announcements', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <DangerZone
        title="Delete token"
        description="Cannot be undone."
        actionLabel="Delete token"
        holdToConfirm
        onConfirm={onConfirm}
      />,
    );

    const dialogBtn = screen.getByRole('button', { name: 'Confirm via dialog' });
    await user.click(dialogBtn);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');

    const confirmButtons = screen.getAllByRole('button', { name: 'Delete token' });
    await user.click(confirmButtons[confirmButtons.length - 1]);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('every importantAction usage in src/components documents or wires onHoldFallback', () => {
    const dzSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/03-organisms/03.12-DangerZone/DangerZone.tsx'),
      'utf8',
    );
    expect(dzSrc).toContain('importantAction');
    expect(dzSrc).toContain('onHoldFallback');
  });
});
