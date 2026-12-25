import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button, Select, Tooltip } from '../components/01-atoms';
import { Combobox, Popover, SearchField } from '../components/02-molecules';
import { Dialog, Sheet } from '../components/03-organisms';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

describe('Escape in nested controls inside Dialog and Sheet (#161)', () => {
  for (const [name, Host] of [
    ['Dialog', Dialog],
    ['Sheet', Sheet],
  ] as const) {
    it(`${name}: Escape closes an open Select list first, then the ${name}`, async () => {
      const user = userEvent.setup();
      render(
        <Host title="Host" defaultOpen>
          <Select label="Country" options={options} />
        </Host>,
      );
      await screen.findByRole('dialog', { name: 'Host' });
      await user.click(screen.getByRole('combobox', { name: 'Country' }));
      await screen.findByRole('listbox');

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
      expect(screen.getByRole('dialog', { name: 'Host' })).toBeInTheDocument();

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Host' })).not.toBeInTheDocument());
    });

    it(`${name}: Escape closes an open Combobox list first, then the ${name}`, async () => {
      const user = userEvent.setup();
      render(
        <Host title="Host" defaultOpen>
          <Combobox label="City" options={options} />
        </Host>,
      );
      await screen.findByRole('dialog', { name: 'Host' });
      await user.click(screen.getByRole('combobox', { name: 'City' }));
      await screen.findByRole('listbox');

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
      expect(screen.getByRole('dialog', { name: 'Host' })).toBeInTheDocument();

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Host' })).not.toBeInTheDocument());
    });

    it(`${name}: Escape hides a visible Tooltip first, then closes the ${name}`, async () => {
      const user = userEvent.setup();
      render(
        <Host title="Host" defaultOpen>
          <Tooltip content="Help text">
            <Button>Help</Button>
          </Tooltip>
        </Host>,
      );
      await screen.findByRole('dialog', { name: 'Host' });
      await user.tab();
      screen.getByRole('button', { name: 'Help' }).focus();
      const tip = await screen.findByRole('tooltip');
      await waitFor(() => expect(tip).toHaveAttribute('data-open'));

      await user.keyboard('{Escape}');
      await waitFor(() => expect(tip).not.toHaveAttribute('data-open'));
      expect(screen.getByRole('dialog', { name: 'Host' })).toBeInTheDocument();

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Host' })).not.toBeInTheDocument());
    });

    it(`${name}: Escape clears a SearchField with text first, then closes the ${name}`, async () => {
      const user = userEvent.setup();
      render(
        <Host title="Host" defaultOpen>
          <SearchField label="Search" defaultValue="abc" />
        </Host>,
      );
      await screen.findByRole('dialog', { name: 'Host' });
      const field = screen.getByRole('searchbox', { name: 'Search' });
      await user.click(field);

      await user.keyboard('{Escape}');
      await waitFor(() => expect(field).toHaveValue(''));
      expect(screen.getByRole('dialog', { name: 'Host' })).toBeInTheDocument();

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Host' })).not.toBeInTheDocument());
    });

    it(`${name}: Escape collapses an expanded collapsible SearchField without closing the ${name}`, async () => {
      const user = userEvent.setup();
      render(
        <Host title="Host" defaultOpen>
          <SearchField label="Find" collapsible defaultExpanded />
        </Host>,
      );
      await screen.findByRole('dialog', { name: 'Host' });
      await user.click(screen.getByRole('searchbox', { name: 'Find' }));

      await user.keyboard('{Escape}');
      await waitFor(() => expect(screen.queryByRole('searchbox', { name: 'Find' })).not.toBeInTheDocument());
      expect(screen.getByRole('dialog', { name: 'Host' })).toBeInTheDocument();
    });
  }

  it('Popover: Escape hides a visible Tooltip first, then closes the Popover', async () => {
    const user = userEvent.setup();
    render(
      <Popover trigger={<Button>Filters</Button>} title="Filters">
        <Tooltip content="Help text">
          <Button>Help</Button>
        </Tooltip>
      </Popover>,
    );
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    await screen.findByRole('dialog', { name: 'Filters' });
    screen.getByRole('button', { name: 'Help' }).focus();
    const tip = await screen.findByRole('tooltip');
    await waitFor(() => expect(tip).toHaveAttribute('data-open'));

    await user.keyboard('{Escape}');
    await waitFor(() => expect(tip).not.toHaveAttribute('data-open'));
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument();
  });

  it('Escape on a closed Select or Combobox still closes the Dialog', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <Dialog title="Host" defaultOpen>
        <Select label="Country" options={options} />
      </Dialog>,
    );
    await screen.findByRole('dialog', { name: 'Host' });
    screen.getByRole('combobox', { name: 'Country' }).focus();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Host' })).not.toBeInTheDocument());
    unmount();

    render(
      <Dialog title="Host" defaultOpen>
        <Combobox label="City" options={options} />
      </Dialog>,
    );
    await screen.findByRole('dialog', { name: 'Host' });
    const combo = screen.getByRole('combobox', { name: 'City' });
    await user.click(combo);
    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(screen.getByRole('dialog', { name: 'Host' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Host' })).not.toBeInTheDocument());
  });
});
