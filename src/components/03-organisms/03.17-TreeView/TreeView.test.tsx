import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../../../test/axe';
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

describe('TreeView (#44)', () => {
  it('supports arrow expand/collapse, typeahead, selection and passes axe', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { container } = render(<TreeView label="Files" nodes={nodes} onSelect={onSelect} />);

    const srcItem = screen.getByRole('treeitem', { name: 'src' });
    srcItem.focus();
    expect(srcItem).toHaveAttribute('aria-expanded', 'false');

    await user.keyboard('{ArrowRight}');
    expect(srcItem).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('treeitem', { name: 'atoms' })).toBeInTheDocument();

    await user.keyboard('{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledWith('atoms');

    await user.keyboard('r');
    expect(screen.getByRole('treeitem', { name: 'README.md' })).toHaveFocus();

    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders cleanly during SSR', () => {
    const html = renderToString(<TreeView label="SSR tree" nodes={nodes} defaultExpandedIds={['src']} />);
    expect(html).toContain('m-tree');
    expect(html).toContain('atoms');
  });
});

describe('TreeView initial tab stop follows the selection (#215)', () => {
  it('makes a visible selected node the tab stop', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">before</button>
        <TreeView label="Files" nodes={nodes} defaultExpandedIds={['src']} selectedId="tokens" />
      </>,
    );
    expect(screen.getByRole('treeitem', { name: 'tokens' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('treeitem', { name: 'src' })).toHaveAttribute('tabindex', '-1');
    screen.getByRole('button', { name: 'before' }).focus();
    await user.tab();
    expect(screen.getByRole('treeitem', { name: 'tokens' })).toHaveFocus();
  });

  it('uses the nearest visible ancestor when the selected node is collapsed', () => {
    render(<TreeView label="Files" nodes={nodes} selectedId="atoms" />);
    expect(screen.getByRole('treeitem', { name: 'src' })).toHaveAttribute('tabindex', '0');
  });

  it('keeps the first node as the tab stop without a selection', () => {
    render(<TreeView label="Files" nodes={nodes} />);
    expect(screen.getByRole('treeitem', { name: 'src' })).toHaveAttribute('tabindex', '0');
  });

  it('still moves focus with the arrows after entering on the selected node', async () => {
    const user = userEvent.setup();
    render(<TreeView label="Files" nodes={nodes} defaultExpandedIds={['src']} selectedId="atoms" />);
    screen.getByRole('treeitem', { name: 'atoms' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('treeitem', { name: 'tokens' })).toHaveFocus();
  });
});
