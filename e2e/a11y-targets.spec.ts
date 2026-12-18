import { expect, test } from '@playwright/test';
import { openShowcase } from './helpers.js';

test.describe('44px hit-target and focus-visible audit (#78)', () => {
  test('maintains >= 44px effective hit area (element, ::before or ::after) on buttons and icon buttons', async ({
    page,
  }) => {
    await openShowcase(page);

    const small = await page.locator('#button .m-btn, #iconbutton .m-icon-btn').evaluateAll((els) => {
      const issues: string[] = [];
      for (const el of els) {
        if (!(el instanceof HTMLElement)) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;

        let hitW = rect.width;
        let hitH = rect.height;
        for (const pseudo of ['::before', '::after'] as const) {
          const ps = getComputedStyle(el, pseudo);
          if (ps.content === 'none') continue;
          hitW = Math.max(hitW, Number.parseFloat(ps.width) || 0);
          hitH = Math.max(hitH, Number.parseFloat(ps.height) || 0);
        }

        if (hitW < 43.5 || hitH < 43.5) {
          issues.push(
            `${el.className} ("${el.textContent?.trim() || el.getAttribute('aria-label')}"): ${hitW.toFixed(1)}x${hitH.toFixed(1)}px`,
          );
        }
      }
      return issues;
    });

    expect(small).toEqual([]);
  });

  test('provides visible focus-visible styles across interactive controls', async ({ page }) => {
    await openShowcase(page);

    const hasFocusRule = await page.evaluate(() => {
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          for (const rule of Array.from(sheet.cssRules)) {
            if (rule.cssText.includes(':focus-visible') && rule.cssText.includes('outline')) {
              return true;
            }
          }
        } catch {
          // ignore cross-origin sheets
        }
      }
      return false;
    });
    expect(hasFocusRule).toBe(true);

    // Verify a keyboard-focused button receives a visible outline in Chromium
    if (test.info().project.name.startsWith('chromium')) {
      const btn = page.locator('#button .m-btn').first();
      await btn.scrollIntoViewIfNeeded();
      await page.keyboard.press('Tab');
      const focusedStyle = await page.evaluate(() => {
        const active = document.activeElement as HTMLElement | null;
        if (!active || active === document.body) return null;
        const cs = getComputedStyle(active);
        return {
          outlineStyle: cs.outlineStyle,
          outlineWidth: Number.parseFloat(cs.outlineWidth) || 0,
        };
      });
      expect(focusedStyle?.outlineStyle).not.toBe('none');
      expect(focusedStyle?.outlineWidth).toBeGreaterThanOrEqual(2);
    }
  });
});
