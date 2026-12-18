import type { Ref } from 'react';
import type { Placement } from '@floating-ui/react';
import { cx } from '../../../utils/cx';
import { Button, type ButtonProps } from '../01.01-Button/Button';
import { Icon, type IconSource } from '../01.22-Icon/Icon';
import { Tooltip } from '../01.20-Tooltip/Tooltip';
import './IconButton.css';

export interface IconButtonProps extends Omit<
  ButtonProps,
  'children' | 'iconStart' | 'iconEnd' | 'aria-label' | 'asChild'
> {
  icon: IconSource;
  /** Required (V5 poka-yoke): an icon-only button always has an accessible name. */
  label: string;
  /** Icon shown while pressed (toggle). The swap animates (E3). */
  iconPressed?: IconSource;
  /** Desktop tooltip with the label (V6, D1). Default on. */
  tooltip?: boolean;
  tooltipPlacement?: Placement;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * Square, 44px hit area, accessible name, tooltip on desktop (D1).
 * Glyphs are stacked and swapped by CSS (CSS first, B3.1): the outgoing one spins out fast,
 * the incoming one springs in. Success / error swap to a check or an x and the tone follows (E3, E10).
 */
export function IconButton({
  icon,
  label,
  iconPressed,
  pressed,
  status = 'idle',
  tooltip = true,
  tooltipPlacement,
  variant = 'ghost',
  className,
  ref,
  ...rest
}: IconButtonProps) {
  const active =
    status === 'success' ? 'success' : status === 'error' ? 'error' : pressed && iconPressed ? 'pressed' : 'base';
  const button = (
    <Button
      {...rest}
      ref={ref}
      variant={variant}
      pressed={pressed}
      aria-label={label}
      data-glyph={active}
      className={cx('m-iconbtn', className)}
    >
      <span className="m-iconbtn-stack" aria-hidden="true">
        <Icon name={icon} className="m-iconbtn-glyph" data-active={active === 'base' || undefined} />
        {iconPressed && (
          <Icon name={iconPressed} className="m-iconbtn-glyph" data-active={active === 'pressed' || undefined} />
        )}
        <Icon name="check" className="m-iconbtn-glyph" data-active={active === 'success' || undefined} />
        <Icon name="x" className="m-iconbtn-glyph" data-active={active === 'error' || undefined} />
      </span>
    </Button>
  );
  if (!tooltip) return button;
  return (
    <Tooltip content={label} describe={false} placement={tooltipPlacement}>
      {button}
    </Tooltip>
  );
}
