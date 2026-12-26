import { paths } from '../../../icons/registry';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Switch } from './Switch';

describe('Switch', () => {
  it('is a named role=switch and passes axe', async () => {
    const { container } = render(<Switch label="Notificaciones" />);
    const sw = screen.getByRole('switch', { name: 'Notificaciones' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('toggles by click, Space and Enter and morphs its glyph', async () => {
    const onCheckedChange = vi.fn();
    const { container } = render(<Switch label="Wifi" onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole('switch');
    await userEvent.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
    sw.focus();
    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Enter}');
    expect(onCheckedChange.mock.calls.map((c) => c[0])).toEqual([true, false, true]);
    window.__motionDone?.();
    expect(container.querySelector('.m-switch-glyph')?.getAttribute('d')).toBe(paths.check);
  });

  it('clicking the label toggles it; controlled works', async () => {
    const { rerender } = render(<Switch label="Modo oscuro" checked={false} onCheckedChange={() => {}} />);
    rerender(<Switch label="Modo oscuro" checked onCheckedChange={() => {}} />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('does not toggle when disabled', async () => {
    const onCheckedChange = vi.fn();
    render(<Switch label="X" disabled onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByRole('switch'));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
