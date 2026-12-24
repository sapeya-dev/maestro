import { createContext, useContext } from 'react';

/**
 * Where descendant overlays (Menu, Popover, Tooltip, Select, Dialog, Sheet, ImageZoom) are portalled.
 * Pass the element itself, e.g. from a callback ref kept in state: `const [el, setEl] = useState<HTMLElement | null>(null)`.
 */
export type PortalContainer = HTMLElement | null | undefined;

export const PortalContainerContext = createContext<PortalContainer>(undefined);

/**
 * Resolves the FloatingPortal `root` for an overlay: the local `portalContainer` prop, else the
 * nearest `PortalProvider` / `MaestroProvider portalContainer`, else `undefined` (`document.body`).
 */
export function usePortalRoot(local?: PortalContainer): HTMLElement | undefined {
  const inherited = useContext(PortalContainerContext);
  return local ?? inherited ?? undefined;
}

const rootIds = new WeakMap<HTMLElement, number>();
let nextRootId = 0;

/**
 * Key for `FloatingPortal`: Floating UI creates its portal node once and does not move it when
 * `root` changes later (e.g. a host container that arrives from a callback ref), so the portal is
 * remounted whenever the resolved container changes.
 */
export function portalRootKey(root: HTMLElement | undefined): string {
  if (!root) return 'body';
  let id = rootIds.get(root);
  if (id === undefined) {
    id = ++nextRootId;
    rootIds.set(root, id);
  }
  return `root-${id}`;
}
