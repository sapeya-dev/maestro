import type { ComponentProps, ReactNode, Ref } from 'react';
import { useControllableState } from '../../../hooks/useControllableState';
import { useLocale } from '../../../i18n';
import { dataApi, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import './Chip.css';

interface ChipBase extends Omit<DataApi, 'tone'> {
  children: ReactNode;
  icon?: IconSource;
  tone?: DataApi['tone'];
  className?: string;
  disabled?: boolean;
}

export interface ChipToggleProps extends ChipBase, Omit<ComponentProps<'button'>, 'children' | 'ref' | 'onToggle'> {
  /** Filter chip: aria-pressed; a check springs in when selected (E10). */
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  onRemove?: never;
  ref?: Ref<HTMLButtonElement>;
}

export interface ChipTagProps extends ChipBase, Omit<ComponentProps<'span'>, 'children' | 'ref'> {
  /** Tag chip with a labelled remove button. */
  onRemove: () => void;
  removeLabel?: string;
  selected?: never;
  ref?: Ref<HTMLSpanElement>;
}

export type ChipProps = ChipToggleProps | ChipTagProps;

/** Chip (D1): a filter toggle or a removable tag. Icon first, text second; never colour alone. */
export function Chip(props: ChipProps) {
  const { t } = useLocale();
  if ('onRemove' in props && props.onRemove) {
    const { children, icon, tone, size, density, motion, className, disabled, onRemove, removeLabel, ref, ...rest } =
      props;
    return (
      <span
        {...rest}
        ref={ref}
        className={cx('m-chip', className)}
        {...dataApi({ tone, size, density, motion })}
        data-kind="tag"
        data-disabled={disabled || undefined}
      >
        {icon && <Icon name={icon} size="sm" className="m-chip-icon" />}
        <span className="m-chip-text">{children}</span>
        <button
          type="button"
          className="m-chip-remove m-focus"
          aria-label={
            removeLabel ??
            (typeof children === 'string' && children ? t('common.removeItem', { item: children }) : t('common.remove'))
          }
          disabled={disabled}
          onClick={onRemove}
        >
          <Icon name="x" size="sm" />
        </button>
      </span>
    );
  }
  const {
    children,
    icon,
    tone,
    size,
    density,
    motion,
    className,
    disabled,
    selected: sel,
    defaultSelected = false,
    onSelectedChange,
    onClick,
    ref,
    ...rest
  } = props as ChipToggleProps;
  return (
    <ChipToggle
      {...{
        children,
        icon,
        tone,
        size,
        density,
        motion,
        className,
        disabled,
        sel,
        defaultSelected,
        onSelectedChange,
        onClick,
        ref,
        rest,
      }}
    />
  );
}

function ChipToggle({
  children,
  icon,
  tone,
  size,
  density,
  motion,
  className,
  disabled,
  sel,
  defaultSelected,
  onSelectedChange,
  onClick,
  ref,
  rest,
}: Omit<ChipToggleProps, 'selected'> & { sel?: boolean; rest: Omit<ComponentProps<'button'>, 'ref'> }) {
  const [selected, setSelected] = useControllableState(sel, defaultSelected ?? false, onSelectedChange);
  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      className={cx('m-chip', 'm-focus', className)}
      {...dataApi({ tone, size, density, motion })}
      data-kind="toggle"
      data-selected={selected || undefined}
      aria-pressed={selected}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) setSelected(!selected);
      }}
    >
      <span className="m-chip-check" aria-hidden="true">
        <Icon name="check" size="sm" />
      </span>
      {icon && <Icon name={icon} size="sm" className="m-chip-icon" />}
      <span className="m-chip-text">{children}</span>
    </button>
  );
}
