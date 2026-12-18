import { expect, test } from '@playwright/test';
import { openShowcase, settleMotion } from './helpers.ts';

const TOLERANCE_PX = 0.25;

for (const dpr of [1, 2] as const) {
  test.describe(`Button & IconButton optical centering @${dpr}x (#65)`, () => {
    test.use({ deviceScaleFactor: dpr });

    test('keeps icon and label optical centres within 0.25px across sizes, variants and icon-only buttons', async ({
      page,
    }) => {
      await openShowcase(page);
      await settleMotion(page);

      const measurements = await page.evaluate(() => {
        const selectors = ['#button button.m-btn', '#iconbutton button.m-btn'];
        const buttons = selectors.flatMap((sel) => [...document.querySelectorAll<HTMLButtonElement>(sel)]);
        return buttons
          .map((btn) => {
            const rect = btn.getBoundingClientRect();
            const btnCy = rect.top + rect.height / 2;
            const btnCx = rect.left + rect.width / 2;
            const icons = [...btn.querySelectorAll<SVGElement>('.m-btn-icon, svg.m-icon')];
            const label = btn.querySelector<HTMLElement>('.m-btn-label');
            const labelRect = label?.getBoundingClientRect();
            return icons.map((icon) => {
              const iconRect = icon.getBoundingClientRect();
              return {
                size: btn.dataset.size ?? 'md',
                variant: btn.dataset.variant ?? 'solid',
                iconOnly: btn.hasAttribute('data-icon-only'),
                iconDy: iconRect.top + iconRect.height / 2 - btnCy,
                iconDx: btn.hasAttribute('data-icon-only') ? iconRect.left + iconRect.width / 2 - btnCx : 0,
                labelDy: labelRect ? labelRect.top + labelRect.height / 2 - btnCy : 0,
                iconVsLabelDy: labelRect
                  ? iconRect.top + iconRect.height / 2 - (labelRect.top + labelRect.height / 2)
                  : 0,
              };
            });
          })
          .flat();
      });

      expect(measurements.length).toBeGreaterThan(10);
      for (const m of measurements) {
        expect(Math.abs(m.iconDy), `iconDy drift (${m.size} ${m.variant} iconOnly=${m.iconOnly})`).toBeLessThanOrEqual(
          TOLERANCE_PX,
        );
        expect(Math.abs(m.iconDx), `iconDx drift (${m.size} ${m.variant} iconOnly=${m.iconOnly})`).toBeLessThanOrEqual(
          TOLERANCE_PX,
        );
        expect(Math.abs(m.labelDy), `labelDy drift (${m.size} ${m.variant})`).toBeLessThanOrEqual(TOLERANCE_PX);
        expect(Math.abs(m.iconVsLabelDy), `iconVsLabelDy drift (${m.size} ${m.variant})`).toBeLessThanOrEqual(
          TOLERANCE_PX,
        );
      }
    });
  });
}
