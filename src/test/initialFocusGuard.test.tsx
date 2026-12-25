import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Combobox, SearchField } from '../components/02-molecules';
import { Dialog, Sheet } from '../components/03-organisms';
import { Button } from '../components/01-atoms';

const frames = (n: number) =>
  new Promise<void>((resolve) => {
    const step = () => (n-- <= 0 ? resolve() : requestAnimationFrame(step));
    step();
  });
const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

describe('Delayed initial focus keeps focus that already moved inside (#181)', () => {
  it('Sheet: a Combobox focused right after opening keeps focus and its open list', async () => {
    render(
      <Sheet title="Host" defaultOpen>
        <Combobox label="City" options={options} />
      </Sheet>,
    );
    const combo = screen.getByRole('combobox', { name: 'City' });
    combo.focus();
    await frames(4);
    expect(combo).toHaveFocus();
    expect(combo).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('Dialog: a collapsible SearchField focused right after opening keeps focus on its input', async () => {
    render(
      <Dialog title="Host" defaultOpen>
        <SearchField label="Find" collapsible defaultExpanded />
      </Dialog>,
    );
    const input = screen.getByRole('searchbox', { name: 'Find' });
    input.focus();
    await frames(4);
    expect(input).toHaveFocus();
  });

  it('still moves initial focus to the first tabbable element when nothing inside has focus', async () => {
    const { unmount } = render(
      <Sheet title="Host" defaultOpen>
        <Combobox label="City" options={options} />
      </Sheet>,
    );
    await frames(4);
    expect(document.activeElement).toHaveClass('m-sheet-handle');
    unmount();

    render(
      <Dialog title="Host" defaultOpen>
        <SearchField label="Find" collapsible defaultExpanded />
      </Dialog>,
    );
    await frames(4);
    expect(document.activeElement).toHaveClass('m-search-collapse');
  });

  it('returns focus to the opener when the Dialog closes', async () => {
    const user = userEvent.setup();
    render(
      <Dialog title="Host" trigger={<Button>Open</Button>}>
        <p>Body</p>
      </Dialog>,
    );
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);
    await screen.findByRole('dialog', { name: 'Host' });
    await user.keyboard('{Escape}');
    await screen.findByRole('button', { name: 'Open' });
    await frames(4);
    expect(opener).toHaveFocus();
  });
});
