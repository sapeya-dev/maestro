import type { ComponentProps, ReactElement, Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { icons, opticalShift, type IconName } from '../../../icons/registry';
import type { Size, Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Icon.css';

export type IconSource = IconName | LucideIcon;

export interface IconProps extends Omit<ComponentProps<'svg'>, 'name' | 'ref'> {
  /** A registry name ("check") or any Lucide component. */
  name: IconSource;
  /** With a label the icon is informative (role="img"); without, it is decorative. */
  label?: string;
  size?: Size;
  tone?: Tone;
  ref?: Ref<SVGSVGElement>;
}

/**
 * Real inline <svg> from Lucide (so it can be drawn and morphed), sized 16/20/24 with one
 * stroke per size (B4.5), currentColor, and an optical nudge for off-balance glyphs (E8).
 */
export function Icon({ name, label, size, tone, className, ref, ...rest }: IconProps): ReactElement {
  const Glyph: LucideIcon = typeof name === 'string' ? icons[name] : name;
  const shift = typeof name === 'string' ? opticalShift[name] : undefined;
  return (
    <Glyph
      {...rest}
      ref={ref}
      className={cx('m-icon', className)}
      data-size={size}
      data-tone={tone}
      data-optical={shift}
      data-icon={typeof name === 'string' ? name : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    />
  );
}
