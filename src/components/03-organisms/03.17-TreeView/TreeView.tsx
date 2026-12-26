import { useCallback, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { isRtl } from '../../../utils/direction';
import { fold } from '../../../utils/text';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import './TreeView.css';

export interface TreeNode {
  readonly id: string;
  readonly label: string;
  readonly children?: ReadonlyArray<TreeNode>;
}

export interface TreeViewProps extends Pick<DataApi, 'density' | 'motion'> {
  /** Accessible name of the tree. */
  label: string;
  nodes: ReadonlyArray<TreeNode>;
  defaultExpandedIds?: ReadonlyArray<string>;
  selectedId?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

interface FlatEntry {
  readonly node: TreeNode;
  readonly parentId: string | null;
  readonly hasChildren: boolean;
}

function flattenVisible(
  nodes: ReadonlyArray<TreeNode>,
  expanded: ReadonlySet<string>,
  parentId: string | null = null,
): FlatEntry[] {
  const out: FlatEntry[] = [];
  for (const node of nodes) {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    out.push({ node, parentId, hasChildren });
    if (hasChildren && expanded.has(node.id) && node.children) {
      out.push(...flattenVisible(node.children, expanded, node.id));
    }
  }
  return out;
}

/**
 * Accessible APG TreeView organism (#44):
 * - `role="tree"` / `role="treeitem"` with roving tabindex.
 * - Keyboard: ArrowUp/Down, ArrowRight (expand / move to child), ArrowLeft (collapse / move to parent),
 *   Home/End, Enter/Space select, and first-letter typeahead.
 */
export function TreeView({
  label,
  nodes,
  defaultExpandedIds = [],
  selectedId: controlledSelected,
  onSelect,
  density,
  motion,
  className,
}: TreeViewProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandedIds));
  const [uncontrolledSelected, setUncontrolledSelected] = useState<string | undefined>(undefined);
  // The selected node is the tab stop until focus moves inside the tree (#215).
  const [focusedId, setFocusedId] = useState<string>(() => controlledSelected ?? nodes[0]?.id ?? '');
  const itemRefs = useRef(new Map<string, HTMLDivElement>());

  const selectedId = controlledSelected ?? uncontrolledSelected;
  const visible = useMemo(() => flattenVisible(nodes, expanded), [nodes, expanded]);
  // Set while a treeitem holds focus; stays true if that item is removed from the DOM, and is
  // cleared when focus moves elsewhere on purpose.
  const hadFocus = useRef(false);

  // Roving tab stop (#156): if the focused node is no longer visible (removed from nodes, hidden
  // by a collapsed ancestor, or never present because the tree mounted empty), hand the single
  // tabIndex=0 to its nearest visible ancestor, else the visible selected node, else the first node.
  const focusedVisible = visible.some((v) => v.node.id === focusedId);
  let tabStopId = focusedId;
  if (!focusedVisible) {
    const parents = new Map<string, string | null>();
    const indexParents = (branch: ReadonlyArray<TreeNode>, parentId: string | null) => {
      for (const node of branch) {
        parents.set(node.id, parentId);
        if (node.children) indexParents(node.children, node.id);
      }
    };
    indexParents(nodes, null);
    let ancestor = parents.get(focusedId) ?? null;
    while (ancestor && !visible.some((v) => v.node.id === ancestor)) ancestor = parents.get(ancestor) ?? null;
    const selectedVisible = selectedId && visible.some((v) => v.node.id === selectedId) ? selectedId : undefined;
    tabStopId = ancestor ?? selectedVisible ?? visible[0]?.node.id ?? '';
  }

  // Adjust during render (React restarts the render before committing).
  if (!focusedVisible && tabStopId !== focusedId) setFocusedId(tabStopId);

  // After every commit: if the treeitem that had focus was removed (focus fell to <body>), move
  // focus to the current tab stop so keyboard users keep their place (#156).
  useLayoutEffect(() => {
    const active = document.activeElement;
    if (hadFocus.current && tabStopId && (!active || active === document.body)) {
      itemRefs.current.get(tabStopId)?.focus();
    }
  });

  const focusNode = useCallback((id: string) => {
    setFocusedId(id);
    itemRefs.current.get(id)?.focus();
  }, []);

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectNode = useCallback(
    (id: string) => {
      if (controlledSelected === undefined) setUncontrolledSelected(id);
      onSelect?.(id);
    },
    [controlledSelected, onSelect],
  );

  const handleKeyDown = useCallback(
    (entry: FlatEntry, event: KeyboardEvent<HTMLDivElement>) => {
      const idx = visible.findIndex((v) => v.node.id === entry.node.id);
      if (idx < 0) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const next = visible[idx + 1];
        if (next) focusNode(next.node.id);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const prev = visible[idx - 1];
        if (prev) focusNode(prev.node.id);
      } else if (event.key === (isRtl(event.currentTarget) ? 'ArrowLeft' : 'ArrowRight')) {
        event.preventDefault();
        if (entry.hasChildren && !expanded.has(entry.node.id)) {
          toggleExpand(entry.node.id);
        } else if (entry.hasChildren && entry.node.children?.[0]) {
          focusNode(entry.node.children[0].id);
        }
      } else if (event.key === (isRtl(event.currentTarget) ? 'ArrowRight' : 'ArrowLeft')) {
        event.preventDefault();
        if (entry.hasChildren && expanded.has(entry.node.id)) {
          toggleExpand(entry.node.id);
        } else if (entry.parentId) {
          focusNode(entry.parentId);
        }
      } else if (event.key === 'Home') {
        event.preventDefault();
        if (visible[0]) focusNode(visible[0].node.id);
      } else if (event.key === 'End') {
        event.preventDefault();
        const last = visible[visible.length - 1];
        if (last) focusNode(last.node.id);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectNode(entry.node.id);
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        // Accent- and case-insensitive, like search elsewhere in the library (#216).
        const char = fold(event.key);
        const match =
          visible.find((v, i) => i > idx && fold(v.node.label).startsWith(char)) ??
          visible.find((v) => fold(v.node.label).startsWith(char));
        if (match) focusNode(match.node.id);
      }
    },
    [visible, expanded, focusNode, toggleExpand, selectNode],
  );

  const renderBranch = (branch: ReadonlyArray<TreeNode>, parentId: string | null) =>
    branch.map((node) => {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const isExpanded = expanded.has(node.id);
      const isSelected = selectedId === node.id;
      const entry: FlatEntry = { node, parentId, hasChildren };

      return (
        <li key={node.id} role="none">
          <div
            ref={(el) => {
              if (el) itemRefs.current.set(node.id, el);
              else itemRefs.current.delete(node.id);
            }}
            role="treeitem"
            tabIndex={tabStopId === node.id ? 0 : -1}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-selected={isSelected}
            className="m-tree-row"
            onFocus={() => {
              hadFocus.current = true;
              // Focus can land here without our handlers (script, assistive tech): keep the
              // roving id in sync with the item that actually has focus.
              if (focusedId !== node.id) setFocusedId(node.id);
            }}
            onBlur={(e) => {
              if (e.relatedTarget) hadFocus.current = false;
            }}
            onClick={() => {
              focusNode(node.id);
              selectNode(node.id);
              if (hasChildren) toggleExpand(node.id);
            }}
            onKeyDown={(e) => handleKeyDown(entry, e)}
          >
            <span
              className="m-tree-chevron"
              data-expanded={hasChildren && isExpanded ? 'true' : undefined}
              aria-hidden="true"
            >
              {hasChildren && <Icon name={isExpanded ? 'chevron-down' : 'chevron-right'} size="sm" />}
            </span>
            <span>{node.label}</span>
          </div>
          {hasChildren && isExpanded && node.children && (
            <ul role="group" className="m-tree-group">
              {renderBranch(node.children, node.id)}
            </ul>
          )}
        </li>
      );
    });

  return (
    <ul role="tree" aria-label={label} className={cx('m-tree', className)} {...dataApi({ density, motion })}>
      {renderBranch(nodes, null)}
    </ul>
  );
}
