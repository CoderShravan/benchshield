import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const CALLER_URL = process.env.BASE_URL || 'http://127.0.0.1:8080';
const PEER_URL = process.env.PEER_URL || 'http://localhost:8081/';
const SITES = [
  { name: 'caller', url: CALLER_URL },
  { name: 'peer', url: PEER_URL },
];

for (const width of [360, 768, 1440]) {
  for (const site of SITES) {
    test.describe(`${site.name} ${width}px`, () => {
      test.use({ viewport: { width, height: 900 } });

      test('no console errors or horizontal scroll', async ({ page }) => {
        const errors = [];
        page.on('console', m => m.type() === 'error' && errors.push(m.text()));
        page.on('pageerror', e => errors.push(e.message));
        await page.goto(site.url);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });

      test('no automatically detectable WCAG A/AA violations', async ({ page }) => {
        await page.goto(site.url);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations).toEqual([]);
      });

      if (site.name === 'caller') {
        test('looks like the approved screenshot', async ({ page }) => {
          // Screenshots differ between operating systems, so this runs locally only.
          test.skip(!!process.env.CI, 'local visual check');
          await page.goto(site.url);
          await page.evaluate(() => document.fonts.ready);
          await expect(page.locator('#assistant-status')).not.toContainText(/Connecting/i);
          await expect(page.locator('#agent-app')).toHaveClass(/ns-composed-app/);
          await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          await expect(page).toHaveScreenshot(`home-${width}.png`, {
            fullPage: true,
            maxDiffPixelRatio: 0.01,
          });
        });
      }
    });
  }
}
