import { expect, test } from '@playwright/test';
import { text } from './helpers';

const c = text('common');
const crime = text('crime');

test('a tapped link answers at once, and the cover goes when the page is ready', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((r) => (release = r));
  await page.route(/\/en\/periods\/pain\/.*_rsc=/, async (r) => {
    await held;
    await r.continue();
  });
  await page.goto('/en/periods/');
  await page.waitForLoadState('networkidle');
  await page.locator('main a[href="/en/periods/pain/"]').first().click({ noWaitAfter: true });
  await expect(page.locator('[data-nav-loading]')).toBeVisible({ timeout: 1000 });
  await expect(page).toHaveURL(/\/en\/periods\/$/);
  release();
  await expect(page).toHaveURL(/\/en\/periods\/pain\/$/);
  await expect(page.locator('[data-nav-loading]')).toHaveCount(0);
  await expect(page.locator('h1')).toBeVisible();
});

test('crime numbers: the note comes first, once per visit, and nothing is saved', async ({ page }) => {
  await page.goto('/en/crime/?city=pune');
  await expect(page.getByRole('heading', { name: crime.gate.title })).toBeVisible();
  await expect(page.getByRole('heading', { name: crime.title })).toHaveCount(0);
  await page.getByRole('button', { name: crime.gate.show }).click();
  await expect(page.getByRole('heading', { name: crime.title })).toBeVisible();
  await expect(page.getByText(/reported in Pune in 2024, up from 2,550 in 2023/)).toBeVisible();

  // The lockdown years are shown, never compared.
  await page.getByRole('button', { name: /^2022,/ }).click();
  await expect(page.getByText(/reported in Pune in 2022\.$/)).toBeVisible();

  await page.getByRole('link', { name: crime.heavy.calm }).click();
  await expect(page).toHaveURL(/\/calm\/$/);
  await page.goBack();
  await expect(page.getByRole('heading', { name: crime.title })).toBeVisible();
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.getItem('seen-1')])).toEqual([0, null]);
});

test('crime numbers: types stay closed, then show three ways', async ({ page }) => {
  await page.goto('/en/crime/');
  await page.getByRole('button', { name: crime.gate.show }).click();
  await expect(page.getByText(crime.heads.rape, { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: crime.types.show }).click();
  await expect(page.getByText(crime.heads.rape, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: crime.types.share, exact: true }).click();
  await page.getByRole('button', { name: /^Rape/ }).click();
  await expect(page.getByText('168 of 4,748 cases')).toBeVisible();
  await page.getByRole('button', { name: crime.types.compare, exact: true }).click();
  await expect(page.getByText(/^The law changed in 2024/)).toBeVisible();
  await page.getByRole('button', { name: '2022, 2023' }).click();
  await expect(page.getByText(/^The law changed in 2024/)).toHaveCount(0);
});

test('city list: a sheet on phones, a panel on wide screens; Escape closes it', async ({ page, isMobile }) => {
  await page.goto('/en/crime/');
  await page.getByRole('button', { name: crime.gate.show }).click();
  const button = page.getByRole('button', { name: new RegExp(`^${crime.city}`) });
  await button.click();
  const sheet = page.getByRole('dialog', { name: crime.city });
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(350);
  const box = (await sheet.boundingBox())!;
  const view = page.viewportSize()!;
  if (isMobile || view.width < 1024) {
    expect([box.x, Math.round(box.width), Math.round(box.y + box.height)]).toEqual([0, view.width, view.height]);
  } else {
    const from = (await button.boundingBox())!;
    expect(Math.round(box.x + box.width)).toBe(Math.round(from.x + from.width));
    expect(Math.round(box.y)).toBe(Math.round(from.y + from.height + 8));
  }
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(button).toBeFocused();
  await expect(page).toHaveURL(/\/en\/crime\/$/);
  await button.click();
  await sheet.getByRole('button', { name: 'Pune' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText(/reported in Pune in 2024/)).toBeVisible();
});

test('guides can be searched, and the list comes back', async ({ page }) => {
  await page.goto('/en/guides/');
  const box = page.getByRole('searchbox');
  await box.fill('period dard');
  await expect(page.locator('main a[href="/en/periods/pain/"]').first()).toBeVisible();
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0);
  await box.fill('');
  await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
});

test('guide topics open one at a time, and back keeps her place', async ({ page }) => {
  await page.goto('/en/guides/');
  const periods = page.getByRole('button', { name: 'Periods' });
  const link = page.locator('main a[href="/en/periods/first/"]');
  await expect(link).toBeHidden();
  await periods.click();
  await link.click();
  await expect(page).toHaveURL(/\/periods\/first\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/guides\/$/);
  await expect(periods).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Calm' }).click();
  await expect(link).toBeHidden();
});

test('theme: light at first even on a dark device, then her choice is kept', async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en/');
  const paper = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const bar = () => page.locator('meta[name=theme-color]').first().getAttribute('content');
  const LIGHT = 'rgb(251, 248, 242)';
  const DARK = 'rgb(27, 22, 19)';
  expect(await paper()).toBe(LIGHT);
  expect(await bar()).toBe('#fbf8f2');

  const pick = async (from: string, to: string) => {
    if (isMobile) {
      await page.getByRole('button', { name: c.header.openMenu }).click();
      const choice = page.getByRole('group', { name: c.theme.label });
      await expect(choice.getByRole('button', { name: from, exact: true })).toHaveAttribute('aria-pressed', 'true');
      await choice.getByRole('button', { name: to, exact: true }).click();
      return;
    }
    const menu = page.locator('details[data-menu]:visible', { hasText: c.theme.system }).last();
    await expect(menu.locator('summary')).toHaveAttribute('aria-label', c.theme.button.replace('{name}', from));
    await expect(menu.locator('summary svg').first()).toBeVisible();
    await menu.locator('summary').click();
    await menu.getByRole('button', { name: to }).click();
    await expect(menu).not.toHaveAttribute('open', '');
  };
  await pick(c.theme.light, c.theme.dark);
  await expect.poll(paper).toBe(DARK);
  expect(await bar()).toBe('#1b1613');
  await page.reload();
  expect(await paper()).toBe(DARK);
  expect(await bar()).toBe('#1b1613');

  await pick(c.theme.dark, c.theme.system);
  await page.reload();
  expect(await paper(), 'system follows a dark device').toBe(DARK);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();
  expect(await paper(), 'system follows a light device').toBe(LIGHT);
});

test('search in the header: opens ready to type, finds, and goes back and home', async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/en/');
  // On a phone it is in the menu.
  const open = async () => {
    if (isMobile) await page.getByRole('button', { name: c.header.openMenu }).click();
    await page.locator('header a[href="/en/search/"]:visible').first().click();
  };
  const box = page.getByRole('searchbox');
  const home = page.getByRole('heading', { level: 1, name: text('home').title });
  await open();
  await expect(page).toHaveURL(/\/en\/search\/$/);
  await expect(box).toBeFocused();

  // Again, while already there: back to the box.
  await box.blur();
  await open();
  await expect(box).toBeFocused();

  await page.keyboard.type('period dard');
  await page.locator('main a[href="/en/periods/pain/"]').first().click();
  await expect(page).toHaveURL(/\/en\/periods\/pain\/$/);
  await page.goBack();
  await expect(box).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(home).toBeVisible();

  await open();
  await expect(box).toBeFocused();
  await page.getByRole('link', { name: c.header.homeLabel }).click();
  await expect(home).toBeVisible();
  await expect(page.locator('.nav-cover')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Escape never leaves the site: it ends the fake call and closes the breathing screen', async ({ page }) => {
  await page.goto('/en/helplines/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Escape');
  await expect(page.locator('a[aria-keyshortcuts]')).toHaveCount(0);
  await expect(page).toHaveURL(/\/en\/helplines\/$/);

  const unsafe = text('unsafe').fake;
  await page.goto('/en/unsafe/');
  await page.getByRole('button', { name: 'Fake call' }).click();
  await page.getByRole('button', { name: unsafe.start }).click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page).toHaveURL(/\/en\/unsafe\/$/);

  await page.goto('/en/calm/');
  await page.getByRole('button', { name: text('calm').panic?.button ?? 'Panic right now' }).first().click();
  const player = page.getByRole('dialog', { name: text('calm').player.aria });
  await expect(player).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(player).toHaveCount(0);
  await expect(page).toHaveURL(/\/en\/calm\/$/);
});
