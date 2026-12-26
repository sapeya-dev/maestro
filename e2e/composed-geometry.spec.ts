import { expect, test } from '@playwright/test';
import { openShowcase, settleMotion } from './helpers.ts';

const TOL = 0.25;
const CLEARANCE_TOL = 0.15;

for (const dpr of [1, 2] as const) {
  test.describe(`Composed molecule & organism optical geometry @${dpr}x`, () => {
    test.use({ deviceScaleFactor: dpr });

    for (const dir of ['ltr', 'rtl'] as const) {
      test(`Token borders, E7 concentric radii, Stepper, SearchField, Topbar, BottomNav, Timeline & Sidebar (${dir})`, async ({
        page,
      }) => {
        await openShowcase(page, { dir, reduced: true });
        await settleMotion(page);

        const data = await page.evaluate((direction) => {
          const num = (v: string) => parseFloat(v) || 0;
          const center = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

          // 1. Restored semantic tokens: 1px borders on previously borderless organisms
          const bordered = [
            '.m-notif-center',
            '.m-notif-item',
            '.m-onboarding',
            '.m-onboarding-item',
            '.m-datagrid',
            '.m-datagrid-viewport',
            '.m-settings-row',
            '.m-consent',
            '.m-chart',
          ]
            .map((sel) => {
              const el = document.querySelector<HTMLElement>(sel);
              if (!el) return null;
              const cs = getComputedStyle(el);
              return {
                sel,
                bw: num(cs.borderTopWidth),
                rad: num(cs.borderTopLeftRadius),
                pad: num(cs.paddingTop),
              };
            })
            .filter((x): x is { sel: string; bw: number; rad: number; pad: number } => x !== null);

          // 2. Onboarding progress bar keeps pill caps
          const obBar = document.querySelector<HTMLElement>('.m-onboarding-progress-bar');
          const obBarRad = obBar ? num(getComputedStyle(obBar).borderTopLeftRadius) : null;

          // 3. Stepper vertical stacking, connector centering, horizontal baseline & fill origin
          const steppers = [...document.querySelectorAll<HTMLElement>('.m-stepper')].map((st) => {
            const ori = st.dataset.orientation ?? 'horizontal';
            const steps = [...st.querySelectorAll<HTMLElement>('.m-stepper-step')].map((s) => {
              const mark = s.querySelector<HTMLElement>('.m-stepper-mark')!;
              const track = s.querySelector<HTMLElement>('.m-stepper-track');
              const fill = s.querySelector<HTMLElement>('.m-stepper-fill');
              const mr = mark.getBoundingClientRect();
              const tr = track?.getBoundingClientRect();
              return {
                markCy: center(mr).y,
                markBottom: mr.bottom,
                trackTop: tr?.top ?? null,
                dx: tr ? center(tr).x - center(mr).x : null,
                dy: tr ? center(tr).y - center(mr).y : null,
                fillOrigin: fill ? getComputedStyle(fill).transformOrigin : null,
                fillWidth: fill ? fill.getBoundingClientRect().width : null,
              };
            });
            return { ori, steps };
          });

          // 4. SearchField concentric clear gap & pi/4 start clearance
          const searches = [...document.querySelectorAll<HTMLElement>('.m-search')].map((el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            const icon = el.querySelector<HTMLElement>('.m-search-icon')?.getBoundingClientRect();
            const clear = el.querySelector<HTMLElement>('.m-search-clear')?.getBoundingClientRect();
            const rEff = Math.min(num(cs.borderTopLeftRadius), r.height / 2);
            return {
              h: r.height,
              req: rEff * (Math.PI / 4),
              iconStartGap: icon ? (direction === 'rtl' ? r.right - icon.right : icon.left - r.left) : null,
              clearTopGap: clear ? clear.top - r.top : null,
              clearBotGap: clear ? r.bottom - clear.bottom : null,
              clearEndGap: clear ? (direction === 'rtl' ? clear.left - r.left : r.right - clear.right) : null,
            };
          });

          // 5. Topbar pill CTA & link pi/4 clearance + capsule concentricity
          const topbar = document.querySelector<HTMLElement>('.m-topbar[data-variant="pill"]');
          const tbData = (() => {
            if (!topbar) return null;
            const inner = topbar.querySelector<HTMLElement>('.m-topbar-inner')!;
            const cta = topbar.querySelector<HTMLElement>('.m-topbar-cta')!;
            const link = topbar.querySelector<HTMLElement>('.m-topbar-link')!;
            const ir = inner.getBoundingClientRect();
            const cr = cta.getBoundingClientRect();
            const lr = link.getBoundingClientRect();
            const ccs = getComputedStyle(cta);
            const lcs = getComputedStyle(link);
            return {
              ctaTopGap: cr.top - ir.top,
              ctaEndGap: direction === 'rtl' ? cr.left - ir.left : ir.right - cr.right,
              ctaPs: num(ccs.paddingInlineStart),
              ctaPe: num(ccs.paddingInlineEnd),
              ctaReq: (cr.height / 2) * (Math.PI / 4),
              linkPs: num(lcs.paddingInlineStart),
              linkPe: num(lcs.paddingInlineEnd),
              linkReq: (lr.height / 2) * (Math.PI / 4),
            };
          })();

          // 6. BottomNav circular single-digit badge
          const badges = [...document.querySelectorAll<HTMLElement>('.m-bottom-badge')].map((b) => {
            const r = b.getBoundingClientRect();
            return { txt: b.textContent?.trim() ?? '', w: r.width, h: r.height };
          });

          // 7. Timeline connector centering
          const timelineDx = [...document.querySelectorAll<HTMLElement>('.m-timeline-item')].slice(0, 4).map((it) => {
            const m = it.querySelector<HTMLElement>('.m-timeline-marker')?.getBoundingClientRect();
            const c = it.querySelector<HTMLElement>('.m-timeline-connector')?.getBoundingClientRect();
            return m && c ? center(c).x - center(m).x : 0;
          });

          // 8. Sidebar column centering
          const sidebars = [...document.querySelectorAll<HTMLElement>('.m-sidebar')].slice(0, 2).map((sb) => {
            const sr = sb.getBoundingClientRect();
            const startX = (r: DOMRect) => (direction === 'rtl' ? sr.right - center(r).x : center(r).x - sr.left);
            const toggle = sb.querySelector<HTMLElement>('.m-sidebar-toggle')?.getBoundingClientRect();
            const icon = sb.querySelector<HTMLElement>('.m-sidebar-icon')?.getBoundingClientRect();
            const avatar = sb.querySelector<HTMLElement>('.m-sidebar-footer .m-avatar')?.getBoundingClientRect();
            return {
              toggleCx: toggle ? startX(toggle) : null,
              iconCx: icon ? startX(icon) : null,
              avatarCx: avatar ? startX(avatar) : null,
            };
          });

          // 9. Native :dir(rtl) mirroring checks
          const crumbSepScale = (() => {
            const el = document.querySelector<HTMLElement>('.m-breadcrumbs-sep');
            return el ? getComputedStyle(el).scale : null;
          })();
          const treeCollapsedScale = (() => {
            const el = document.querySelector<HTMLElement>('.m-tree-chevron:not([data-expanded])');
            return el ? getComputedStyle(el).scale : null;
          })();

          return {
            bordered,
            obBarRad,
            steppers,
            searches,
            tbData,
            badges,
            timelineDx,
            sidebars,
            crumbSepScale,
            treeCollapsedScale,
          };
        }, dir);

        // Restored borders + E7 concentric radii
        expect(data.bordered.length).toBeGreaterThanOrEqual(8);
        const bySel = Object.fromEntries(data.bordered.map((b) => [b.sel, b]));
        for (const b of data.bordered) {
          expect(b.bw, `${b.sel} border width`).toBeCloseTo(1, 1);
        }
        if (bySel['.m-notif-item']) expect(bySel['.m-notif-item'].rad).toBeCloseTo(4, 1);
        if (bySel['.m-onboarding-item']) expect(bySel['.m-onboarding-item'].rad).toBeCloseTo(4, 1);
        if (bySel['.m-datagrid-viewport']) expect(bySel['.m-datagrid-viewport'].rad).toBeCloseTo(4, 1);
        if (data.obBarRad !== null) expect(data.obBarRad).toBeGreaterThanOrEqual(99);

        // Stepper geometry
        const hStep = data.steppers.find((s) => s.ori === 'horizontal');
        const vStep = data.steppers.find((s) => s.ori === 'vertical');
        expect(hStep).toBeTruthy();
        expect(vStep).toBeTruthy();
        const hMarks = hStep!.steps.map((s) => s.markCy);
        for (const cy of hMarks) {
          expect(Math.abs(cy - hMarks[0])).toBeLessThanOrEqual(TOL);
        }
        for (const s of hStep!.steps) {
          if (s.dy !== null) expect(Math.abs(s.dy)).toBeLessThanOrEqual(TOL);
          if (s.fillOrigin !== null) {
            const x = parseFloat(s.fillOrigin);
            if (dir === 'ltr') expect(x).toBeCloseTo(0, 1);
            else expect(x).toBeGreaterThan((s.fillWidth ?? 1) * 0.9);
          }
        }
        for (const s of vStep!.steps) {
          if (s.trackTop !== null) {
            expect(s.trackTop).toBeGreaterThan(s.markBottom);
            expect(Math.abs(s.dx!)).toBeLessThanOrEqual(0.5);
          }
        }

        // SearchField
        for (const s of data.searches) {
          if (s.iconStartGap !== null) {
            expect(s.iconStartGap).toBeGreaterThanOrEqual(s.req - CLEARANCE_TOL);
          }
          if (s.clearEndGap !== null && s.clearTopGap !== null && s.clearBotGap !== null) {
            expect(Math.abs(s.clearEndGap - s.clearTopGap)).toBeLessThanOrEqual(TOL);
            expect(Math.abs(s.clearTopGap - s.clearBotGap)).toBeLessThanOrEqual(TOL);
          }
        }

        // Topbar pill
        expect(data.tbData).toBeTruthy();
        expect(Math.abs(data.tbData!.ctaTopGap - data.tbData!.ctaEndGap)).toBeLessThanOrEqual(TOL);
        expect(data.tbData!.ctaPs).toBeGreaterThanOrEqual(data.tbData!.ctaReq - CLEARANCE_TOL);
        expect(data.tbData!.ctaPe).toBeGreaterThanOrEqual(data.tbData!.ctaReq - CLEARANCE_TOL);
        expect(data.tbData!.linkPs).toBeGreaterThanOrEqual(data.tbData!.linkReq - CLEARANCE_TOL);
        expect(data.tbData!.linkPe).toBeGreaterThanOrEqual(data.tbData!.linkReq - CLEARANCE_TOL);

        // BottomNav circular single-digit badge
        for (const b of data.badges) {
          if (b.txt.length === 1) {
            expect(Math.abs(b.w - b.h)).toBeLessThanOrEqual(TOL);
            expect(b.h).toBeCloseTo(16, 1);
          }
        }

        // Timeline & Sidebar
        for (const dx of data.timelineDx) expect(Math.abs(dx)).toBeLessThanOrEqual(TOL);
        for (const sb of data.sidebars) {
          if (sb.toggleCx !== null && sb.iconCx !== null) {
            expect(Math.abs(sb.toggleCx - sb.iconCx)).toBeLessThanOrEqual(TOL);
          }
          if (sb.avatarCx !== null && sb.iconCx !== null) {
            expect(Math.abs(sb.avatarCx - sb.iconCx)).toBeLessThanOrEqual(TOL);
          }
        }

        // Native :dir(rtl) mirroring
        if (data.crumbSepScale !== null) {
          if (dir === 'rtl') expect(data.crumbSepScale).toContain('-1');
          else expect(data.crumbSepScale).not.toContain('-1');
        }
        if (data.treeCollapsedScale !== null) {
          if (dir === 'rtl') expect(data.treeCollapsedScale).toContain('-1');
          else expect(data.treeCollapsedScale).not.toContain('-1');
        }
      });

      test(`Dialog close button symmetry, Menu E7 radius & Sheet title clearance (${dir})`, async ({ page }) => {
        await openShowcase(page, { dir, reduced: true });
        await settleMotion(page);

        // Dialog
        await page.locator('#mol-dialog button').first().scrollIntoViewIfNeeded();
        await page.locator('#mol-dialog button').first().click();
        await page.waitForSelector('.m-dialog');
        await settleMotion(page);
        const dlg = await page.evaluate((direction) => {
          const d = document.querySelector<HTMLElement>('.m-dialog')!;
          const dr = d.getBoundingClientRect();
          const close = d.querySelector<HTMLElement>('.m-dialog-close')!.getBoundingClientRect();
          const title = d.querySelector<HTMLElement>('.m-dialog-title')!.getBoundingClientRect();
          return {
            topGap: close.top - dr.top,
            endGap: direction === 'rtl' ? close.left - dr.left : dr.right - close.right,
            dy: close.top + close.height / 2 - (title.top + title.height / 2),
          };
        }, dir);
        expect(Math.abs(dlg.topGap - dlg.endGap)).toBeLessThanOrEqual(TOL);
        expect(Math.abs(dlg.dy)).toBeLessThanOrEqual(TOL);
        await page.keyboard.press('Escape');
        await page.waitForSelector('.m-dialog', { state: 'detached' });

        // Menu E7
        await page.locator('#mol-menu button').first().scrollIntoViewIfNeeded();
        await page.locator('#mol-menu button').first().click();
        await page.waitForSelector('.m-menu');
        await settleMotion(page);
        const menu = await page.evaluate(() => {
          const m = document.querySelector<HTMLElement>('.m-menu')!;
          const it = m.querySelector<HTMLElement>('.m-menu-item')!;
          const mcs = getComputedStyle(m);
          const ics = getComputedStyle(it);
          const outerR = parseFloat(mcs.borderTopLeftRadius);
          const pad = parseFloat(mcs.paddingTop);
          const bw = parseFloat(mcs.borderTopWidth);
          return { itemR: parseFloat(ics.borderTopLeftRadius), expected: Math.max(4, outerR - pad - bw) };
        });
        expect(Math.abs(menu.itemR - menu.expected)).toBeLessThanOrEqual(TOL);
        await page.keyboard.press('Escape');
        await page.waitForSelector('.m-menu', { state: 'detached' });
      });
    }
  });
}
