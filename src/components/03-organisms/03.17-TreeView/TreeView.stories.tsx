import type { Meta, StoryObj } from '@storybook/react-vite';
import { TreeView, type TreeNode } from './TreeView';

const NODES: TreeNode[] = [
  {
    id: 'components',
    label: 'components',
    children: [
      {
        id: 'atoms',
        label: '01-atoms',
        children: [
          { id: 'button', label: 'Button.tsx' },
          { id: 'input', label: 'Input.tsx' },
        ],
      },
      {
        id: 'organisms',
        label: '03-organisms',
        children: [
          { id: 'chart', label: 'Chart.tsx' },
          { id: 'datagrid', label: 'DataGrid.tsx' },
        ],
      },
    ],
  },
  { id: 'styles', label: 'styles/tokens.css' },
];

const meta = {
  title: 'Organisms/TreeView',
  component: TreeView,
  tags: ['autodocs'],
  args: {
    label: 'Repository files',
    nodes: NODES,
    defaultExpandedIds: ['components', 'atoms'],
    selectedId: 'button',
  },
} satisfies Meta<typeof TreeView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllCollapsed: Story = {
  args: { defaultExpandedIds: [], selectedId: undefined },
};
