import { useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../test/axe';
import { Button, Select, Tooltip } from '../components/01-atoms';
import { ImageZoom, Menu, Popover, type MenuEntry } from '../components/02-molecules';
import { Dialog, Sheet } from '../components/03-organisms';
import { MaestroProvider, PortalProvider } from './index';

const MENU: MenuEntry[] = [
  { id: 'edit', label: 'Editar' },
  { id: 'more', label: 'Más', items: [{ id: 'dup', label: 'Duplicar' }] },
];
const OPTIONS = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

/** Renders a host container next to the overlays and exposes it as state (callback ref). */
function Host({
  children,
  theme,
  testId = 'host',
}: {
  children: (container: HTMLElement | null) => React.ReactNode;
  theme?: 'light' | 'dark';
  testId?: string;
}) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  return (
    <>
      <div ref={setEl} data-testid={testId} data-theme={theme} />
      {children(el)}
    </>
  );
}

describe('Portal container (#101)', () => {
  it('renders every overlay into document.body without configuration', async () => {
    const user = userEvent.setup();
    render(
      <div data-testid="app">
        <Menu trigger={<Button>Acciones</Button>} items={MENU} />
        <Popover trigger={<Button>Detalle</Button>} label="Detalle">
          Contenido
        </Popover>
        <Tooltip content="Pista">
          <Button>Pista</Button>
        </Tooltip>
        <Select label="Opción" options={OPTIONS} />
        <Dialog trigger={<Button>Diálogo</Button>} title="Confirmar" />
        <Sheet trigger={<Button>Panel</Button>} title="Filtros" />
        <ImageZoom src="a.png" alt="Foto" />
      </div>,
    );
    const app = screen.getByTestId('app');
    const inBody = (el: HTMLElement) => {
      expect(app.contains(el)).toBe(false);
      expect(document.body.contains(el)).toBe(true);
    };

    await user.click(screen.getByRole('button', { name: 'Acciones' }));
    inBody(await screen.findByRole('menu', { name: 'Acciones' }));
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Detalle' }));
    inBody(await screen.findByRole('dialog', { name: 'Detalle' }));
    await user.keyboard('{Escape}');

    await user.hover(screen.getByRole('button', { name: 'Pista' }));
    inBody(await screen.findByRole('tooltip'));
    await user.unhover(screen.getByRole('button', { name: 'Pista' }));

    await user.click(screen.getByRole('combobox', { name: 'Opción' }));
    inBody(await screen.findByRole('listbox'));
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Diálogo' }));
    inBody(await screen.findByRole('dialog', { name: 'Confirmar' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Confirmar' })).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Panel' }));
    inBody(await screen.findByRole('dialog', { name: 'Filtros' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Filtros' })).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Foto' }));
    inBody(await screen.findByRole('dialog', { name: 'Foto' }));
  });

  it('PortalProvider renders Menu, Popover, Tooltip, Select, Dialog, Sheet and ImageZoom into the container', async () => {
    const user = userEvent.setup();
    const { baseElement } = render(
      <Host>
        {(container) => (
          <PortalProvider container={container}>
            <Menu trigger={<Button>Acciones</Button>} items={MENU} />
            <Popover trigger={<Button>Detalle</Button>} label="Detalle">
              Contenido
            </Popover>
            <Tooltip content="Pista">
              <Button>Pista</Button>
            </Tooltip>
            <Select label="Opción" options={OPTIONS} />
            <Dialog trigger={<Button>Diálogo</Button>} title="Confirmar" />
            <Sheet trigger={<Button>Panel</Button>} title="Filtros" />
            <ImageZoom src="a.png" alt="Foto" />
          </PortalProvider>
        )}
      </Host>,
    );
    const host = screen.getByTestId('host');

    await user.click(screen.getByRole('button', { name: 'Acciones' }));
    expect(host.contains(await screen.findByRole('menu', { name: 'Acciones' }))).toBe(true);
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Detalle' }));
    expect(host.contains(await screen.findByRole('dialog', { name: 'Detalle' }))).toBe(true);
    await user.keyboard('{Escape}');

    await user.hover(screen.getByRole('button', { name: 'Pista' }));
    expect(host.contains(await screen.findByRole('tooltip'))).toBe(true);
    await user.unhover(screen.getByRole('button', { name: 'Pista' }));

    await user.click(screen.getByRole('combobox', { name: 'Opción' }));
    expect(host.contains(await screen.findByRole('listbox'))).toBe(true);
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Diálogo' }));
    expect(host.contains(await screen.findByRole('dialog', { name: 'Confirmar' }))).toBe(true);
    expect(await axe(baseElement)).toHaveNoViolations();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Confirmar' })).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Panel' }));
    expect(host.contains(await screen.findByRole('dialog', { name: 'Filtros' }))).toBe(true);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Filtros' })).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Foto' }));
    expect(host.contains(await screen.findByRole('dialog', { name: 'Foto' }))).toBe(true);
  });

  it('MaestroProvider portalContainer and a local portalContainer prop set the container', async () => {
    const user = userEvent.setup();
    render(
      <Host testId="provider-host">
        {(providerHost) => (
          <Host testId="local-host">
            {(localHost) => (
              <MaestroProvider target="wrapper" portalContainer={providerHost}>
                <Popover trigger={<Button>Desde provider</Button>} label="Desde provider">
                  A
                </Popover>
                <Popover trigger={<Button>Local</Button>} label="Local" portalContainer={localHost}>
                  B
                </Popover>
              </MaestroProvider>
            )}
          </Host>
        )}
      </Host>,
    );
    await user.click(screen.getByRole('button', { name: 'Desde provider' }));
    expect(
      screen.getByTestId('provider-host').contains(await screen.findByRole('dialog', { name: 'Desde provider' })),
    ).toBe(true);
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Local' }));
    const local = await screen.findByRole('dialog', { name: 'Local' });
    expect(screen.getByTestId('local-host').contains(local)).toBe(true);
    expect(screen.getByTestId('provider-host').contains(local)).toBe(false);
  });

  it('an overlay portalled into a nested data-theme scope lives inside that scope', async () => {
    const user = userEvent.setup();
    document.documentElement.dataset.theme = 'light';
    render(
      <Host theme="dark">
        {(scope) => (
          <div data-theme="dark">
            <PortalProvider container={scope}>
              <Menu trigger={<Button>Acciones</Button>} items={MENU} />
            </PortalProvider>
          </div>
        )}
      </Host>,
    );
    await user.click(screen.getByRole('button', { name: 'Acciones' }));
    const menu = await screen.findByRole('menu', { name: 'Acciones' });
    expect(menu.closest('[data-theme]')).toBe(screen.getByTestId('host'));
    expect(menu.closest('[data-theme]')).toHaveAttribute('data-theme', 'dark');
    delete document.documentElement.dataset.theme;
  });

  it('an overlay opened inside a host modal container stays inside it (not inert) and a press there is inside the modal', async () => {
    const user = userEvent.setup();
    // Host modals dismiss on outside presses detected on the document, checking DOM containment.
    const outsidePresses: boolean[] = [];
    render(
      <Host testId="modal">
        {(modal) => (
          <PortalProvider container={modal}>
            <Select label="Cliente" options={OPTIONS} />
          </PortalProvider>
        )}
      </Host>,
    );
    const modal = screen.getByTestId('modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    const onDocPress = (e: Event) => outsidePresses.push(!modal.contains(e.target as Node));
    await user.click(screen.getByRole('combobox', { name: 'Cliente' }));
    const list = await screen.findByRole('listbox');
    document.addEventListener('pointerdown', onDocPress);
    expect(modal.contains(list)).toBe(true);
    expect(list.closest('[inert]')).toBeNull();
    await user.click(within(list).getByRole('option', { name: 'Beta' }));
    document.removeEventListener('pointerdown', onDocPress);
    expect(outsidePresses.length).toBeGreaterThan(0);
    expect(outsidePresses).not.toContain(true);
    expect(screen.getByRole('combobox', { name: 'Cliente' })).toHaveTextContent('Beta');
  });

  it('nested menus keep keyboard navigation, preserve tab order and return focus inside a container', async () => {
    const user = userEvent.setup();
    render(
      <Host>
        {(container) => (
          <PortalProvider container={container}>
            <Menu trigger={<Button>Acciones</Button>} items={MENU} />
            <button type="button">Después</button>
          </PortalProvider>
        )}
      </Host>,
    );
    const host = screen.getByTestId('host');
    await user.tab();
    await user.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Editar' })).toHaveFocus());
    await user.keyboard('{ArrowDown}{ArrowRight}');
    const sub = await screen.findByRole('menu', { name: 'Más' });
    expect(host.contains(sub)).toBe(true);
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Duplicar' })).toHaveFocus());
    await user.keyboard('{ArrowLeft}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Más' })).toHaveFocus());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Acciones' })).toHaveFocus();
  });

  it('renders on the server', () => {
    const html = renderToString(
      <PortalProvider container={null}>
        <Menu trigger={<Button>Acciones</Button>} items={MENU} />
      </PortalProvider>,
    );
    expect(html).toContain('Acciones');
  });
});
