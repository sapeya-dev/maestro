import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { ReorderList, type ReorderItem } from './ReorderList';

const initial: ReorderItem[] = [
  { id: '1', label: 'Alpha' },
  { id: '2', label: 'Beta' },
  { id: '3', label: 'Gamma' },
];

function Harness() {
  const [items, setItems] = useState(initial);
  return (
    <ReorderList
      label="Priority queue"
      items={items}
      onReorder={setItems}
      renderItem={(item) => <span>{item.label}</span>}
    />
  );
}

describe('ReorderList', () => {
  it('reorders via accessible move buttons, announces new position and passes axe', async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);

    expect(screen.getByRole('button', { name: 'Move Alpha up' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Move Alpha down' }));

    const listItems = screen.getAllByRole('listitem');
    expect(listItems[0]).toHaveTextContent('Beta');
    expect(listItems[1]).toHaveTextContent('Alpha');
    expect(screen.getByRole('status')).toHaveTextContent('Alpha moved to position 2 of 3');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('supports Alt+ArrowUp/Down keyboard shortcuts and drag-and-drop', () => {
    render(<Harness />);
    const items = screen.getAllByRole('listitem');

    fireEvent.keyDown(items[2], { key: 'ArrowUp', altKey: true });
    expect(screen.getByRole('status')).toHaveTextContent('Gamma moved to position 2 of 3');

    const updated = screen.getAllByRole('listitem');
    fireEvent.dragStart(updated[0]);
    fireEvent.dragOver(updated[2]);
    fireEvent.drop(updated[2]);
    expect(screen.getByRole('status')).toHaveTextContent('Alpha moved to position 3 of 3');
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(
      <ReorderList label="Steps" items={initial} onReorder={() => undefined} renderItem={(i) => i.label} />,
    );
    expect(html).toContain('m-reorder');
  });
});
