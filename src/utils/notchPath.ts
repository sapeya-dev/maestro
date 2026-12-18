export type Edge = 'top' | 'right' | 'bottom' | 'left';

export interface NotchGeometry {
  /** How far the panel reaches out of the edge (px). 0 = flush, nothing visible. */
  depth: number;
  /** Panel length along the edge, without the fillets (px). */
  length: number;
  /** Concave fillet radius where the panel meets the edge (the "neck"). */
  fillet: number;
  /** Convex radius of the panel's free corners. */
  radius: number;
  /** Fillet reserved in the box (the box does not resize while the fillet grows). */
  maxFillet: number;
}

/**
 * Outline of a panel that grows out of an edge, joined to it by concave fillets: an iPhone-like
 * "liquid neck". Drawn once in edge-local coordinates (u = distance from the edge, v = along it)
 * and mapped to the side, so all four edges share one formula. Arc sweeps flip for mirrored sides.
 * Box size: along = length + 2·maxFillet, across = depth.
 */
export function notchPath(edge: Edge, g: NotchGeometry, boxAcross: number): string {
  const W = Math.max(0, g.depth);
  const H = Math.max(0, g.length);
  const f = Math.max(0, Math.min(g.fillet, W, g.maxFillet));
  const R = Math.max(0, Math.min(g.radius, W - f, H / 2));
  const v0 = g.maxFillet - f;
  const map = (u: number, v: number): [number, number] => {
    switch (edge) {
      case 'left':
        return [u, v];
      case 'right':
        return [boxAcross - u, v];
      case 'top':
        return [v, u];
      case 'bottom':
        return [v, boxAcross - u];
    }
  };
  const mirrored = edge === 'right' || edge === 'top';
  const sw = (s: 0 | 1) => (mirrored ? 1 - s : s);
  const P = (u: number, v: number) =>
    map(u, v)
      .map((n) => +n.toFixed(2))
      .join(' ');
  const A = (r: number, s: 0 | 1, u: number, v: number) =>
    `A ${+r.toFixed(2)} ${+r.toFixed(2)} 0 0 ${sw(s)} ${P(u, v)}`;
  if (W <= 0.01) return `M ${P(0, v0)} L ${P(0, v0 + 2 * f + H)} Z`;
  return [
    `M ${P(0, v0)}`,
    A(f, 0, f, v0 + f),
    `L ${P(W - R, v0 + f)}`,
    A(R, 1, W, v0 + f + R),
    `L ${P(W, v0 + f + H - R)}`,
    A(R, 1, W - R, v0 + f + H),
    `L ${P(f, v0 + f + H)}`,
    A(f, 0, 0, v0 + 2 * f + H),
    'Z',
  ].join(' ');
}
