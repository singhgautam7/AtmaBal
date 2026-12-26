import { expect, test } from '@playwright/test';
import { text } from './helpers';

const t = text('options');

test('"not deciding yet" is as large as the filing card', async ({ page }) => {
  await page.goto('/en/options/');
  await page.waitForLoadState('networkidle');
  const next = page.getByRole('button', { name: t.continue });
  await page.getByLabel(t.what.rape, { exact: true }).check();
  await next.click();
  await page.getByRole('radio', { name: new RegExp(`^${t.when.after.split('{')[0]}`) }).check();
  await next.click();
  await next.click();
  await page.getByLabel(t.posture.act, { exact: true }).check();
  await page.getByRole('button', { name: t.seeOptions }).click();

  const size = async (title: string) => {
    const heading = page.getByRole('heading', { name: title, exact: true });
    await expect(heading).toBeVisible();
    return heading.evaluate((h) => ({
      font: getComputedStyle(h).fontSize,
      width: h.parentElement!.getBoundingClientRect().width,
    }));
  };
  expect(await size(t.cards.notDeciding.title)).toEqual(await size(t.cards.zeroFir.title));
});
