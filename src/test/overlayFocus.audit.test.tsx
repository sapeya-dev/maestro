import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../components/01-atoms';
import { Menu, Popover } from '../components/02-molecules';
import { Dialog, Sheet } from '../components/03-organisms';

describe('overlay focus management audit (#79)', () => {
  it('Dialog opens, closes on Escape and returns focus to its trigger', async () => {
    const user = userEvent.setup();
    render(
      <Dialog title="Confirm export" trigger={<Button>Open dialog</Button>}>
        <Button>Inside dialog</Button>
      </Dialog>,
    );

    const trigger = screen.getByRole('button', { name: 'Open dialog' });
    await user.click(trigger);
    await screen.findByRole('dialog', { name: 'Confirm export' });

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('Sheet opens, closes on Escape and returns focus to its trigger', async () => {
    const user = userEvent.setup();
    render(
      <Sheet title="Inspector" trigger={<Button>Open sheet</Button>}>
        <Button>Sheet action</Button>
      </Sheet>,
    );

    const trigger = screen.getByRole('button', { name: 'Open sheet' });
    await user.click(trigger);
    await screen.findByRole('dialog', { name: 'Inspector' });

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('Popover opens, closes on Escape and returns focus to its trigger', async () => {
    const user = userEvent.setup();
    render(
      <Popover trigger={<Button>Open popover</Button>}>
        <Button>Popover action</Button>
      </Popover>,
    );

    const trigger = screen.getByRole('button', { name: 'Open popover' });
    await user.click(trigger);
    await screen.findByRole('button', { name: 'Popover action' });

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Popover action' })).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('Menu opens, closes on Escape and returns focus to its trigger', async () => {
    const user = userEvent.setup();
    render(
      <Menu
        trigger={<Button>Open menu</Button>}
        items={[
          { id: 'edit', label: 'Edit', onSelect: () => undefined },
          { id: 'dup', label: 'Duplicate', onSelect: () => undefined },
        ]}
      />,
    );

    const trigger = screen.getByRole('button', { name: 'Open menu' });
    await user.click(trigger);
    await screen.findByRole('menu');

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('nested overlay (Menu inside Dialog): first Escape closes Menu only, second Escape closes Dialog', async () => {
    const user = userEvent.setup();
    render(
      <Dialog title="Nested test" trigger={<Button>Launch modal</Button>}>
        <Menu
          trigger={<Button>More actions</Button>}
          items={[{ id: 'rename', label: 'Rename', onSelect: () => undefined }]}
        />
      </Dialog>,
    );

    const modalTrigger = screen.getByRole('button', { name: 'Launch modal' });
    await user.click(modalTrigger);
    await screen.findByRole('dialog', { name: 'Nested test' });

    const menuTrigger = screen.getByRole('button', { name: 'More actions' });
    await user.click(menuTrigger);
    await screen.findByRole('menu');

    // First Escape closes only the inner Menu
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(screen.getByRole('dialog', { name: 'Nested test' })).toBeInTheDocument();

    // Second Escape closes the outer Dialog and returns focus to modalTrigger
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(modalTrigger).toHaveFocus());
  });
});
