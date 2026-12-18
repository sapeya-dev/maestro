import { expect, test } from '@playwright/test';
import { openShowcase } from './helpers.js';

test.describe('RTL layout and +40% text-expansion audit (#72)', () => {
  test('renders showcase in RTL with flipped logical order and zero horizontal page overflow', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await openShowcase(page, { dir: 'rtl' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    // Logical order in RTL: first tab sits to the right of the second tab
    const tabOrder = await page.locator('#mol-tabs [role="tab"]').evaluateAll((els) => {
      if (els.length < 2) return { ok: false, firstX: 0, secondX: 0 };
      const a = els[0].getBoundingClientRect();
      const b = els[1].getBoundingClientRect();
      return { ok: a.left > b.left, firstX: a.left, secondX: b.left };
    });
    expect(tabOrder.ok).toBe(true);

    // No unintended document-level horizontal overflow in RTL
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 2);
    expect(errors).toEqual([]);
  });

  test('buttons grow cleanly under +40% pseudo-locale text expansion without clipping', async ({ page }) => {
    await openShowcase(page);

    const clipped = await page.locator('#button .m-btn').evaluateAll((buttons) => {
      const issues: string[] = [];
      for (const btn of buttons) {
        if (!(btn instanceof HTMLElement)) continue;
        const label = btn.querySelector('.m-btn-label');
        if (!label || !label.textContent) continue;
        const original = label.textContent;
        const pad = 'x'.repeat(Math.max(4, Math.ceil(original.length * 0.4)));
        label.textContent = `${original} ${pad}`;
        const btnRect = btn.getBoundingClientRect();
        const labelRect = label.getBoundingClientRect();
        if (labelRect.right > btnRect.right + 1 || labelRect.left < btnRect.left - 1) {
          issues.push(`Button "${original}" clipped label outside bounds`);
        }
      }
      return issues;
    });

    expect(clipped).toEqual([]);
  });
});
