import { useRef } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';

export interface UseSelectionOptions {
  /** Ids on the current page. Ids selected on other pages stay selected. */
  ids: string[];
  mode?: 'single' | 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

/**
 * Selection for a list, table or card grid. Multiple mode grows a shift-click range
 * from the last plain click. Single mode keeps one id.
 */
export function useSelection({ ids, mode = 'multiple', value, defaultValue = [], onValueChange }: UseSelectionOptions) {
  const [selected, setSelected] = useControllableState(value, defaultValue, onValueChange);
  const anchor = useRef<string | null>(null);
  const toggle = (id: string, shift: boolean) => {
    if (mode === 'single') {
      anchor.current = id;
      setSelected([id]);
      return;
    }
    if (shift && anchor.current) {
      setSelected(range(ids, selected, anchor.current, id));
      return;
    }
    anchor.current = id;
    setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  };
  const selectAll = () => setSelected([...new Set([...selected, ...ids])]);
  /** Deselects the current ids only; ids selected elsewhere (other pages) stay (#133). */
  const deselectAll = () => setSelected(selected.filter((id) => !ids.includes(id)));
  const clear = () => {
    anchor.current = null;
    setSelected([]);
  };
  return { selected, isSelected: (id: string) => selected.includes(id), toggle, selectAll, deselectAll, clear };
}

function range(ids: string[], selected: string[], from: string, to: string) {
  const start = ids.indexOf(from);
  const end = ids.indexOf(to);
  if (start < 0 || end < 0) return selected.includes(to) ? selected : [...selected, to];
  const slice = ids.slice(Math.min(start, end), Math.max(start, end) + 1);
  return [...new Set([...selected, ...slice])];
}
