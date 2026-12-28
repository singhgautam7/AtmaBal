import { expect, test } from '@playwright/test';
import { text } from './helpers';

const c = text('common');
const GUIDES = ['periods/pain', 'periods/products', 'body/abortion', 'helping', 'travel', 'photos/shared', 'rights/fir-refused', 'under18/someone-hurt-me'];

test('danger signs show without a tap', async ({ page }) => {
  const care: [string, string][] = [
    ['periods/pain', 'periods'],
    ['periods/products', 'periods'],
    ['body/abortion', 'body'],
  ];
  for (const [route, ns] of care) {
    await page.goto(`/en/${route}/`);
    const items = Object.values(text(ns).guides[route.split('/')[1]!].care.items as Record<string, string>).map((s) =>
      s.replace('{tel_emergency}', '112'),
    );
    expect(items.length, route).toBeGreaterThan(0);
    for (const item of items) await expect(page.getByText(item, { exact: true }).first(), item).toBeVisible();
  }
});

test('"Get help now" stays on screen while she scrolls', async ({ page }) => {
  for (const route of ['', ...GUIDES.map((g) => `${g}/`), 'how-it-works/', 'helplines/']) {
    await page.goto(`/en/${route}`);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const link = page.locator('header').getByRole('link', { name: c.help.now });
    await expect(link, route).toBeInViewport({ ratio: 1 });
    expect((await link.boundingBox())!.height, route).toBeGreaterThanOrEqual(48);
  }
});

test('words are fully visible on the first paint, before any script', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'no-preference' })).newPage();
  for (const route of ['', ...GUIDES.map((g) => `${g}/`)]) {
    await page.goto(`http://localhost:3222/en/${route}`);
    // Playwright still runs its own code with the page's scripts off.
    const faint = await page.locator('main :is(h1,h2,p,li)').evaluateAll((all) =>
      all.filter((el) => el.checkVisibility() && !el.checkVisibility({ opacityProperty: true })).map((el) => el.textContent),
    );
    expect(faint, route).toEqual([]);
  }
  await page.context().close();
});

test('How it works: links open the right part, and no script shows them all', async ({ page, browser }) => {
  const parts = page.locator('.how-part:visible');
  for (const id of ['fir', 'exam', 'osc']) {
    await page.goto('about:blank');
    await page.goto(`/en/how-it-works/#${id}`);
    await expect(parts).toHaveCount(1);
    await expect(parts).toHaveAttribute('id', id);
  }
  await page.locator('[data-choice=exam]').click();
  await expect(parts).toHaveAttribute('id', 'exam');
  await page.goBack();
  await expect(parts).toHaveAttribute('id', 'osc');

  const plain = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await plain.goto('http://localhost:3222/en/how-it-works/');
  await expect(plain.locator('.how-part:visible')).toHaveCount(3);
  await plain.context().close();
});

test.describe('teaching animations', () => {
  const running = () => document.getAnimations().filter((a) => a.playState === 'running').length;

  test('still for anyone who asked for less motion', async ({ page }) => {
    await page.goto('/en/periods/first/');
    await page.locator('[data-play]').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    expect(await page.evaluate(running)).toBe(0);
    await expect(page.getByRole('button', { name: c.guide.playAgain })).toHaveCount(0);
  });

  test('play once and stop', async ({ browser }) => {
    const page = await (await browser.newContext({ reducedMotion: 'no-preference' })).newPage();
    await page.goto('http://localhost:3222/en/periods/first/');
    await page.locator('[data-play]').first().scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(running)).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(running), { timeout: 9000 }).toBe(0);
    await expect(page.getByRole('button', { name: c.guide.playAgain })).toBeVisible();
    await page.context().close();
  });
});

test('Call and Copy share the row of the step that says the number', async ({ page }) => {
  await page.goto('/en/helping/');
  const step = page.locator('main li', { hasText: 'Call 112' }).first();
  const call = await step.locator('a[href="tel:112"]:visible').boundingBox();
  const copy = await step.getByRole('button').boundingBox();
  expect(Math.abs(call!.y - copy!.y)).toBeLessThan(4);
});
