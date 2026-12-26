import { expect, test } from '@playwright/test';
import { text } from './helpers';

const t = text('official');

test('cybercrime site guide: new tab, offline, coming back', async ({ page, context }) => {
  await context.route(/^https:\/\/(?!localhost)/, (r) => r.fulfill({ contentType: 'text/html', body: 'stub' }));
  await page.goto('/en/official/cybercrime/');
  const open = page.getByRole('link', { name: t.shared.open });
  await expect(open).toHaveAttribute('target', '_blank');
  await expect(open).toHaveAttribute('rel', /noopener/);
  await expect(open).toHaveAttribute('rel', /noreferrer/);

  await context.setOffline(true);
  const offline = page.getByRole('status').filter({ hasText: t.shared.offlineTitle });
  await expect(offline).toBeVisible();
  const call = offline.locator('..').locator('a[href="tel:112"]:visible').first();
  await expect(call).toBeVisible();
  expect((await call.boundingBox())!.y).toBeLessThan((await open.boundingBox())!.y);
  await context.setOffline(false);

  const popup = page.waitForEvent('popup');
  await open.click();
  await (await popup).close();
  await page.bringToFront();
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByRole('heading', { name: t.shared.backTitle })).toBeVisible();
  const fallback = page.getByRole('heading', { name: t.shared.fallbackTitle });
  const before = await fallback.count();
  await page.getByRole('button', { name: t.shared.backNo }).click();
  await expect(fallback).toHaveCount(before + 1);
});
