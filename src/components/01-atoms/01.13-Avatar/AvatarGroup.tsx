import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { dataApi, type DataApi } from '../../../styles/types';
import { useLocale } from '../../../i18n';
import { cx } from '../../../utils/cx';
import { Menu } from '../../02-molecules/02.05-Menu/Menu';
import type { AvatarProps } from './Avatar';
import './AvatarGroup.css';

export interface AvatarGroupProps
  extends Omit<ComponentProps<'div'>, 'ref'>, Pick<DataApi, 'size' | 'density' | 'motion'> {
  /** Accessible name of the group, e.g. "Revisores". */
  label: string;
  /** Faces to show. The rest sit behind a `+N` menu. */
  max?: number;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Avatar group (D1). Overlapping faces with a ring. Use it for a short list of people.
 * Set `max` when the row would overflow; `+N` opens the rest. Do not use it for a single person.
 */
export function AvatarGroup({
  label,
  max,
  size,
  density,
  motion = 'expressive',
  className,
  children,
  ref,
  ...rest
}: AvatarGroupProps) {
  const all = faces(children, size);
  const hidden = max != null && all.length > max ? all.slice(max) : [];
  const shown = hidden.length > 0 ? all.slice(0, max) : all;
  return (
    <div
      {...rest}
      ref={ref}
      role="group"
      aria-label={label}
      className={cx('m-avatar-group', className)}
      {...dataApi({ size, density, motion })}
    >
      {shown}
      {hidden.length > 0 && <Overflow people={hidden} />}
    </div>
  );
}

function Overflow({ people }: { people: Array<ReactElement<AvatarProps>> }) {
  const { t } = useLocale();
  const count = people.length;
  return (
    <Menu
      label={t('avatarGroup.more', { count })}
      items={people.map((person, index) => ({ id: `${person.props.name}-${index}`, label: person.props.name }))}
      trigger={
        <button type="button" className="m-avatar-more m-focus" aria-label={t('avatarGroup.moreTrigger', { count })}>
          +{count}
        </button>
      }
    />
  );
}

function faces(children: ReactNode, size: AvatarGroupProps['size']) {
  return Children.toArray(children)
    .filter(isAvatar)
    .map((avatar) => cloneElement(avatar, { size: avatar.props.size ?? size }));
}

function isAvatar(node: ReactNode): node is ReactElement<AvatarProps> {
  return isValidElement<AvatarProps>(node) && typeof node.props.name === 'string';
}
