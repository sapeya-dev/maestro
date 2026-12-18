import type { ComponentProps, Ref } from 'react';
import { dataApi, type DataApi, type Shape } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import './Badge.css';

export interface BadgeProps extends Omit<ComponentProps<'span'>, 'ref'>, Omit<DataApi, 'motion'> {
  /** Icon first, text second (E10, C10): the icon carries the state, not the colour. */
  icon?: IconSource;
  variant?: 'soft' | 'solid' | 'outline';
  shape?: Shape;
  /** Icon-only badge: the label becomes its accessible name. */
  label?: string;
  /** Pop in on mount: a diagonal slide with a spring (notification counts). Re-key to replay. */
  pop?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

export function Badge({
  icon,
  variant = 'soft',
  shape = 'pill',
  label,
  pop = false,
  tone,
  size,
  density,
  className,
  children,
  ref,
  ...rest
}: BadgeProps) {
  const iconOnly = children == null && icon != null;
  return (
    <span
      {...rest}
      ref={ref}
      className={cx('m-badge', className)}
      {...dataApi({ tone, size, density }, shape)}
      data-variant={variant}
      data-pop={pop || undefined}
      data-icon-only={iconOnly || undefined}
      role={iconOnly ? 'img' : rest.role}
      aria-label={iconOnly ? label : rest['aria-label']}
      title={iconOnly ? label : rest.title}
    >
      {icon && <Icon name={icon} size="sm" className="m-badge-icon" />}
      {children != null && <span className="m-badge-text">{children}</span>}
    </span>
  );
}
