import { expect, test } from '@playwright/test';
import { HELPLINES } from '../../src/data/helplines';
import { text } from './helpers';

const call = text('common').call;

test('home to a 112 call link in at most two taps', async ({ page }) => {
  await page.goto('/en/');
  const link = page.locator('a[href="tel:112"]:visible').first();
  for (let taps = 0; taps < 2 && !(await link.isVisible()); taps++) {
    await page.locator('a[href="/en/unsafe/"]:visible').first().click();
    await page.waitForURL('**/en/unsafe/');
  }
  await expect(link).toBeVisible();
});

const dials = new Set(Object.values(HELPLINES).flatMap((h) => [h.dial, ...(h.fallback ? [h.fallback.dial] : [])]));

for (const route of ['/en/helplines/', '/en/unsafe/']) {
  test(`every tel: link on ${route} is a listed helpline`, async ({ page }) => {
    await page.goto(route);
    const hrefs = await page.locator('a[href^="tel:"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href).toMatch(/^tel:\d+$/);
      expect(dials).toContain(href.slice(4));
    }
  });
}

test('call layout follows the device', async ({ page }, info) => {
  await page.goto('/en/helplines/');
  const row = page.locator('a[href="tel:112"]:visible').first();
  await expect(row).toBeVisible();
  const action = row.getByText(call.action.replace('{number}', '112'), { exact: true });
  const anyPhone = row.getByText(call.anyPhone, { exact: true });
  if (info.project.name === 'phone') {
    await expect(action).toBeVisible();
    await expect(anyPhone).toBeHidden();
  } else {
    await expect(action).toBeHidden();
    await expect(row.getByText('112', { exact: true })).toBeVisible();
    await expect(anyPhone).toBeVisible();
  }
  await expect(page.getByRole('button', { name: call.copyAria.replace('{number}', '1 1 2') }).first()).toBeVisible();
});
