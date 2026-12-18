import { useSyncExternalStore } from 'react';

export interface Command {
  id: string;
  label: string;
  group?: string;
  /** Keys for Kbd, e.g. ['mod', 'N']. */
  shortcut?: string[];
  keywords?: string;
  /** Empty scope is global. A page scope hides commands from other pages. */
  scope?: string;
  perform: () => void | Promise<void>;
}

const sources = new Map<string, Command[]>();
const listeners = new Set<() => void>();
const caches = new Map<string, Command[]>();

function publish() {
  caches.clear();
  listeners.forEach((listener) => listener());
}

/** Register commands from a provider. Call the return to remove them. */
export function registerCommands(source: string, items: Command[]) {
  sources.set(source, items);
  publish();
  return () => {
    sources.delete(source);
    publish();
  };
}

export function useCommands(scope?: string) {
  return useSyncExternalStore(
    subscribe,
    () => snapshot(scope),
    () => snapshot(scope),
  );
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot(scope?: string) {
  const key = scope ?? '*';
  const hit = caches.get(key);
  if (hit) return hit;
  const all = [...sources.values()].flat().filter((command) => !scope || !command.scope || command.scope === scope);
  caches.set(key, all);
  return all;
}
