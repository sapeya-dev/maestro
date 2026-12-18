import { expect, test } from '@playwright/test';
import { openShowcase } from './helpers.js';

test.describe('Keyboard-only interaction audit (#74)', () => {
  test('navigates Tabs, SegmentedControl, Slider and Dialog using keyboard alone with focus return', async ({
    page,
  }) => {
    await openShowcase(page);

    // 1. Tabs: ArrowRight / End / Home
    const tabs = page.locator('#mol-tabs [role="tablist"]').first().locator('[role="tab"]:not([disabled])');
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(tabs.last()).toBeFocused();
    await page.keyboard.press('Home');
    await expect(tabs.first()).toBeFocused();

    // 2. SegmentedControl: ArrowRight moves selection
    const segButtons = page.locator('#mol-segmented [role="radiogroup"]').first().locator('[role="radio"]');
    await segButtons.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(segButtons.nth(1)).toBeFocused();
    await expect(segButtons.nth(1)).toHaveAttribute('aria-checked', 'true');

    // 3. Slider: ArrowRight / End / Home change aria-valuenow
    const slider = page.locator('#slider [role="slider"]').first();
    await slider.scrollIntoViewIfNeeded();
    await slider.focus();
    const initialVal = Number(await slider.getAttribute('aria-valuenow'));
    await page.keyboard.press('ArrowRight');
    const nextVal = Number(await slider.getAttribute('aria-valuenow'));
    expect(nextVal).toBeGreaterThan(initialVal);

    // 4. Dialog: Enter opens, Escape closes and returns focus to trigger
    const dialogTrigger = page.locator('#mol-scroll-meter button', { hasText: 'Condiciones largas' });
    await dialogTrigger.scrollIntoViewIfNeeded();
    await dialogTrigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(dialogTrigger).toBeFocused();
  });
});
