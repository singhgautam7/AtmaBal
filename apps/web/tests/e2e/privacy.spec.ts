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

test('a script from another site cannot run, even if the host adds one', async ({ page }) => {
  // The browser refuses it before anything leaves the device.
  const refused = page.waitForEvent('requestfailed', (r) => r.url().includes('cloudflareinsights'));
  await page.goto('/en/body/abortion/');
  const blocked = await page.evaluate(
    () =>
      new Promise((done) => {
        document.addEventListener('securitypolicyviolation', (e) => done(e.effectiveDirective), { once: true });
        const s = document.createElement('script');
        s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
        s.onload = () => done('it ran');
        document.head.append(s);
      }),
  );
  expect(blocked).toBe('script-src-elem');
  expect((await refused).failure()?.errorText).toBe('csp');
});
