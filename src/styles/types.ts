import type { CSSProperties } from 'react';

export type Size = 'sm' | 'md' | 'lg';
export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

/** style={{ '--p': 0.4 }} con tipos: permite custom properties en línea. */
export type CSSVars = CSSProperties & { [key: `--${string}`]: string | number | undefined };
