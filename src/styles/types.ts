import type { CSSProperties } from 'react';

export type Size = 'sm' | 'md' | 'lg';
export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type Density = 'compact' | 'comfortable' | 'spacious';
export type Motion = 'none' | 'subtle' | 'expressive';
export type Shape = 'rounded' | 'pill' | 'square';
export type Status = 'idle' | 'success' | 'error';

/** The B7 data-attribute API shared by every atom. */
export interface DataApi {
  tone?: Tone;
  size?: Size;
  density?: Density;
  /** Motion level by frequency of use (M20). Default subtle. */
  motion?: Motion;
}

/** Turns the B7 props into data-* attributes. */
export function dataApi({ tone, size, density, motion }: DataApi, shape?: Shape) {
  return {
    'data-tone': tone,
    'data-size': size,
    'data-density': density,
    'data-motion': motion,
    'data-shape': shape,
  } as const;
}

/** style={{ '--hold': 0.4 }} with types. */
export type CSSVars = CSSProperties & { [key: `--${string}`]: string | number | undefined };
