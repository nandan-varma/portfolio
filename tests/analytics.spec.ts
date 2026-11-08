import { expect, test, type Page } from '@playwright/test';

type Captured = { event: string; properties: Record<string, any> };
async function events(page: Page, name: string) {
  return page.evaluate(name => (window as any).__analyticsEvents.filter((e: Captured) => e.event === name), name) as Promise<Captured[]>;
}
const preventNavigation = (element: Element) => {
  element.addEventListener('click', event => event.preventDefault(), { once: true });
  (element as HTMLElement).click();
};

test.beforeEach(async ({ page }) => {
  // Browser tests must never send synthetic traffic to production analytics.
  await page.route(/posthog\.com\//, route => route.abort());
  await page.route('**/t/**', route => route.fulfill(route.request().resourceType() === 'script'
    ? { body: '', contentType: 'application/javascript' }
    : { json: { autocapture_opt_out: false } }));
  await page.addInitScript(() => {
    (window as any).__analyticsEvents = [];
    window.addEventListener('portfolio:analytics', event => (window as any).__analyticsEvents.push((event as CustomEvent).detail));
  });
});

test('records one pageview per view-transition navigation, including history', async ({ page }) => {
  await page.goto('/projects/mars');
  await expect.poll(async () => (await events(page, '$pageview')).length).toBe(1);
  for (const path of ['/projects', '/projects/pushstack', '/projects']) {
    await page.locator(`a[href="${path}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
  await expect.poll(async () => (await events(page, '$pageview')).length).toBe(4);
  const views = await events(page, '$pageview');
  expect(views.map(e => e.properties.content_id)).toEqual(['mars', undefined, 'pushstack', undefined]);
  expect(views.map(e => new URL(e.properties.$current_url).pathname)).toEqual(['/projects/mars', '/projects', '/projects/pushstack', '/projects']);
  expect((await events(page, '$pageview')).at(-2)!.properties.title).toContain('PushStack');
  await page.goBack();
  await expect.poll(async () => (await events(page, '$pageview')).length).toBe(5);
});

test('autocaptures clicks with card and contact attributes', async ({ page }) => {
  await page.goto('/projects');
  await expect.poll(async () => (await events(page, '$pageview')).length).toBe(1);
  await page.locator('[data-ph-capture-attribute-content_type="project"]').first().evaluate(preventNavigation);
  await expect.poll(async () => (await events(page, '$autocapture')).length).toBe(1);
  const click = (await events(page, '$autocapture'))[0].properties;
  expect(click.content_type).toBe('project');
  expect(click.content_id).toBeTruthy();

  await page.goto('/contact');
  await expect.poll(async () => (await events(page, '$pageview')).length).toBe(1);
  await page.locator('[data-ph-capture-attribute-contact_type="email"]').evaluate(preventNavigation);
  await expect.poll(async () => (await events(page, '$autocapture')).length).toBe(1);
  expect((await events(page, '$autocapture'))[0].properties.contact_type).toBe('email');
});

test('counts pages restored from the back/forward cache', async ({ page }) => {
  await page.goto('/');
  await expect.poll(async () => (await events(page, '$pageview')).length).toBe(1);
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
  await expect.poll(async () => (await events(page, '$pageview')).length).toBe(2);
});

test('never captures private recommendation values', async ({ page }) => {
  await page.goto('/recommend');
  await expect.poll(async () => (await events(page, '$pageview')).length).toBe(1);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } }));
  await page.locator('[data-copy]').first().click();
  await expect.poll(async () => (await events(page, 'recommend_field_copied')).length).toBe(1);
  await page.locator('[data-reveal]').first().click();
  expect(await events(page, 'recommend_field_revealed')).toHaveLength(1);
  const privateValue = await page.locator('[data-reveal]').first().getAttribute('data-value');
  expect(privateValue).toBeTruthy();
  expect(await page.evaluate(() => JSON.stringify((window as any).__analyticsEvents))).not.toContain(privateValue!);
});

test('honors Do Not Track', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { value: '1' }));
  await page.goto('/');
  await page.locator('a[href="/projects"]').click();
  await expect(page).toHaveURL(/\/projects$/);
  expect(await page.evaluate(() => (window as any).__analyticsEvents)).toHaveLength(0);
});
