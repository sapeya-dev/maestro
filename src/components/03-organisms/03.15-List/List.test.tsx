import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { axe } from '../../../test/axe';
import { List } from './List';
import { useVirtualList } from './useVirtualList';

interface FeedItem {
  readonly id: string;
  readonly title: string;
}

const sections = [
  {
    id: 'today',
    title: 'Today',
    items: [
      { id: '1', title: 'Deploy v1' },
      { id: '2', title: 'Fix contrast' },
    ],
  },
  { id: 'earlier', title: 'Earlier', items: [{ id: '3', title: 'Setup Playwright' }] },
];

function SelectableHarness() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  return (
    <div>
      <List<FeedItem>
        label="Activity feed"
        sections={sections}
        getItemId={(i) => i.id}
        getItemLabel={(i) => i.title}
        renderItem={(i) => <span>{i.title}</span>}
        selectedIds={selected}
        onSelectionChange={setSelected}
      />
      <span data-testid="count">{selected.size}</span>
    </div>
  );
}

describe('List & useVirtualList', () => {
  it('renders sticky section headers, supports shift-click range selection and passes axe', async () => {
    const { container } = render(<SelectableHarness />);
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('Earlier')).toBeInTheDocument();

    const boxes = screen.getAllByRole('checkbox');
    fireEvent.click(boxes[0]);
    expect(screen.getByTestId('count')).toHaveTextContent('1');

    fireEvent.click(boxes[2], { shiftKey: true });
    expect(screen.getByTestId('count')).toHaveTextContent('3');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders loading skeletons, empty state, SSR and computes virtual window ranges', () => {
    const { rerender } = render(
      <List<FeedItem> label="Feed" loading skeletonCount={3} getItemId={(i) => i.id} renderItem={(i) => i.title} />,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(3);

    rerender(
      <List<FeedItem>
        label="Feed"
        items={[]}
        empty="Nothing here"
        getItemId={(i) => i.id}
        renderItem={(i) => i.title}
      />,
    );
    expect(screen.getByText('Nothing here')).toBeInTheDocument();

    function VirtualProbe() {
      const range = useVirtualList(1000, 48, 240, 2);
      return <span data-testid="range">{`${range.startIndex}-${range.endIndex}/${range.totalHeight}`}</span>;
    }
    render(<VirtualProbe />);
    expect(screen.getByTestId('range')).toHaveTextContent('0-9/48000');

    const html = renderToString(
      <List<FeedItem> label="SSR" sections={sections} getItemId={(i) => i.id} renderItem={(i) => i.title} />,
    );
    expect(html).toContain('m-list');
  });
});
