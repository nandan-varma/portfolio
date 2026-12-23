import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// WCAG 2.2 A/AA checks on one page of each type. Fails on any violation so
// regressions block the pull request.
const PAGES = ['/', '/projects', '/projects/pushstack', '/open-source', '/blog', '/blog/browser', '/contact', '/privacy', '/nope-404'];

test.beforeEach(async ({ page }) => {
  await page.route(/posthog\.com\//, route => route.abort());
  await page.route(/cloudflareinsights\.com\//, route => route.abort());
  await page.route('**/t/**', route => route.fulfill({ body: '', contentType: 'application/javascript' }));
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });
    for (const path of PAGES) {
      test(`has no WCAG A/AA violations: ${path}`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const summary = violations.map(v => `${v.id} (${v.impact}): ${v.nodes.length} node(s) - ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`);
        expect(summary).toEqual([]);
      });
    }
  });
}
