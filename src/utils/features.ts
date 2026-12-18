/**
 * SSR-safe runtime feature detection for modern CSS capabilities used by Maestro (#83).
 */
export interface BrowserFeatures {
  readonly scrollTimeline: boolean;
  readonly fieldSizing: boolean;
  readonly startingStyle: boolean;
  readonly lightDark: boolean;
  readonly interpolateSize: boolean;
  readonly reducedMotion: boolean;
}

function cssSupports(condition: string): boolean {
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return false;
  try {
    return CSS.supports(condition);
  } catch {
    return false;
  }
}

/**
 * Probes progressive-enhancement browser capabilities safely in both browser and SSR environments.
 */
export function detectBrowserFeatures(): BrowserFeatures {
  const reducedMotion =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  return {
    scrollTimeline: cssSupports('animation-timeline: scroll()'),
    fieldSizing: cssSupports('field-sizing: content'),
    startingStyle: cssSupports('selector(:popover-open)') || cssSupports('overlay: auto'),
    lightDark: cssSupports('color: light-dark(#000, #fff)'),
    interpolateSize: cssSupports('interpolate-size: allow-keywords'),
    reducedMotion,
  };
}
