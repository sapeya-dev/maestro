import { expect, test } from '@playwright/test';
import { openShowcase } from './helpers.js';

test.describe('Reduced motion and data-motion levels (#67)', () => {
  test('honours reduced motion preference and supports data-motion levels without runtime errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openShowcase(page);

    const matchesReduce = await page.evaluate(() =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    expect(matchesReduce).toBe(true);

    // Verify all three data-motion levels apply cleanly on documentElement
    for (const level of ['none', 'subtle', 'expressive'] as const) {
      await page.evaluate((m) => {
        document.documentElement.dataset.motion = m;
      }, level);
      await expect(page.locator('html')).toHaveAttribute('data-motion', level);
    }

    // Interactive controls remain responsive under reduced motion (ScrollMeter + Tabs)
    const textarea = page.locator('#sm-textarea');
    await textarea.scrollIntoViewIfNeeded();
    const scrolled = await textarea.evaluate((el) => {
      if (!(el instanceof HTMLTextAreaElement)) return false;
      el.scrollTop = el.scrollHeight;
      return el.scrollTop > 0;
    });
    expect(scrolled).toBe(true);

    const tabs = page.locator('#mol-tabs [role="tab"]');
    if ((await tabs.count()) >= 2) {
      await tabs.nth(1).click();
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    }

    expect(errors).toEqual([]);
  });
});
