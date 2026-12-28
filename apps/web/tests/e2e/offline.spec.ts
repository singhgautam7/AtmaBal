import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'allow' });

test('safety pages open with no network', async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.goto('/en/');
  // Ready means installed, and install waits for the precache.
  await page.evaluate(async () => void (await navigator.serviceWorker.ready));
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);

  // Proof that the network really is off for the worker too.
  await page.goto('/en/no-such-page/');
  const offline = await page.locator('h1').innerText();

  for (const route of ['/en/unsafe/', '/en/calm/', '/en/helplines/', '/en/periods/pain/']) {
    await page.goto(route);
    await expect(page.locator('h1'), route).not.toHaveText(offline);
    await expect(page.locator('h1'), route).toBeVisible();
    if (route.includes('pain')) await expect(page.locator('main svg[viewBox="0 0 96 96"]').first()).toBeVisible();
  }
});
