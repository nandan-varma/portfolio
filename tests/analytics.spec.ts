import { expect, test, type Page } from '@playwright/test';

// The SDK is replaced with an empty script, so window.posthog stays the snippet's
// stub and every call is kept as [method, ...args] instead of being sent.
type Call = [string, string, Record<string, any>?];
async function captured(page: Page, event?: string) {
  const calls = await page.evaluate(() => Array.from((window as any).posthog ?? []) as Call[]);
  return calls.filter(([method, name]) => method === 'capture' && (!event || name === event)).map(([, name, properties]) => ({ event: name, properties: properties ?? {} }));
}
const preventNavigation = (element: Element) => {
  element.addEventListener('click', event => event.preventDefault(), { once: true });
  (element as HTMLElement).click();
};

test.beforeEach(async ({ page }) => {
  // Analytics is off under Global Privacy Control (Brave enables it by default); test as a browser without it.
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => false, configurable: true }));
  // Browser tests must never send synthetic traffic to production analytics.
  await page.route(/posthog\.com\//, route => route.abort());
  await page.route(/cloudflareinsights\.com\//, route => route.abort());
  await page.route('**/t/**', route => route.fulfill({ body: '', contentType: 'application/javascript' }));
});

test('records exactly one pageview and opened event per page, with the in-site referrer', async ({ page }) => {
  await page.goto('/projects');
  await expect.poll(async () => (await captured(page, '$pageview')).length).toBe(1);
  expect((await captured(page, '$pageview'))[0].properties).toMatchObject({ $pathname: '/projects', title: expect.stringContaining('Work') });

  await page.locator('a[href="/projects/pushstack"]').first().click();
  await expect(page).toHaveURL(/\/projects\/pushstack$/);
  await expect.poll(async () => (await captured(page, '$pageview')).length).toBe(1);
  const opened = await captured(page, 'project_opened');
  expect(opened).toHaveLength(1);
  expect(opened[0].properties).toMatchObject({ project_id: 'pushstack', project_title: 'PushStack', referrer: expect.stringMatching(/\/projects$/) });

  // A back/forward cache restore counts as a new view of the same document.
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  expect(await captured(page, '$pageview')).toHaveLength(2);
});

test('captures card, CTA, navigation, project link, contact and outbound clicks', async ({ page }) => {
  await page.goto('/');
  await page.locator('main [data-analytics-event="cta_clicked"][href="/resume"]').first().evaluate(preventNavigation);
  expect((await captured(page, 'cta_clicked'))[0].properties).toMatchObject({ cta: 'resume', cta_location: 'hero' });
  const card = page.locator('[data-analytics-event="project_card_clicked"]').first();
  await card.dispatchEvent('auxclick', { button: 1 });
  expect((await captured(page, 'project_card_clicked'))[0].properties).toMatchObject({ project_id: 'pushstack', card_placement: 'home' });
  await page.locator('header [data-analytics-event="navigation_link_clicked"][href="/blog"]').evaluate(preventNavigation);
  expect((await captured(page, 'navigation_link_clicked')).at(-1)!.properties).toMatchObject({ nav_destination: '/blog', nav_location: 'header' });
  await page.locator('footer a[href="https://github.com/nandan-varma"]').evaluate(preventNavigation);
  expect((await captured(page, 'contact_link_clicked')).at(-1)!.properties).toMatchObject({ contact_type: 'github', contact_location: 'footer' });
  // Declared events are not double-counted as outbound links.
  expect(await captured(page, 'outbound_link_clicked')).toHaveLength(0);

  await page.goto('/projects/pushstack');
  await page.locator('[data-analytics-event="external_project_link_clicked"]').first().evaluate(preventNavigation);
  expect((await captured(page, 'external_project_link_clicked'))[0].properties.project_title).toBe('PushStack');
  await page.locator('.prose a[href^="https://"]').first().evaluate(preventNavigation);
  expect((await captured(page, 'outbound_link_clicked'))[0].properties.link_domain).toBeTruthy();
});

test('counts email copies and finished articles', async ({ page }) => {
  await page.goto('/contact');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }));
  await page.locator('main [data-copy-email]').click();
  await expect.poll(async () => (await captured(page, 'email_copied')).length).toBe(1);
  expect((await captured(page, 'email_copied'))[0].properties).toMatchObject({ copy_location: 'contact' });
  await expect(page.locator('main [data-copy-email]')).toHaveAttribute('data-copied', '');

  await page.goto('/blog/how');
  expect(await captured(page, 'article_finished')).toHaveLength(0);
  await page.locator('[data-analytics-read-end]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  expect(await captured(page, 'article_finished')).toHaveLength(0); // needs a few seconds at the end
  await expect.poll(async () => (await captured(page, 'article_finished')).length, { timeout: 6000 }).toBe(1);
  expect((await captured(page, 'article_finished'))[0].properties).toMatchObject({ post_id: 'how' });
});

test('a short article that fits on screen is not counted as finished at a glance', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 2400 });
  await page.goto('/projects/calendar'); // the shortest published page
  await expect(page.locator('[data-analytics-read-end]')).toBeInViewport();
  await page.waitForTimeout(4000);
  expect(await captured(page, 'article_finished')).toHaveLength(0);
});

test('records 404s and keeps private recommendation values out of analytics', async ({ page }) => {
  await page.goto('/this-page-does-not-exist');
  await expect.poll(async () => (await captured(page, 'page_not_found')).length).toBe(1);
  await page.locator('main [data-analytics-event="navigation_link_clicked"][href="/projects"]').evaluate(preventNavigation);
  expect((await captured(page, 'navigation_link_clicked')).at(-1)!.properties).toMatchObject({ nav_destination: '/projects', nav_location: 'not_found' });

  await page.goto('/recommend');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }));
  await page.locator('[data-reveal]').first().click();
  expect(await captured(page, 'recommend_field_revealed')).toHaveLength(1);
  const privateValue = await page.locator('[data-reveal]').first().getAttribute('data-value');
  expect(privateValue).toBeTruthy();
  expect(JSON.stringify(await captured(page))).not.toContain(privateValue!);
  await expect(page.locator('.ph-no-capture')).toHaveCount(1);
});
test('resume links never prefetch, so a hover is not counted as a resume open', async ({ page }) => {
  for (const path of ['/', '/contact', '/projects']) {
    await page.goto(path);
    const links = page.locator('a[href="/resume"]');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) await expect(link).toHaveAttribute('data-astro-prefetch', 'false');
  }
});
