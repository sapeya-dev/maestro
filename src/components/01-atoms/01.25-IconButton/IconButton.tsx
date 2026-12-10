import type { Glyph } from '../../../styles/glyphs';
import { cx } from '../../../utils/cx';
import { Button, type ButtonProps } from '../01.01-Button/Button';
import { Icon } from '../01.22-Icon/Icon';
import { Tooltip } from '../01.20-Tooltip/Tooltip';
import './IconButton.css';

export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'iconStart' | 'iconEnd' | 'aria-label'> {
  icon: Glyph;
  /** Obligatorio (poka-yoke §5): un botón sin texto no puede quedarse sin nombre accesible. */
  label: string;
  /** Muestra `label` como tooltip (solo ayuda para ratón/teclado). */
  tooltip?: boolean;
}

export function IconButton({ icon, label, tooltip = true, variant = 'tinted', className, ...rest }: IconButtonProps) {
  const button = (
    <Button {...rest} variant={variant} aria-label={label} className={cx('btn-icon-only', className)}>
      <Icon name={icon} />
    </Button>
  );
  return tooltip ? (
    <Tooltip content={label} describe={false}>
      {button}
    </Tooltip>
  ) : (
    button
  );
}
