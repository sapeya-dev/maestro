import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { TreeView, type TreeNode } from './TreeView';

const nodes: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      { id: 'atoms', label: 'atoms' },
      { id: 'tokens', label: 'tokens' },
    ],
  },
  { id: 'readme', label: 'README.md' },
];

const stops = () =>
  screen
    .getAllByRole('treeitem')
    .filter((el) => el.getAttribute('tabindex') === '0')
    .map((el) => el.textContent);

describe('TreeView tab stop when the focused node disappears (#156)', () => {
  it('moves the tab stop to the first visible node when the focused node is removed', async () => {
    const user = userEvent.setup();
    function H() {
      const [n, setN] = useState(nodes);
      return (
        <>
          <TreeView label="Files" nodes={n} />
          <button onClick={() => setN([nodes[1]!])}>filter</button>
        </>
      );
    }
    render(<H />);
    screen.getByRole('treeitem', { name: 'src' }).focus();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByText('filter')).toHaveFocus();
    expect(stops()).toEqual(['README.md']);
  });

  it('keeps DOM focus in the tree when the focused node is removed while focused', () => {
    const { rerender } = render(<TreeView label="Files" nodes={nodes} defaultExpandedIds={['src']} />);
    screen.getByRole('treeitem', { name: 'tokens' }).focus();
    rerender(
      <TreeView
        label="Files"
        nodes={[{ ...nodes[0]!, children: [{ id: 'atoms', label: 'atoms' }] }, nodes[1]!]}
        defaultExpandedIds={['src']}
      />,
    );
    expect(stops()).toHaveLength(1);
    expect(screen.getByRole('treeitem', { name: 'src' })).toHaveFocus();
  });

  it('has a tab stop when nodes arrive after mounting empty', async () => {
    const user = userEvent.setup();
    function H() {
      const [n, setN] = useState<TreeNode[]>([]);
      return (
        <>
          <button onClick={() => setN(nodes)}>load</button>
          <TreeView label="Files" nodes={n} />
        </>
      );
    }
    render(<H />);
    expect(screen.queryAllByRole('treeitem')).toHaveLength(0);
    await user.click(screen.getByText('load'));
    expect(stops()).toEqual(['src']);
    expect(screen.getByText('load')).toHaveFocus();
  });

  it('keeps the focused node as the tab stop while it is visible', async () => {
    const user = userEvent.setup();
    render(<TreeView label="Files" nodes={nodes} />);
    screen.getByRole('treeitem', { name: 'src' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(stops()).toEqual(['README.md']);
  });
});
