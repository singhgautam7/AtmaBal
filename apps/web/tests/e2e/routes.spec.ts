import { expect, test } from '@playwright/test';
import { fakeTiles, ORIGIN, ROUTES, text } from './helpers';

const help = text('common').help.now as string;
const PRINT_SHEETS = ['/en/periods/diary/', '/en/periods/doctor-note/'];

for (const route of ROUTES) {
  test(`page ${route}`, async ({ page }, info) => {
    const phone = info.project.name === 'phone';
    const errors: string[] = [];
    const outside: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      const url = r.url();
      if (!url.startsWith(ORIGIN) && !/^(data|blob):/.test(url)) outside.push(url);
    });
    await fakeTiles(page);

    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('h1')).toHaveCount(1);
    if (route === '/en/unsafe/') await expect(page.getByRole('link', { name: help })).toHaveCount(0);
    // Home on a phone shows the unsafe card first; the strip comes on scroll.
    else if (route === '/en/' && phone) await expect(page.locator('a[href="/en/unsafe/"]:visible').first()).toBeVisible();
    else await expect(page.getByRole('link', { name: help }).filter({ visible: true }).first()).toBeVisible();

    const wide = () => page.evaluate(() => document.documentElement.scrollWidth);
    const width = page.viewportSize()!.width;
    expect(await wide(), 'horizontal overflow').toBeLessThanOrEqual(width);

    const foreign = route === '/en/map/' ? outside.filter((u) => !u.startsWith('https://tiles.openfreemap.org/')) : outside;
    expect(foreign, 'requests that leave the site').toEqual([]);
    expect(errors, 'console errors').toEqual([]);

    if (phone && !PRINT_SHEETS.includes(route)) {
      // Longer languages: every word of every text grows by 40%.
      await page.evaluate(() => {
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (n.parentElement?.closest('script, style, svg')) continue;
          n.nodeValue = n.nodeValue!.replace(/\p{L}+/gu, (w) => w + 'n'.repeat(Math.round(w.length * 0.4)));
        }
      });
      expect(await wide(), 'horizontal overflow with 40% longer text').toBeLessThanOrEqual(width);
    }
  });
}
