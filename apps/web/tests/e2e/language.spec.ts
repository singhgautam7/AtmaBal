import { expect, test } from '@playwright/test';
import languages from '../../locales/languages.json' with { type: 'json' };
import { fakeTiles, ROUTES, text } from './helpers';

const others = languages.filter((l) => l.code !== 'en');

for (const { code, nativeName, direction } of others) {
  test(`${nativeName} (${code}): every page fits, is translated and says who translated it`, async ({ page, isMobile }) => {
    test.setTimeout(90_000);
    // On a computer the narrowest wide header is the hard case, and it is the same on every page.
    if (!isMobile) await page.setViewportSize({ width: 1024, height: 700 });
    const routes = isMobile ? ROUTES : ['/en/', '/en/crime/', '/en/search/', '/en/unsafe/'];
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await fakeTiles(page);
    const notice = text('common', code).language.machine;

    for (const english of routes) {
      const route = english.replace('/en/', `/${code}/`);
      const res = await page.goto(route);
      expect(res?.status(), route).toBe(200);
      const seen = await page.evaluate((words) => {
        const box = (el: Element) => el.getBoundingClientRect();
        const bar = [...document.querySelectorAll('header .site-nav')].filter((el) => box(el).width > 0).map(box);
        return {
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          brandCut: [...document.querySelectorAll('header .truncate')].some((el) => el.scrollWidth > el.clientWidth),
          titles: document.querySelectorAll('h1').length,
          wide: document.documentElement.scrollWidth - window.innerWidth,
          notice: document.querySelector('main')!.textContent!.includes(words),
          overlap: bar.some((a, i) => bar.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1)),
          outside: bar.some((b) => b.left < -1 || b.right > window.innerWidth + 1),
        };
      }, notice);
      expect({ route, ...seen }).toEqual({
        route,
        lang: code,
        dir: direction,
        brandCut: false,
        titles: 1,
        wide: 0,
        notice: english !== '/en/map/',
        overlap: false,
        outside: false,
      });
    }
    expect(errors).toEqual([]);
  });
}

test('the language list: every language opens, and the choice is kept', async ({ page, isMobile }) => {
  await page.goto('/en/helplines/');
  const c = text('common');
  if (isMobile) await page.getByRole('button', { name: c.header.openMenu }).click();
  const menu = page.locator('header details:visible', { hasText: 'தமிழ்' }).last();
  await menu.locator('summary').click();
  await expect(menu.getByRole('link')).toHaveCount(languages.length);
  await menu.getByRole('link', { name: 'தமிழ்' }).click();
  await expect(page).toHaveURL(/\/ta\/helplines\/$/);
  await expect(page.locator('h1')).toHaveText(/[\u0B80-\u0BFF]/);

  await page.goto('/');
  await expect(page).toHaveURL(/\/ta\/$/);
  await page.goto('/ta/rights/');
  await page.getByRole('link', { name: text('common', 'ta').language.english }).click();
  await expect(page).toHaveURL(/\/en\/rights\/$/);
});

test('search works in Hindi script and in English letters', async ({ page }) => {
  await page.goto('/hi/search/');
  const box = page.getByRole('searchbox');
  for (const words of ['घबराहट', 'ghabrahat']) {
    await box.fill(words);
    await expect(page.locator('main a[href="/hi/calm/overwhelmed/"]').first()).toBeVisible();
  }
});
