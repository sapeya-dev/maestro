import { useId, type ComponentProps, type ReactNode, type Ref } from 'react';
import { Button } from '../../01-atoms/01.01-Button/Button';
import type { IconName } from '../../../icons/registry';
import { Icon } from '../../01-atoms/01.22-Icon/Icon';
import { dataApi, type DataApi, type Tone } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import './EmptyState.css';

export type EmptyVariant = 'empty' | 'no-results' | 'error' | 'offline' | 'no-permission';

const VARIANT_ICON: Record<EmptyVariant, IconName> = {
  empty: 'inbox',
  'no-results': 'search',
  error: 'warning',
  offline: 'ban',
  'no-permission': 'lock',
};

const VARIANT_TONE: Record<EmptyVariant, Tone | undefined> = {
  empty: undefined,
  'no-results': undefined,
  error: 'danger',
  offline: 'warning',
  'no-permission': 'neutral',
};

export interface EmptyStateProps
  extends Omit<ComponentProps<'section'>, 'ref' | 'title'>, Pick<DataApi, 'size' | 'density' | 'motion' | 'tone'> {
  variant?: EmptyVariant;
  title: ReactNode;
  description?: ReactNode;
  /** Replaces the variant glyph. Decorative unless the node names itself. */
  icon?: ReactNode;
  /** The one primary action (C14). Wins over `onClear`. */
  action?: ReactNode;
  /** A link or sample data. Not a second primary. */
  secondary?: ReactNode;
  /** no-results: clears filters when no `action` is passed. */
  onClear?: () => void;
  clearLabel?: string;
  level?: 2 | 3 | 4;
  ref?: Ref<HTMLElement>;
}

/**
 * Empty state (D3, C14, C10.4). An invitation: what belongs here, why it helps, one primary action.
 * Do not use it as a dead end, for a loading skeleton, or for a partial list.
 * no-results offers a way to clear filters. error says what failed and how to fix it.
 * offline and no-permission name the block and a way through. Motion is subtle (a short fade).
 * Hover, press, focus, disabled and loading live on the action.
 */
export function EmptyState({
  variant = 'empty',
  title,
  description,
  icon,
  action,
  secondary,
  onClear,
  clearLabel: clearLabelProp,
  level = 2,
  size,
  density,
  motion = 'subtle',
  tone,
  className,
  ref,
  ...rest
}: EmptyStateProps) {
  const { t } = useLocale();
  const clearLabel = clearLabelProp ?? t('emptyState.clearFilters');
  const titleId = useId();
  const H = `h${level}` as 'h2';
  return (
    <section
      {...rest}
      ref={ref}
      className={cx('m-empty', className)}
      aria-labelledby={titleId}
      data-variant={variant}
      {...dataApi({ size, density, motion, tone: tone ?? VARIANT_TONE[variant] })}
    >
      <div className="m-empty-mark">
        {icon ?? <Icon name={VARIANT_ICON[variant]} size={size === 'sm' ? 'md' : 'lg'} />}
      </div>
      <H id={titleId} className="m-empty-title">
        {title}
      </H>
      {description != null && <p className="m-empty-description">{description}</p>}
      <EmptyActions variant={variant} action={action} secondary={secondary} onClear={onClear} clearLabel={clearLabel} />
    </section>
  );
}

function EmptyActions({
  variant,
  action,
  secondary,
  onClear,
  clearLabel,
}: {
  variant: EmptyVariant;
  action?: ReactNode;
  secondary?: ReactNode;
  onClear?: () => void;
  clearLabel: string;
}) {
  const primary =
    action ??
    (variant === 'no-results' && onClear ? (
      <Button type="button" onClick={onClear}>
        {clearLabel}
      </Button>
    ) : null);
  if (primary == null && secondary == null) return null;
  return (
    <div className="m-empty-actions">
      {primary}
      {secondary != null && <div className="m-empty-secondary">{secondary}</div>}
    </div>
  );
}
