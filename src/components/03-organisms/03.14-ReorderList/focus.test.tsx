import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ReorderList, type ReorderItem } from './ReorderList';

const initial: ReorderItem[] = [
  { id: '1', label: 'Alpha' },
  { id: '2', label: 'Beta' },
  { id: '3', label: 'Gamma' },
];

function Harness() {
  const [items, setItems] = useState(initial);
  return (
    <ReorderList label="Queue" items={items} onReorder={setItems} renderItem={(item) => <span>{item.label}</span>} />
  );
}

describe('ReorderList focus after moving to an edge (#157)', () => {
  it('moves focus to "Move down" when "Move up" becomes disabled at the top', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Move Beta up' }));
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('Beta');
    expect(screen.getByRole('button', { name: 'Move Beta down' })).toHaveFocus();
  });

  it('moves focus to "Move up" when "Move down" becomes disabled at the bottom', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Move Beta down' }));
    expect(screen.getAllByRole('listitem')[2]).toHaveTextContent('Beta');
    expect(screen.getByRole('button', { name: 'Move Beta up' })).toHaveFocus();
  });

  it('keeps focus on the activated button when the move does not reach an edge', async () => {
    const user = userEvent.setup();
    render(
      <ReorderList
        label="Queue"
        items={[...initial, { id: '4', label: 'Delta' }]}
        onReorder={() => undefined}
        renderItem={(item) => <span>{item.label}</span>}
      />,
    );
    // Parent ignores the reorder, so nothing moves and focus stays where it was.
    const down = screen.getByRole('button', { name: 'Move Beta down' });
    await user.click(down);
    expect(down).toHaveFocus();
  });

  it('keeps focus on "Move down" across repeated moves until the bottom', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const down = screen.getByRole('button', { name: 'Move Alpha down' });
    await user.click(down);
    expect(screen.getByRole('button', { name: 'Move Alpha down' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getAllByRole('listitem')[2]).toHaveTextContent('Alpha');
    expect(screen.getByRole('button', { name: 'Move Alpha up' })).toHaveFocus();
  });
});
