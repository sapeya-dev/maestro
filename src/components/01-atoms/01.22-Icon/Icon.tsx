import type { ComponentProps, ReactElement, Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { extraIcons, icons, mirrored, opticalShift, type IconName } from '../../../icons/registry';
import type { Size, Tone } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import './Icon.css';

/** A registry name, a name added with registerIcons, or any Lucide component. */
export type IconSource = IconName | (string & {}) | LucideIcon;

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
 * Real inline <svg> from Lucide (so it can be drawn and morphed). Sizes sm/md/lg are 16/20/24
 * via --icon-sm/md/lg, each with its own stroke (B4.5). currentColor. Glyphs in `opticalShift`
 * get data-optical so a translate recentres them (E8). Names in `mirrored` get data-mirror and
 * flip under :dir(rtl); clocks and media controls do not.
 */
export function Icon({ name, label, size, tone, className, ref, ...rest }: IconProps): ReactElement {
  const named = typeof name === 'string';
  const Glyph = named ? (extraIcons[name] ?? icons[name as IconName]) : name;
  if (!Glyph) throw new Error(`Unknown icon "${name}"`);
  const key = named ? (name as IconName) : undefined;
  return (
    <Glyph
      {...rest}
      ref={ref}
      className={cx('m-icon', className)}
      data-size={size}
      data-tone={tone}
      data-optical={key ? opticalShift[key] : undefined}
      data-mirror={key && mirrored.has(key) ? true : undefined}
      data-icon={named ? name : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    />
  );
}
