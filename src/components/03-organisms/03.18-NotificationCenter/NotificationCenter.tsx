import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Badge, Button } from '../../01-atoms';
import './NotificationCenter.css';

export interface NotificationItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly group?: string;
  readonly read: boolean;
  readonly timestamp?: string;
  readonly action?: ReactNode;
}

export interface NotificationCenterProps extends Pick<DataApi, 'density' | 'motion'> {
  title?: string;
  items: ReadonlyArray<NotificationItem>;
  /** Override unread badge count (defaults to unread items length). Capped at "99+". */
  unreadCount?: number;
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  emptyMessage?: string;
  className?: string;
}

/** Format unread badge count, capping at "99+" (#46). */
function formatUnreadCount(count: number): string {
  if (count <= 0) return '0';
  return count > 99 ? '99+' : String(count);
}

/**
 * NotificationCenter organism (#46):
 * - Groups notifications by `group` label (defaults to "Recent").
 * - Unread state is communicated via indicator dot, font-weight, border contrast, and SR text (not colour alone).
 * - Unread badge caps at "99+".
 * - Supports bulk "Mark all read" and per-item read/custom actions.
 */
export function NotificationCenter({
  title: titleProp,
  items,
  unreadCount,
  onMarkRead,
  onMarkAllRead,
  emptyMessage: emptyMessageProp,
  density,
  motion,
  className,
}: NotificationCenterProps) {
  const { t } = useLocale();
  const title = titleProp ?? t('notifications.title');
  const emptyMessage = emptyMessageProp ?? t('notifications.empty');
  const computedUnread = unreadCount ?? items.filter((item) => !item.read).length;

  const section = useRef<HTMLElement>(null);
  // Set when a "Mark read" / "Mark all read" button is activated, because that button is
  // removed once the item is read and focus would otherwise fall to the body (#196).
  const pendingFocus = useRef<{ kind: 'one'; id: string; next?: string; prev?: string } | { kind: 'all' } | null>(null);

  useLayoutEffect(() => {
    const pending = pendingFocus.current;
    const root = section.current;
    if (!pending || !root) return;
    const active = document.activeElement;
    // Focus already moved somewhere meaningful: leave it there.
    if (active && active !== document.body && root.contains(active)) {
      pendingFocus.current = null;
      return;
    }
    if (active && active !== document.body && !root.contains(active)) return;
    pendingFocus.current = null;
    let target: HTMLElement | null = null;
    if (pending.kind === 'one') {
      const buttons = [...root.querySelectorAll<HTMLElement>('[data-mark-read]')];
      const byId = (id: string | undefined) => buttons.find((b) => b.dataset.markRead === id) ?? null;
      target = byId(pending.next) ?? byId(pending.prev);
    }
    (target ?? root).focus();
  });

  const groups = useMemo(() => {
    const map = new Map<string, NotificationItem[]>();
    for (const item of items) {
      const key = item.group ?? t('notifications.recent');
      const bucket = map.get(key) ?? [];
      bucket.push(item);
      map.set(key, bucket);
    }
    return [...map.entries()];
  }, [items, t]);

  return (
    <section
      ref={section}
      tabIndex={-1}
      aria-label={title}
      className={cx('m-notif-center', className)}
      {...dataApi({ density, motion })}
      onClickCapture={(event) => {
        // Remember which read button was activated; it disappears once the item is read (#196).
        const button = (event.target as HTMLElement).closest<HTMLElement>('button');
        if (!button) return;
        if (button.dataset.markRead) {
          // Neighbours in rendered order, which can differ from the items order when grouped (#196).
          const buttons = [...(section.current?.querySelectorAll<HTMLElement>('[data-mark-read]') ?? [])];
          const at = buttons.indexOf(button);
          pendingFocus.current = {
            kind: 'one',
            id: button.dataset.markRead,
            next: buttons[at + 1]?.dataset.markRead,
            prev: buttons[at - 1]?.dataset.markRead,
          };
        } else if (button.hasAttribute('data-mark-all')) pendingFocus.current = { kind: 'all' };
      }}
    >
      <header className="m-notif-head">
        <div className="m-notif-title-wrap">
          <h2 className="m-notif-title">{title}</h2>
          {computedUnread > 0 && (
            <Badge tone="info" aria-label={t('notifications.unread', { count: computedUnread })}>
              {formatUnreadCount(computedUnread)}
            </Badge>
          )}
        </div>
        {onMarkAllRead && computedUnread > 0 && (
          <Button variant="ghost" size="sm" data-mark-all="" onClick={onMarkAllRead}>
            {t('notifications.markAllRead')}
          </Button>
        )}
      </header>

      {items.length === 0 ? (
        <p className="m-notif-empty">{emptyMessage}</p>
      ) : (
        groups.map(([groupName, groupItems]) => (
          <div key={groupName}>
            <h3 className="m-notif-group-title">{groupName}</h3>
            <ul className="m-notif-list">
              {groupItems.map((item) => (
                <li key={item.id} className="m-notif-item" data-unread={String(!item.read)}>
                  <div className="m-notif-item-body">
                    {!item.read && <span className="m-notif-dot" aria-hidden="true" />}
                    <div>
                      <p className="m-notif-item-title">
                        {!item.read && <span className="m-sr-only">{t('notifications.unreadPrefix')}</span>}
                        {item.title}
                      </p>
                      {item.description && <p className="m-notif-item-desc">{item.description}</p>}
                      {item.timestamp && <p className="m-notif-item-desc">{item.timestamp}</p>}
                    </div>
                  </div>
                  <div className="m-notif-actions">
                    {item.action}
                    {!item.read && onMarkRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        data-mark-read={item.id}
                        aria-label={t('notifications.markReadItem', { title: item.title })}
                        onClick={() => onMarkRead(item.id)}
                      >
                        {t('notifications.markRead')}
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
