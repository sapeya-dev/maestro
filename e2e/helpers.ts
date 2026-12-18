import type { Page } from '@playwright/test';

export interface ShowcaseQuery {
  readonly theme?: 'light' | 'dark';
  readonly dir?: 'ltr' | 'rtl';
  readonly density?: 'compact' | 'comfortable' | 'spacious';
  readonly reduced?: boolean;
}

/**
 * Navigates to the showcase with `motionTest=1` enabled so `window.__motionDone`
 * and `window.__motionAdvance` are available in preview builds.
 */
export async function openShowcase(page: Page, query: ShowcaseQuery = {}): Promise<void> {
  const params = new URLSearchParams({ motionTest: '1' });
  if (query.theme) params.set('theme', query.theme);
  if (query.dir) params.set('dir', query.dir);
  if (query.density) params.set('density', query.density);
  if (query.reduced) params.set('reduced', '1');
  await page.goto(`/?${params.toString()}`, { waitUntil: 'networkidle' });
}

/**
 * Finishes all active GSAP timelines via `window.__motionDone()` and waits two
 * animation frames so layout and paint are settled before assertions or screenshots.
 */
export async function settleMotion(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const win = window as Window & { __motionDone?: () => void };
    win.__motionDone?.();
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
}

/**
 * Installs a virtual clock for deterministic GSAP and timer stepping in browser tests.
 */
export async function installMotionClock(page: Page): Promise<{ advance: (ms: number) => Promise<void> }> {
  await page.clock.install();
  return {
    advance: async (ms: number) => {
      await page.clock.runFor(ms);
      await page.evaluate((delta) => {
        const win = window as Window & { __motionAdvance?: (ms: number) => void };
        win.__motionAdvance?.(delta);
      }, ms);
    },
  };
}
