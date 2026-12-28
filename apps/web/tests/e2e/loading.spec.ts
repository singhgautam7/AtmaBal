import { expect, test, type Page } from '@playwright/test';
import { text } from './helpers';

const t = text('common');
const cover = (page: Page) => page.locator('[data-nav-cover]');

/** The next page never arrives. */
async function openSlowPage(page: Page, offline = false) {
  await page.goto('/en/');
  await page.route('**/en/periods/**', () => {});
  if (offline) await page.context().setOffline(true);
  await page.locator('main a[href="/en/periods/"]').click();
}

test('nothing covers a page when it first opens', async ({ page }) => {
  await page.goto('/en/');
  await expect(cover(page)).toHaveCount(0);
});

test('a slow page says so, with a way to try again and to call', async ({ page }) => {
  await openSlowPage(page);
  await expect(cover(page).locator('[data-outline="list"]')).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: t.slow.still })).toHaveCount(1, { timeout: 8000 });
  await expect(cover(page).getByRole('button', { name: text('crime').retry })).toBeVisible();
  await expect(cover(page).locator('a[href="tel:112"]:visible')).toBeVisible();
});

test('offline and not saved: says so and lists saved pages', async ({ page }) => {
  await openSlowPage(page, true);
  await expect(cover(page)).toContainText(t.offline.title);
  await expect(cover(page).locator('a[href="/en/unsafe/"]')).toBeVisible();
  await expect(cover(page).locator('a[href="tel:112"]:visible')).toBeVisible();
});
