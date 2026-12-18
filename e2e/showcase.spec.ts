import { expect, test } from '@playwright/test';
import { openShowcase, settleMotion } from './helpers.ts';

const EXPECTED_SECTIONS = [
  'button',
  'iconbutton',
  'input',
  'select',
  'choices',
  'slider',
  'badge',
  'avatar',
  'progress',
  'text',
  'surface',
  'mol-field',
  'mol-tabs',
  'mol-segmented',
  'mol-toast',
  'mol-alert',
  'mol-menu',
  'mol-dialog',
  'mol-card',
  'mol-accordion',
  'mol-breadcrumbs',
  'mol-stepper',
  'mol-date',
  'mol-upload',
  'mol-otp',
  'mol-combo',
  'mol-tags',
  'mol-rating',
  'mol-bulk',
  'mol-pagination',
  'mol-search',
  'mol-gooey',
  'mol-scroll-meter',
  'org-demo',
  'org-notch',
  'org-account',
  'org-tabs-folder',
  'org-topbar',
  'org-sidebar',
  'org-calendar',
  'org-toolbar',
  'org-sheet',
  'org-states',
  'org-table',
  'org-commands',
  'org-bottom-nav',
  'org-empty',
  'transitions',
  'org-chart',
  'org-datagrid',
  'org-form',
  'org-treeview',
  'org-carousel',
  'org-notifications',
  'org-settings',
  'org-appshell',
  'org-consent',
  'org-onboarding',
] as const;

test.describe('Showcase smoke suite', () => {
  test('renders every showcase section without runtime errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await openShowcase(page);
    await settleMotion(page);

    for (const id of EXPECTED_SECTIONS) {
      const section = page.locator(`#${id}`);
      await expect(section, `section #${id} should be visible`).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

  test('supports dark theme and RTL via query parameters', async ({ page }) => {
    await openShowcase(page, { theme: 'dark', dir: 'rtl' });
    await settleMotion(page);

    const attrs = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      dir: document.documentElement.dir,
    }));
    expect(attrs).toEqual({ theme: 'dark', dir: 'rtl' });
  });
});
