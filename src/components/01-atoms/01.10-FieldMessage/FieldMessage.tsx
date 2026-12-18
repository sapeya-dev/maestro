import type { ComponentProps, Ref } from 'react';
import type { IconName } from '../../../icons/registry';
import type { Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon } from '../01.22-Icon/Icon';
import './FieldMessage.css';

export interface FieldMessageProps extends Omit<ComponentProps<'p'>, 'ref'> {
  /** Link it to the control with aria-describedby={id}. */
  id: string;
  tone?: Extract<Tone, 'neutral' | 'danger' | 'success' | 'warning' | 'info'>;
  /** Keep the line's space even when empty, so nothing jumps (U13). */
  reserve?: boolean;
  ref?: Ref<HTMLParagraphElement>;
}

const iconFor: Record<NonNullable<FieldMessageProps['tone']>, IconName> = {
  neutral: 'info',
  info: 'info',
  danger: 'warning',
  success: 'circle-check',
  warning: 'warning',
};

/**
 * Hint or error under a field. Icon first, then text (E10): meaning is never colour alone.
 * Errors say what failed and how to fix it (B10) and are announced politely.
 */
export function FieldMessage({
  id,
  tone = 'neutral',
  reserve = true,
  className,
  children,
  ref,
  ...rest
}: FieldMessageProps) {
  const empty = children == null || children === '';
  return (
    <p
      {...rest}
      ref={ref}
      id={id}
      className={cx('m-field-message', className)}
      data-tone={tone}
      data-reserve={reserve || undefined}
      data-empty={empty || undefined}
      aria-live={rest['aria-live'] ?? (tone === 'danger' ? 'polite' : undefined)}
    >
      {!empty && <Icon name={iconFor[tone]} size="sm" className="m-field-message-icon" />}
      <span>{children}</span>
    </p>
  );
}
