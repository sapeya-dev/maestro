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
