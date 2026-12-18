import { expect, test } from '@playwright/test';
import { openShowcase, settleMotion } from './helpers.ts';

test.describe('ScrollMeter and Goo cross-browser verification (#32)', () => {
  test('ScrollMeter binds CSS or JS driver and tracks scroll progress on overflow', async ({ page }, testInfo) => {
    await openShowcase(page);
    await settleMotion(page);

    const textarea = page.locator('#sm-textarea');
    await textarea.scrollIntoViewIfNeeded();

    const before = await textarea.evaluate((el) => {
      const ta = el as HTMLTextAreaElement;
      const wrapper = ta.closest('.m-field');
      const meter = wrapper?.querySelector<HTMLElement>('.m-scroll-meter') ?? null;
      const maxScroll = ta.scrollHeight - ta.clientHeight;
      ta.scrollTop = maxScroll;
      ta.dispatchEvent(new Event('scroll'));
      return {
        driver: meter?.dataset.driver ?? null,
        maxScroll,
        meterWidth: meter?.getBoundingClientRect().width ?? 0,
      };
    });

    expect(before.maxScroll).toBeGreaterThan(20);
    expect(['css', 'js']).toContain(before.driver);
    expect(before.meterWidth).toBeGreaterThan(0);

    await settleMotion(page);

    const after = await textarea.evaluate((el) => {
      const wrapper = el.closest('.m-field');
      const meter = wrapper?.querySelector<HTMLElement>('.m-scroll-meter') ?? null;
      const bar = meter?.querySelector<HTMLElement>('.m-scroll-meter-fill') ?? null;
      return {
        driver: meter?.dataset.driver ?? null,
        barWidth: bar?.getBoundingClientRect().width ?? 0,
      };
    });

    console.log(`[ScrollMeter ${testInfo.project.name}]`, JSON.stringify({ before, after }));
    expect(after.barWidth).toBeGreaterThan(0);
  });

  test('Gooey molecules mount filter and toggle cleanly without runtime errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await openShowcase(page);
    await settleMotion(page);

    const section = page.locator('#mol-gooey');
    await section.scrollIntoViewIfNeeded();

    const buttons = section.locator('button');
    expect(await buttons.count()).toBeGreaterThan(2);

    await buttons.first().click();
    const reduced = await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const filterPresent = await page.locator('svg filter feColorMatrix').count();
    if (reduced) {
      expect(filterPresent).toBe(0);
    } else {
      expect(filterPresent).toBeGreaterThan(0);
    }

    await settleMotion(page);
    expect(errors).toEqual([]);
  });
});
