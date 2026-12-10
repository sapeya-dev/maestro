import { describe, expect, it } from 'vitest';
import { notchPath } from './notchPath';

const g = { depth: 60, length: 100, fillet: 12, radius: 24, maxFillet: 12 };

describe('notchPath', () => {
  it('right edge: starts on the edge, fillets concave (sweep 1 when mirrored), corners convex', () => {
    const d = notchPath('right', g, 60);
    expect(d.startsWith('M 60 0')).toBe(true);
    expect(d).toContain('A 12 12 0 0 1 48 12');
    expect(d).toContain('A 24 24 0 0 0 0 36');
    expect(d.endsWith('Z')).toBe(true);
  });
  it('left edge is the mirror of right', () => {
    const d = notchPath('left', g, 60);
    expect(d.startsWith('M 0 0')).toBe(true);
    expect(d).toContain('A 12 12 0 0 0 12 12');
  });
  it('bottom edge maps along x, grows upward', () => {
    expect(notchPath('bottom', g, 60).startsWith('M 0 60')).toBe(true);
  });
  it('depth 0 collapses to a line on the edge; fillets never exceed depth', () => {
    expect(notchPath('top', { ...g, depth: 0 }, 60)).not.toContain('A');
    expect(notchPath('left', { ...g, depth: 5 }, 60)).toContain('A 5 5');
  });
});
