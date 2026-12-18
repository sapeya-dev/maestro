import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { Menu, type MenuEntry } from './Menu';

const make = (fns: Record<string, () => void> = {}): MenuEntry[] => [
  { id: 'edit', label: 'Editar', icon: 'settings', shortcut: ['mod', 'E'], onSelect: fns.edit },
  { id: 'copy', label: 'Duplicar', icon: 'copy', onSelect: fns.copy },
  { id: 'arch', label: 'Archivar', disabled: true },
  { type: 'separator', id: 's1' },
  { id: 'del', label: 'Borrar', icon: 'trash', tone: 'danger', onSelect: fns.del },
];

describe('Menu', () => {
  it('menu button pattern: haspopup/expanded, role=menu with menuitems, passes axe', async () => {
    const { baseElement } = render(<Menu trigger={<Button>Acciones</Button>} items={make()} />);
    const btn = screen.getByRole('button', { name: 'Acciones' });
    expect(btn).toHaveAttribute('aria-haspopup', 'menu');
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(4);
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('keyboard: ArrowDown opens on the first item, arrows skip disabled, typeahead, Enter selects and focus returns', async () => {
    const del = vi.fn();
    render(<Menu trigger={<Button>Acciones</Button>} items={make({ del })} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Editar' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Borrar' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Editar' })).toHaveFocus();
    await userEvent.keyboard('d');
    expect(screen.getByRole('menuitem', { name: 'Duplicar' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await userEvent.keyboard('{Enter}');
    expect(del).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Acciones' })).toHaveFocus();
  });

  it('Escape closes and returns focus to the button', async () => {
    render(<Menu trigger={<Button>Acciones</Button>} items={make()} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menu')).toBeInTheDocument());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Acciones' })).toHaveFocus();
  });
});

describe('Menu with the mouse', () => {
  it('after a click, arrow keys move through the menu (focus is inside it)', async () => {
    render(<Menu trigger={<Button>Acciones</Button>} items={make()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Acciones' }));
    const menu = await screen.findByRole('menu');
    await waitFor(() => expect(menu.contains(document.activeElement)).toBe(true));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Editar' })).toHaveFocus();
  });
});

const account = (fns: Record<string, (v?: string) => void> = {}): MenuEntry[] => [
  { id: 'profile', label: 'Perfil', icon: 'user', current: true },
  { id: 'settings', label: 'Ajustes', icon: 'settings' },
  {
    id: 'theme',
    label: 'Tema',
    icon: 'moon',
    items: [
      {
        type: 'group',
        id: 'g',
        label: 'Apariencia',
        selection: 'single',
        items: [
          { id: 'light', label: 'Claro', checked: true, onSelect: () => fns.theme?.('light') },
          { id: 'dark', label: 'Oscuro', onSelect: () => fns.theme?.('dark') },
        ],
      },
    ],
  },
  { type: 'separator', id: 's' },
  { id: 'out', label: 'Cerrar sesión', icon: 'arrow-right' },
];

describe('Menu · submenus, groups, current', () => {
  it('marks the current item, exposes the submenu trigger and passes axe with a submenu open', async () => {
    const { baseElement } = render(<Menu trigger={<Button>Cuenta</Button>} items={account()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cuenta' }));
    expect(await screen.findByRole('menuitem', { name: 'Perfil' })).toHaveAttribute('aria-current', 'page');
    const theme = screen.getByRole('menuitem', { name: 'Tema' });
    expect(theme).toHaveAttribute('aria-haspopup', 'menu');
    expect(theme).toHaveAttribute('aria-expanded', 'false');
    theme.focus();
    await userEvent.keyboard('{ArrowRight}');
    const sub = await screen.findByRole('menu', { name: 'Tema' });
    expect(sub).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Apariencia' })).toBeInTheDocument();
    expect(screen.getByRole('menuitemradio', { name: 'Claro' })).toHaveAttribute('aria-checked', 'true');
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it('keyboard: → opens the submenu on its first item, ← closes it back to the parent, Enter selects and closes all', async () => {
    const theme = vi.fn();
    render(<Menu trigger={<Button>Cuenta</Button>} items={account({ theme })} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Perfil' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Tema' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(screen.getByRole('menuitemradio', { name: 'Claro' })).toHaveFocus());
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(screen.queryByRole('menu', { name: 'Tema' })).not.toBeInTheDocument());
    expect(screen.getByRole('menuitem', { name: 'Tema' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(screen.getByRole('menuitemradio', { name: 'Claro' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(theme).toHaveBeenCalledWith('dark');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Cuenta' })).toHaveFocus();
  });

  it('Escape in a submenu closes only the submenu', async () => {
    render(<Menu trigger={<Button>Cuenta</Button>} items={account()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cuenta' }));
    const theme = await screen.findByRole('menuitem', { name: 'Tema' });
    theme.focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('menu', { name: 'Tema' });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu', { name: 'Tema' })).not.toBeInTheDocument());
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('mirrors → / ← in RTL', async () => {
    render(
      <div dir="rtl">
        <Menu trigger={<Button>Cuenta</Button>} items={account()} />
      </div>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cuenta' }));
    const theme = await screen.findByRole('menuitem', { name: 'Tema' });
    theme.focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(await screen.findByRole('menu', { name: 'Tema' })).toBeInTheDocument();
  });
});
