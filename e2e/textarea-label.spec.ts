import { expect, test } from '@playwright/test';
import { openShowcase } from './helpers.js';

test.describe('Textarea floating label mask on scroll (#64)', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`masks scrolled text beneath the floating label in ${theme} theme`, async ({ page }) => {
      await openShowcase(page, { theme });

      const textarea = page.locator('#sm-textarea');
      await textarea.scrollIntoViewIfNeeded();
      await expect(textarea).toBeVisible();

      const metrics = await textarea.evaluate((ta) => {
        if (!(ta instanceof HTMLTextAreaElement)) throw new Error('Expected textarea');
        const root = ta.closest('.m-textarea');
        const stack = root?.querySelector('.m-field-stack');
        const label = root?.querySelector('.m-field-label');
        const meter = root?.querySelector('.m-scroll-meter');
        if (!root || !stack || !label) throw new Error('Missing textarea parts');

        ta.scrollTop = ta.scrollHeight;
        const fieldStyle = getComputedStyle(root);
        const afterStyle = getComputedStyle(stack, '::after');
        const stackRect = stack.getBoundingClientRect();
        const labelRect = label.getBoundingClientRect();
        const afterHeight = Number.parseFloat(afterStyle.blockSize || afterStyle.height || '0');
        const labelBottomOffset = labelRect.bottom - stackRect.top;

        return {
          scrolled: ta.scrollTop > 0,
          fieldBg: fieldStyle.backgroundColor,
          afterBg: afterStyle.backgroundColor,
          afterPointerEvents: afterStyle.pointerEvents,
          afterHeight,
          labelBottomOffset,
          meterVisible: meter ? getComputedStyle(meter).opacity !== '0' : false,
        };
      });

      expect(metrics.scrolled).toBe(true);
      expect(metrics.afterPointerEvents).toBe('none');
      expect(metrics.afterBg).toBe(metrics.fieldBg);
      expect(metrics.afterHeight).toBeGreaterThanOrEqual(metrics.labelBottomOffset - 0.5);
      expect(metrics.meterVisible).toBe(true);
    });
  }
});
