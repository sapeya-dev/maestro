import { expect, test } from '@playwright/test';
import { openShowcase, settleMotion } from './helpers.ts';

test.describe('New organisms and sticky header E2E', () => {
  test('sticky header does not overlap #transitions heading on anchor navigation', async ({ page }) => {
    await page.goto('/?motionTest=1#transitions', { waitUntil: 'networkidle' });
    await settleMotion(page);

    const rects = await page.evaluate(() => {
      const bar = document.querySelector('.sc-bar')?.getBoundingClientRect();
      const heading = document.querySelector('#transitions-h')?.getBoundingClientRect();
      return {
        barBottom: bar?.bottom ?? 0,
        headingTop: heading?.top ?? 0,
      };
    });

    expect(rects.barBottom).toBeGreaterThan(0);
    expect(rects.headingTop).toBeGreaterThanOrEqual(rects.barBottom - 1);
  });

  test('DataGrid renders, sorts, filters and scrolls virtualized rows', async ({ page }) => {
    await openShowcase(page);
    await settleMotion(page);

    const section = page.locator('#org-datagrid');
    await section.scrollIntoViewIfNeeded();

    const grid = section.getByRole('grid', { name: 'Flota de cámaras edge' });
    await expect(grid).toBeVisible();
    await expect(section.getByText('cam-edge-001')).toBeVisible();

    const fpsSortBtn = section.getByRole('button', { name: 'FPS', exact: true });
    await fpsSortBtn.click();
    await expect(section.getByRole('columnheader', { name: /FPS/i })).toHaveAttribute('aria-sort', 'ascending');

    const viewport = section.locator('.m-datagrid-viewport');
    await viewport.evaluate((el) => {
      el.scrollTop = 900;
    });
    await expect.poll(async () => viewport.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

    const filterInput = section.locator('input[aria-label*="Equipo"], input[placeholder*="Equipo"]').first();
    if ((await filterInput.count()) > 0) {
      await filterInput.fill('cam-edge-042');
      await expect(section.getByText('cam-edge-042')).toBeVisible();
    }
  });

  test('Chart renders SVG data and switches chart kinds', async ({ page }) => {
    await openShowcase(page);
    await settleMotion(page);

    const section = page.locator('#org-chart');
    await section.scrollIntoViewIfNeeded();

    const svg = section.locator('svg').first();
    await expect(svg).toBeVisible();
    expect(await section.locator('svg rect, svg path, svg circle').count()).toBeGreaterThan(0);

    await section.getByRole('radio', { name: 'Línea' }).click();
    await expect(section.locator('svg path').first()).toBeVisible();

    await section.getByRole('radio', { name: 'Donut' }).click();
    await expect(section.locator('svg path, svg circle').first()).toBeVisible();
  });

  test('Form validates, focuses error summary and moves focus to invalid field', async ({ page }) => {
    await openShowcase(page);
    await settleMotion(page);

    const section = page.locator('#org-form');
    await section.scrollIntoViewIfNeeded();

    await section.getByRole('button', { name: 'Crear proyecto' }).click();
    const summaryHeading = section.getByText('Revisa los siguientes campos');
    await expect(summaryHeading).toBeVisible();

    const errorBtn = section.getByRole('button', { name: /El nombre del proyecto es obligatorio/i });
    await errorBtn.click();
    await expect(page.locator('#sc-form-name')).toBeFocused();

    await page.locator('#sc-form-name').fill('Maestro');
    await page.locator('#sc-form-email').fill('team@morsetechnologies.es');
    await section.getByRole('button', { name: 'Crear proyecto' }).click();
    await expect(section.getByText('Proyecto validado correctamente.')).toBeVisible();
  });

  test('TreeView supports keyboard navigation and selection', async ({ page }) => {
    await openShowcase(page);
    await settleMotion(page);

    const section = page.locator('#org-treeview');
    await section.scrollIntoViewIfNeeded();

    const tree = section.getByRole('tree', { name: 'Archivos del repositorio' });
    await expect(tree).toBeVisible();

    const firstItem = tree.getByRole('treeitem').first();
    await firstItem.focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(section.getByText(/Seleccionado:/)).toBeVisible();
  });

  test('Carousel advances slides and NotificationCenter marks all read', async ({ page }) => {
    await openShowcase(page);
    await settleMotion(page);

    const carousel = page.locator('#org-carousel');
    await carousel.scrollIntoViewIfNeeded();
    const nextBtn = carousel.getByRole('button', { name: /Next|Siguiente/i });
    await nextBtn.click();
    await expect(carousel.getByText('Coreografía GSAP')).toBeVisible();

    const notifications = page.locator('#org-notifications');
    await notifications.scrollIntoViewIfNeeded();
    const markAll = notifications.getByRole('button', { name: /Mark all|Marcar todo/i });
    await markAll.click();
    await expect(markAll).toHaveCount(0);
  });

  test('RangeSlider responds to keyboard adjustments on both thumbs', async ({ page }) => {
    await openShowcase(page);
    await settleMotion(page);

    const sliderSection = page.locator('#slider');
    await sliderSection.scrollIntoViewIfNeeded();

    const rangeSliders = sliderSection.getByRole('slider', { name: /Rango de precio/i });
    await expect(rangeSliders).toHaveCount(2);

    const lowThumb = rangeSliders.nth(0);
    const before = Number(await lowThumb.inputValue());
    await lowThumb.focus();
    await page.keyboard.press('ArrowRight');
    const after = Number(await lowThumb.inputValue());
    expect(after).toBeGreaterThan(before);
  });
});
