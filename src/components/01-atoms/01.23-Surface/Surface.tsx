import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from 'react';
import { dataApi, type CSSVars, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { nestedRadius } from '../../../utils/nestedRadius';
import { Icon } from '../01.22-Icon/Icon';
import './Surface.css';

type Pad = 'none' | 'sm' | 'md' | 'lg';
const padToken: Record<Pad, string> = { none: '0px', sm: 'var(--space-2)', md: 'var(--space-4)', lg: 'var(--space-5)' };

const NestedRadius = createContext<string | null>(null);

export interface SurfaceProps extends Omit<ComponentProps<'div'>, 'ref'>, Pick<DataApi, 'density' | 'tone'> {
  as?: 'div' | 'section' | 'article' | 'aside' | 'li' | 'header' | 'footer';
  variant?: 'solid' | 'raised' | 'outline' | 'inset';
  padding?: Pad;
  /** E2 / B4.2: destructive area. full = stripes around, content on a solid panel; band = stripe strip. */
  danger?: 'full' | 'band';
  /** Heading shown with the danger icon (icon + text: stripes are never the only signal). */
  dangerTitle?: ReactNode;
  /** E11 / B4.6: a badge sits on the top-start corner and the border makes room for it. */
  notchBadge?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Surface (common region, V14). Nested surfaces get their radius from the parent:
 * inner = outer − border − padding (E7), never a hand-picked number.
 */
export function Surface({
  as = 'div',
  variant = 'solid',
  padding = 'md',
  danger,
  dangerTitle,
  notchBadge,
  density,
  tone,
  className,
  style,
  children,
  ref,
  ...rest
}: SurfaceProps) {
  const parent = useContext(NestedRadius);
  const Tag = as as 'div';
  // Danger full: the outer radius is derived so the panel keeps a real radius after the
  // stripe frame (E7 still decides the inner one: outer − border − frame).
  const radius = parent ?? (danger === 'full' ? 'var(--stripe-outer-radius)' : 'var(--radius-2xl)');
  const pad = danger === 'full' ? 'var(--stripe-frame)' : padToken[padding];
  const bw = variant === 'outline' || danger ? 'var(--border-width)' : '0px';
  const inner = nestedRadius(radius, pad, bw);
  const vars: CSSVars = {
    ...style,
    '--surface-radius': radius,
    '--surface-pad': pad,
    '--surface-bw': bw,
    '--border-w': bw,
  };

  const body =
    danger === 'full' ? (
      <div className="m-surface-panel">
        {dangerTitle != null && <DangerTitle>{dangerTitle}</DangerTitle>}
        {children}
      </div>
    ) : (
      <>
        {danger === 'band' && dangerTitle != null && <DangerTitle>{dangerTitle}</DangerTitle>}
        {children}
      </>
    );

  return (
    <Tag
      {...rest}
      ref={ref}
      className={cx('m-surface', className)}
      {...dataApi({ density, tone: danger ? 'danger' : tone })}
      data-variant={variant}
      data-danger={danger}
      data-notch={notchBadge != null || undefined}
      style={vars}
    >
      {danger && <DangerStripes />}
      {notchBadge != null && <span className="m-surface-notch-badge">{notchBadge}</span>}
      <NestedRadius.Provider value={inner}>{body}</NestedRadius.Provider>
    </Tag>
  );
}

function DangerTitle({ children }: { children: ReactNode }) {
  return (
    <p className="m-surface-danger-title">
      <Icon name="warning" size="sm" />
      <span>{children}</span>
    </p>
  );
}

/** 2 · .5rem · √2 at a 16px root, so SSR already paints stripes before measuring. */
const DEFAULT_TILE = 2 * 8 * Math.SQRT2;

/**
 * Solid diagonal stripes (E2) as an SVG <pattern>; decorative, so aria-hidden.
 * Barber-pole drift: the SVG is one horizontal period wider than the zone and a CSS loop
 * translates it by exactly that period, so the loop is seamless (see Surface.css).
 * Paused off-screen (IntersectionObserver) so idle zones cost nothing (B8).
 */
function DangerStripes() {
  const id = `m-stripes-${useId().replace(/:/g, '')}`;
  const svg = useRef<SVGSVGElement>(null);
  const [tile, setTile] = useState(DEFAULT_TILE);
  const [visible, setVisible] = useState(true);

  // Percentages inside <pattern> resolve against the SVG viewport, not the tile, so the tile
  // size is measured in px from --stripe-width and written as attributes.
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const measure = () => {
      const cs = getComputedStyle(el.parentElement ?? el);
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const raw = cs.getPropertyValue('--stripe-width').trim();
      const w = raw.endsWith('rem') ? parseFloat(raw) * root : parseFloat(raw) || root / 2;
      const sqrt2 = parseFloat(cs.getPropertyValue('--sqrt-2')) || Math.SQRT2;
      setTile(2 * w * sqrt2);
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
        : null;
    io?.observe(el.parentElement ?? el);
    return () => {
      ro?.disconnect();
      io?.disconnect();
    };
  }, []);

  return (
    <svg
      ref={svg}
      className="m-surface-stripes"
      aria-hidden="true"
      focusable="false"
      data-paused={visible ? undefined : ''}
    >
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" patternTransform="rotate(45)" width={tile} height={tile}>
          <rect className="m-surface-stripes-fill" width={tile} height={tile} />
          <rect className="m-surface-stripes-line" width={tile / 2} height={tile} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
