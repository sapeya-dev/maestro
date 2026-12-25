import type { ComponentProps, ReactNode, Ref } from 'react';
import { useLocale, type MessageKey } from '../../../i18n';
import { dataApi, type DataApi, type Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon, type IconSource } from '../../01-atoms/01.22-Icon/Icon';
import { Text } from '../../01-atoms/01.24-Text/Text';
import './Timeline.css';

export type TimelineItemState = 'done' | 'current' | 'pending';

export interface TimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Visible time label, e.g. "24/12/2026 10:32" or "hace 2 h". */
  time?: ReactNode;
  /** Machine-readable date for the `<time datetime>` element (ISO 8601). */
  dateTime?: string;
  /** Marker tone. Never the only signal: the marker also shows an icon (or `marker` text). */
  tone?: Tone;
  /** Icon inside the marker. Defaults to an icon per tone. */
  icon?: IconSource;
  /** Short text inside the marker instead of an icon (e.g. initials or a step number). */
  marker?: ReactNode;
  /** `current` marks the active step (aria-current="step"); `pending` dims it. */
  state?: TimelineItemState;
  /** Text alternative for the tone/state, read by assistive tech. Defaults from tone and state. */
  statusLabel?: string;
}

export interface TimelineProps
  extends Omit<ComponentProps<'ol'>, 'ref' | 'children'>, Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** Accessible name of the timeline. */
  label: string;
  items: ReadonlyArray<TimelineItem>;
  /** Shown when `items` is empty. */
  empty?: ReactNode;
  ref?: Ref<HTMLOListElement>;
}

const TONE_ICON: Record<Tone, IconSource> = {
  neutral: 'info',
  accent: 'info',
  success: 'check',
  warning: 'warning',
  danger: 'x',
  info: 'info',
};

const TONE_LABEL: Record<Tone, MessageKey> = {
  neutral: 'timeline.event',
  accent: 'timeline.event',
  success: 'timeline.success',
  warning: 'timeline.warning',
  danger: 'timeline.error',
  info: 'timeline.info',
};

/**
 * Timeline (D3, C10). Activity history, document status history and audit trails as an ordered list.
 * Each item has a marker (tone + icon or text, never colour alone), a connector to the next marker,
 * an optional `<time datetime>` and optional current / pending state. Use `List` for plain feeds
 * without chronology markers. Motion level: none (markers do not animate).
 */
export function Timeline({
  label,
  items,
  empty: emptyProp,
  size,
  density,
  motion,
  className,
  ref,
  ...rest
}: TimelineProps) {
  const { t } = useLocale();
  const empty = emptyProp ?? t('timeline.empty');
  const defaultStatus = (item: TimelineItem): string => {
    const tone = t(TONE_LABEL[item.tone ?? 'neutral']);
    if (item.state === 'current') return tone + ', ' + t('timeline.current');
    if (item.state === 'pending') return tone + ', ' + t('timeline.pending');
    return tone;
  };
  if (items.length === 0) {
    return (
      <div className={cx('m-timeline-empty', className)} {...dataApi({ size, density, motion })}>
        <Text variant="body-sm" color="secondary">
          {empty}
        </Text>
      </div>
    );
  }

  return (
    <ol
      ref={ref}
      aria-label={label}
      className={cx('m-timeline', className)}
      {...dataApi({ size, density, motion })}
      {...rest}
    >
      {items.map((item, index) => {
        const tone = item.tone ?? 'neutral';
        const state = item.state ?? 'done';
        const last = index === items.length - 1;
        return (
          <li
            key={item.id}
            className="m-timeline-item"
            data-tone={tone}
            data-state={state}
            data-last={last || undefined}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="m-timeline-marker" aria-hidden="true">
              {item.marker ?? <Icon name={item.icon ?? TONE_ICON[tone]} size="sm" />}
            </span>
            {!last && <span className="m-timeline-connector" aria-hidden="true" />}
            <div className="m-timeline-content">
              <div className="m-timeline-head">
                <span className="m-timeline-title">{item.title}</span>
                {item.time != null &&
                  (item.dateTime ? (
                    <time className="m-timeline-time" dateTime={item.dateTime}>
                      {item.time}
                    </time>
                  ) : (
                    <span className="m-timeline-time">{item.time}</span>
                  ))}
              </div>
              {item.description != null && <div className="m-timeline-description">{item.description}</div>}
              <span className="m-sr-only">{item.statusLabel ?? defaultStatus(item)}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
