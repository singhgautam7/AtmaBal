import { expect, test } from '@playwright/test';
import { text } from './helpers';

const t = text('unsafe');
const here = { latitude: 12.93456, longitude: 77.61234, accuracy: 25 };

test('location granted: a message with the map link, never "sent"', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(here);
  await page.goto('/en/unsafe/');
  await page.getByRole('button', { name: t.share.title }).click();
  const panel = page.locator('#share-panel');
  await expect(panel.getByText(t.share.ready)).toBeVisible();
  await expect(panel).toContainText('https://www.google.com/maps/search/');
  const words = (await panel.innerText()).replace(t.share.unknown, '');
  expect(words).not.toMatch(/\bsent\b/i);

  const leaks = await page
    .locator('a[href]')
    .evaluateAll((as) => as.map((a) => a.getAttribute('href')!).filter((h) => /12\.93456|77\.61234/.test(decodeURIComponent(h))));
  expect(leaks.length).toBeGreaterThan(0);
  for (const href of leaks) expect(href).toMatch(/^(sms:|https:\/\/wa\.me\/)/);
});

test('location denied: she can type where she is', async ({ page }) => {
  await page.goto('/en/unsafe/');
  await page.getByRole('button', { name: t.share.title }).click();
  const panel = page.locator('#share-panel');
  await expect(panel.getByText(t.share.denied)).toBeVisible();
  await panel.getByLabel(t.share.placeLabel).fill('the bus stop');
  await expect(panel).toContainText(t.message.place.replace('{place}', 'the bus stop'));
});

test('alarm starts and stops', async ({ page }) => {
  await page.goto('/en/unsafe/');
  const playing = () => page.locator('audio[src="/audio/alarm.wav"]').evaluate((a: HTMLAudioElement) => !a.paused);
  await page.getByRole('button', { name: t.alarm.start }).click();
  await expect.poll(playing).toBe(true);
  await page.getByRole('button', { name: t.alarm.stop }).click();
  await expect.poll(playing).toBe(false);
});
