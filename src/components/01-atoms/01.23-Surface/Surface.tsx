import { createContext, useContext, type ComponentProps, type ReactNode, type Ref } from 'react';
import { dataApi, type CSSVars, type DataApi } from '../../../styles/types';
import { cx } from '../../../utils/cx';
import { Icon } from '../01.22-Icon/Icon';
import './Surface.css';

type Pad = 'none' | 'sm' | 'md' | 'lg';
const padToken: Record<Pad, string> = { none: 'var(--space-0)', sm: 'var(--space-2)', md: 'var(--space-4)', lg: 'var(--space-5)' };

/** The radius a child surface must use: outer − border − padding (E7), as a CSS expression. */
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
  as = 'div', variant = 'solid', padding = 'md', danger, dangerTitle, notchBadge, density, tone,
  className, style, children, ref, ...rest
}: SurfaceProps) {
  const parent = useContext(NestedRadius);
  const Tag = as as 'div';
  const radius = parent ?? 'var(--radius-2xl)';
  const pad = danger === 'full' ? 'var(--space-2)' : padToken[padding];
  const bw = variant === 'outline' || danger ? 'var(--border-width)' : 'var(--space-0)';
  const inner = `max(0px, calc(${radius} - ${bw} - ${pad}))`;
  const vars: CSSVars = { ...style, '--surface-radius': radius, '--surface-pad': pad, '--surface-bw': bw };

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
