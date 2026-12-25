import { useEffect, useId, useState, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { Kbd } from '../../01-atoms/01.19-Kbd/Kbd';
import { Button } from '../../01-atoms/01.01-Button/Button';
import { Dialog } from '../03.01-Dialog/Dialog';
import { fuzzy } from './fuzzy';
import { useCommands, type Command } from './store';
import './CommandPalette.css';

export interface CommandPaletteProps extends Pick<DataApi, 'density' | 'motion'> {
  /** Extra commands besides the ones from `registerCommands`. */
  commands?: Command[];
  recent?: string[];
  /** Page scope. Global commands (no scope) stay. */
  scope?: string;
  /** Listen for Mod+K. Turn off when another palette owns the keys. */
  hotkey?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * Command palette (D3). Mod+K opens it at once. Type to filter, including letters
 * that are not next to each other. Recents sit above the groups.
 * Use it to jump to an action. Do not use it as the page's main search.
 */
export function CommandPalette({
  commands = [],
  recent = [],
  scope,
  hotkey = true,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  density,
  motion = 'none',
  className,
}: CommandPaletteProps) {
  const { t } = useLocale();
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const registered = useCommands(scope);
  const list = [...registered, ...commands];
  useHotkey(hotkey, open, setOpen);
  return (
    <Dialog
      className={className}
      title={t('commandPalette.list')}
      motion={motion}
      density={density}
      open={open}
      onOpenChange={setOpen}
      trigger={<Button>{t('commandPalette.list')}</Button>}
    >
      <Palette commands={list} recent={recent} onRun={() => setOpen(false)} />
    </Dialog>
  );
}

function useHotkey(hotkey: boolean, open: boolean, setOpen: (open: boolean) => void) {
  useEffect(() => {
    if (!hotkey) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key.toLowerCase() !== 'k' || event.altKey || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen(!open);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hotkey, open, setOpen]);
}

function Palette({ commands, recent, onRun }: { commands: Command[]; recent: string[]; onRun: () => void }) {
  const { t } = useLocale();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [pending, setPending] = useState<string | null>(null);
  const listId = useId();
  const matched = commands.flatMap((command) => {
    const hit = fuzzy(`${command.label} ${command.keywords ?? ''}`, query);
    return hit ? [{ command, ranges: hit.ranges }] : [];
  });
  const recentIds = new Set(recent);
  const recentRows = matched.filter((row) => recentIds.has(row.command.id));
  const rest = matched.filter((row) => !recentIds.has(row.command.id));
  const groups = groupRows(rest, t('commandPalette.actions'));
  // Keyboard order follows the rendered order: recents, then groups in the order they appear (#173).
  const flat = [...recentRows, ...[...groups.values()].flat()];
  const run = (command: Command) => {
    setPending(command.id);
    void Promise.resolve(command.perform()).finally(() => {
      setPending(null);
      onRun();
    });
  };
  const onKey = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => Math.min(flat.length - 1, index + 1));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    }
    if (event.key === 'Enter' && flat[active]) {
      event.preventDefault();
      run(flat[active].command);
    }
  };
  return (
    <div className="m-cmd" {...dataApi({ motion: 'none' })}>
      <input
        className="m-cmd-input m-focus"
        role="combobox"
        aria-label={t('commandPalette.search')}
        aria-expanded="true"
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={flat[active] ? optionId(flat[active].command.id) : undefined}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={onKey}
      />
      <ul id={listId} role="listbox" aria-label={t('commandPalette.list')} className="m-cmd-list">
        {recentRows.length > 0 && (
          <Group
            label={t('commandPalette.recent')}
            rows={recentRows}
            active={active}
            flat={flat}
            pending={pending}
            onRun={run}
          />
        )}
        {[...groups.entries()].map(([label, rows]) => (
          <Group key={label} label={label} rows={rows} active={active} flat={flat} pending={pending} onRun={run} />
        ))}
      </ul>
      {flat.length === 0 && <Empty commands={commands} onRun={run} />}
    </div>
  );
}

function Group({
  label,
  rows,
  active,
  flat,
  pending,
  onRun,
}: {
  label: string;
  rows: Row[];
  active: number;
  flat: Row[];
  pending: string | null;
  onRun: (command: Command) => void;
}) {
  return (
    <li role="presentation">
      <p className="m-cmd-group">{label}</p>
      <ul role="group" aria-label={label}>
        {rows.map((row) => (
          <Option
            key={row.command.id}
            row={row}
            selected={flat[active]?.command.id === row.command.id}
            pending={pending === row.command.id}
            onRun={onRun}
          />
        ))}
      </ul>
    </li>
  );
}

function Option({
  row,
  selected,
  pending,
  onRun,
}: {
  row: Row;
  selected: boolean;
  pending: boolean;
  onRun: (command: Command) => void;
}) {
  return (
    <li
      id={optionId(row.command.id)}
      role="option"
      aria-selected={selected}
      data-active={selected || undefined}
      aria-busy={pending || undefined}
      className="m-cmd-option"
      onMouseDown={(event) => {
        event.preventDefault();
        onRun(row.command);
      }}
    >
      <span>
        <Highlight text={row.command.label} ranges={row.ranges} />
      </span>
      {row.command.shortcut && <Kbd keys={row.command.shortcut} size="sm" />}
    </li>
  );
}

function Empty({ commands, onRun }: { commands: Command[]; onRun: (command: Command) => void }) {
  const { t } = useLocale();
  const ideas = commands.slice(0, 3);
  return (
    <div className="m-cmd-empty">
      <p role="status">{t('commandPalette.noMatch')}</p>
      {ideas.length > 0 && (
        <p>
          {t('commandPalette.tryWith')}{' '}
          {ideas.map((command) => (
            <button key={command.id} type="button" className="m-cmd-idea m-focus" onClick={() => onRun(command)}>
              {command.label}
            </button>
          ))}
        </p>
      )}
    </div>
  );
}

function Highlight({ text, ranges }: { text: string; ranges: [number, number][] }) {
  if (!ranges.length) return text;
  const out: ReactNode[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start > at) out.push(text.slice(at, start));
    out.push(
      <mark key={start} className="m-cmd-mark">
        {text.slice(start, end)}
      </mark>,
    );
    at = end;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

function groupRows(rows: Row[], fallbackGroup: string) {
  const groups = new Map<string, Row[]>();
  for (const row of rows) {
    const key = row.command.group ?? fallbackGroup;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return groups;
}

function optionId(id: string) {
  return `m-cmd-${id}`;
}

type Row = { command: Command; ranges: [number, number][] };
