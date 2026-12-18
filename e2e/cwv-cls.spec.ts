import { expect, test } from '@playwright/test';
import { openShowcase } from './helpers.js';

test.describe('Core Web Vitals CLS check (#86)', () => {
  test('keeps cumulative layout shift under 0.05 on initial showcase load', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
          if (!shift.hadRecentInput && typeof shift.value === 'number') {
            (window as unknown as { __cls: number }).__cls += shift.value;
          }
        }
      });
      obs.observe({ type: 'layout-shift', buffered: true });
    });

    await openShowcase(page);
    await page.waitForTimeout(300);

    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.05);
  });
});
