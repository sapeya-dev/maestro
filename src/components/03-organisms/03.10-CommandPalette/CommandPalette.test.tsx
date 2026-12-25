import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import rawCss from './CommandPalette.css?raw';
import { normalizeCss } from '../../../test/normalizeCss';
const css = normalizeCss(rawCss);
import { CommandPalette } from './CommandPalette';
import { registerCommands, type Command } from './store';

const commands: Command[] = [
  { id: 'invoice', label: 'Nueva factura', group: 'Crear', shortcut: ['mod', 'N'], perform: vi.fn() },
  { id: 'clients', label: 'Clientes', group: 'Ir', perform: vi.fn() },
  { id: 'settings', label: 'Ajustes', group: 'Ir', perform: vi.fn() },
];

afterEach(() => {
  registerCommands('test', []);
});

describe('CommandPalette', () => {
  it('filters with a fuzzy mark, moves with arrows, and runs the command, axe', async () => {
    const user = userEvent.setup();
    const perform = vi.fn();
    const { baseElement } = render(
      <CommandPalette commands={[{ ...commands[0]!, perform }, commands[1]!, commands[2]!]} recent={['clients']} />,
    );
    await user.click(screen.getByRole('button', { name: 'Commands' }));
    const field = await screen.findByRole('combobox', { name: 'Search commands' });
    expect(screen.getByText('Recent')).toBeInTheDocument();
    await user.type(field, 'fact');
    expect(screen.getByRole('option', { name: /Nueva factura/ }).querySelector('mark')).toHaveTextContent('fact');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(perform).toHaveBeenCalledOnce();
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('opens from Mod+K, closes with Escape, and returns focus', async () => {
    const user = userEvent.setup();
    render(<CommandPalette commands={commands} />);
    const trigger = screen.getByRole('button', { name: 'Commands' });
    trigger.focus();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
    expect(await screen.findByRole('dialog', { name: 'Commands' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('offers a suggestion when nothing matches, and a provider can add a command', async () => {
    const user = userEvent.setup();
    const extra = vi.fn();
    const stop = registerCommands('page', [{ id: 'page', label: 'Página', scope: 'facturas', perform: extra }]);
    render(<CommandPalette commands={commands} scope="facturas" />);
    await user.click(screen.getByRole('button', { name: 'Commands' }));
    await user.type(await screen.findByRole('combobox'), 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing matches');
    expect(screen.getByRole('button', { name: 'Nueva factura' })).toBeInTheDocument();
    await user.clear(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: 'Página' })).toBeInTheDocument();
    stop();
  });

  it('uses logical padding and stays still when motion is reduced', () => {
    expect(css).toMatch(/padding-inline/);
    expect(css).toMatch(/\[data-reduced-motion="true"\]/);
    expect(css).not.toMatch(/margin-left|padding-left/);
  });
});
