import { useContext, type ReactNode } from 'react';
import { PortalContainerContext, type PortalContainer } from './portalContext';

export interface PortalProviderProps {
  /** Container for descendant overlays. `null` / `undefined` inherits the parent provider (or `document.body`). */
  container?: PortalContainer;
  children: ReactNode;
}

/**
 * Sets the portal container for descendant overlays (#101). Use it when a host owns a modal layer
 * (overlays must stay inside the modal so they are not inert) or a nested `data-theme` scope
 * (overlays then inherit that scope's tokens). Without a provider, overlays render into `document.body`.
 */
export function PortalProvider({ container, children }: PortalProviderProps) {
  const parent = useContext(PortalContainerContext);
  return <PortalContainerContext value={container ?? parent}>{children}</PortalContainerContext>;
}
