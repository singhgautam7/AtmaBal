import { expect, test } from '@playwright/test';
import { ORIGIN, text } from './helpers';

test('what she types is not stored or sent', async ({ page, context }) => {
  const outside: string[] = [];
  const sends: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(ORIGIN) && !/^(data|blob):/.test(r.url())) outside.push(r.url());
    if (r.method() !== 'GET') sends.push(r.url());
  });
  await page.goto('/en/complaint-letter/');
  await page.getByLabel(text('tools').complaint.fields.yourName).fill('test words');
  await page.goto('/en/periods/');
  await page.locator('summary', { hasText: text('periods').cycle.title }).click();
  await page.getByRole('button', { name: text('periods').cycle.lastLabel }).click();
  await page.locator('[data-day][aria-current=date]').click();

  const stored = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
  expect(stored.filter((k) => k !== 'theme' && k !== 'lang')).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(outside).toEqual([]);
  expect(sends).toEqual([]);
});
