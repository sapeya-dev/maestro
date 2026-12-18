import { describe, expect, it } from 'vitest';
import { ensureMotion, Flip, loadGsapPlugin } from './register';

describe('motion/register lazy plugin loader (#29)', () => {
  it('initializes core motion synchronously with Flip available', () => {
    const g = ensureMotion();
    expect(typeof g.to).toBe('function');
    expect(typeof Flip.getState).toBe('function');
  });

  it('lazily loads and caches optional GSAP plugins on demand', async () => {
    const p1 = loadGsapPlugin('Draggable');
    const p2 = loadGsapPlugin('Draggable');
    expect(p1).toBe(p2);
    const Draggable = await p1;
    expect(Draggable).toBeDefined();
  });
});
