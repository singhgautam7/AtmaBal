import { expect, test, type Page } from '@playwright/test';
import { text } from './helpers';

test.use({ contextOptions: { reducedMotion: 'no-preference' } });

/** Animations and transitions started in <main> or an overlay while `act` runs. */
async function movesDuring(page: Page, act: () => Promise<unknown>) {
  await page.waitForTimeout(700); // Let the page's own opening finish.
  await page.evaluate(() => {
    const w = window as unknown as { moved: string[] };
    w.moved = [];
    for (const type of ['animationstart', 'transitionrun']) {
      document.addEventListener(type, (e) => w.moved.push((e.target as Element).tagName), true);
    }
  });
  await act();
  await page.waitForTimeout(250);
  return page.evaluate(() => (window as unknown as { moved: string[] }).moved.length);
}

test('content that changes moves in', async ({ page }) => {
  await page.goto('/en/periods/size/');
  expect(await movesDuring(page, () => page.getByRole('button', { name: 'Heavy' }).click())).toBeGreaterThan(0);

  await page.goto('/en/periods/check/');
  expect(await movesDuring(page, () => page.locator('main button').first().click())).toBeGreaterThan(0);

  await page.goto('/en/crime/');
  await page.getByRole('button', { name: text('crime').gate.show }).click();
  expect(await movesDuring(page, () => page.getByRole('button', { name: /^2022,/ }).click())).toBeGreaterThan(0);

  await page.goto('/en/calm/');
  expect(await movesDuring(page, () => page.locator('main label').first().click())).toBeGreaterThan(0);
});

test('nothing moves on I feel unsafe', async ({ page }) => {
  await page.goto('/en/unsafe/');
  const moves = await movesDuring(page, async () => {
    await page.getByRole('button', { name: 'Fake call' }).click();
    await page.locator('main summary:visible').last().click();
  });
  expect(moves).toBe(0);
});
