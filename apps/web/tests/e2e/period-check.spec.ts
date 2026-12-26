import { expect, test } from '@playwright/test';
import { text } from './helpers';

const check = text('periods').check;
const CONDITIONS = /PCOS|PMOS|endometriosis|fibroid|an(a)?emi|cancer/i;

test('a danger answer shows Get care with 112', async ({ page }) => {
  await page.goto('/en/periods/check/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: check.questions.now.a.faint }).click();
  await expect(page.getByRole('heading', { name: check.results.care.title })).toBeVisible();
  await expect(page.locator('main a[href="tel:112"]:visible').first()).toBeVisible();
  // The result and what she told us. Links to guides below may name things.
  const result = page.getByRole('heading', { name: check.results.care.title }).locator('..');
  const told = page.getByRole('heading', { name: check.youTold }).locator('..');
  await expect(result).not.toContainText(CONDITIONS);
  await expect(told).not.toContainText(CONDITIONS);
});

test('no result text names a condition', async ({}, info) => {
  test.skip(info.project.name !== 'phone', 'text only');
  const told = Object.values(check.questions).map((q) => (q as { told?: object }).told);
  expect(JSON.stringify([check.results, told, check.limits])).not.toMatch(CONDITIONS);
});
