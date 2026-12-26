import { expect, test } from '@playwright/test';
import { text } from './helpers';

const t = text('calm');

test('start, pause, stop', async ({ page }) => {
  await page.goto('/en/calm/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: t.setup.start }).click();
  const player = page.getByRole('dialog', { name: t.player.aria });
  await player.getByRole('button', { name: t.player.pause }).click();
  await expect(player.getByRole('button', { name: t.player.goOn })).toBeVisible();
  await player.getByRole('button', { name: t.player.stop }).click();
  await expect(player).toHaveCount(0);
});

test('panic opens slow breathing', async ({ page }) => {
  await page.goto('/en/calm/');
  await page.waitForLoadState('networkidle');
  // A different exercise is picked: panic must still be the slow one.
  await page.getByText(t.exercises.box.name, { exact: true }).click();
  await page.getByRole('button', { name: t.hub.panic }).click();
  const player = page.getByRole('dialog', { name: t.player.aria });
  await expect(player.getByText(Object.values<string>(t.panic.lines)[0]!).first()).toBeVisible();
  await expect(player.getByText(t.exercises.slow.steps.in, { exact: true }).first()).toBeVisible();
});
