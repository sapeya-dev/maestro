import { describe, expect, it } from 'vitest';
import { detectBrowserFeatures } from './features';

describe('detectBrowserFeatures (#83)', () => {
  it('returns a typed boolean feature map without throwing in jsdom or SSR', () => {
    const f = detectBrowserFeatures();
    expect(typeof f.scrollTimeline).toBe('boolean');
    expect(typeof f.fieldSizing).toBe('boolean');
    expect(typeof f.startingStyle).toBe('boolean');
    expect(typeof f.lightDark).toBe('boolean');
    expect(typeof f.interpolateSize).toBe('boolean');
    expect(typeof f.reducedMotion).toBe('boolean');
  });
});
