import { expect, test, type Page } from '@playwright/test';
import { text } from './helpers';

const t = text('common');
const row = (page: Page) => page.getByRole('button', { name: t.install.row }).locator('visible=true');
const panel = (page: Page) => page.getByRole('dialog', { name: t.install.row });
/** As opened from the icon: Playwright cannot set the display-mode query. */
const asApp = (page: Page) =>
  page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));

test('not offered on a computer', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/en/');
  await expect(row(page)).toHaveCount(0);
});

test.describe('on a phone', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'phone'));

  test('warns first, then shows the steps', async ({ page }) => {
    await page.goto('/en/');
    await row(page).click();
    await expect(panel(page).locator('[data-install-warning]')).toHaveText(t.install.warning);
    await expect(panel(page).locator('[data-install-warning]')).toBeInViewport();
    // No offer from the browser and an unknown phone: both lists.
    await expect(panel(page).locator('ol')).toHaveCount(2);
  });

  test('uses the browser offer once, from her tap', async ({ page }) => {
    await page.goto('/en/');
    await page.evaluate(() => {
      const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
        prompt: async () => void (document.body.dataset.prompted = 'yes'),
        userChoice: Promise.resolve({ outcome: 'dismissed' }),
      });
      window.dispatchEvent(offer);
    });
    await row(page).click();
    await expect(panel(page).locator('[data-install-warning]')).toBeVisible();
    expect(await page.evaluate(() => document.body.dataset.prompted)).toBeUndefined();
    await panel(page).getByRole('button', { name: t.install.button }).click();
    expect(await page.evaluate(() => document.body.dataset.prompted)).toBe('yes');
    await expect(panel(page).getByRole('button', { name: t.install.button })).toHaveCount(0);
    await expect(panel(page).locator('ol').first()).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
    await expect(panel(page)).toContainText(t.install.done);
  });

  test('hidden in the installed app', async ({ page }) => {
    await asApp(page);
    await page.goto('/en/');
    await expect(row(page)).toHaveCount(0);
  });

  test('back arrow with no history goes to the parent', async ({ page }) => {
    await asApp(page);
    await page.goto('/en/periods/pain/');
    await page.getByRole('link', { name: t.guide.back, exact: true }).locator('visible=true').click();
    await expect(page).toHaveURL(/\/en\/periods\/$/);
  });
});

test('no back arrow in the browser', async ({ page }) => {
  await page.goto('/en/periods/pain/');
  await expect(page.getByRole('link', { name: t.guide.back, exact: true })).toHaveCount(0);
});
