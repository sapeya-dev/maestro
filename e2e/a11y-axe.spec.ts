import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { openShowcase } from './helpers.js';

const KEY_SECTIONS = [
  '#button',
  '#input',
  '#mol-tabs',
  '#mol-segmented',
  '#mol-pagination',
  '#mol-scroll-meter',
  '#danger-zone',
] as const;

test.describe('Browser-level axe accessibility audit (#73)', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`has zero critical or serious axe violations on key showcase sections (${theme})`, async ({ page }) => {
      await openShowcase(page, { theme });

      for (const selector of KEY_SECTIONS) {
        const section = page.locator(selector);
        if ((await section.count()) === 0) continue;
        await section.first().scrollIntoViewIfNeeded();

        const results = await new AxeBuilder({ page })
          .include(selector)
          .disableRules(['color-contrast'])
          .analyze();

        const severe = results.violations.filter(
          (v) => v.impact === 'critical' || v.impact === 'serious',
        );
        expect(
          severe.map((v) => `${selector}: [${v.impact}] ${v.id} - ${v.help}`),
        ).toEqual([]);
      }
    });
  }
});
