import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = process.env.BASE_URL || 'http://localhost:8080';

for (const width of [360, 768, 1440]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test('no console errors or horizontal scroll', async ({ page }) => {
      const errors = [];
      page.on('console', m => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(URL);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });

    test('no automatically detectable WCAG A/AA violations', async ({ page }) => {
      await page.goto(URL);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    });

    test('looks like the approved screenshot', async ({ page }) => {
      // Screenshots differ between operating systems, so this runs locally only.
      test.skip(!!process.env.CI, 'local visual check');
      await page.goto(URL);
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot(`home-${width}.png`, {
        fullPage: true,
        maxDiffPixelRatio: 0.01,
      });
    });
  });
}
