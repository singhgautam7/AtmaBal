import { expect, test } from '@playwright/test';
import { fakeTiles, savedTheme, text } from './helpers';

const t = text('map');

for (const tiles of ['working', 'blocked']) {
  test(`washroom list with tiles ${tiles}`, async ({ page }) => {
    if (tiles === 'working') await fakeTiles(page);
    else await page.route('https://tiles.openfreemap.org/**', (r) => r.abort());
    await page.goto('/en/map/');
    await page.waitForLoadState('networkidle');
    const filter = page.getByRole('button', { name: t.filters.washroom, exact: true });
    await filter.click();
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText(t.notes.community)).toBeVisible();
    await expect(page.locator('main li h3, main li button').first()).toBeAttached();
    await expect(page.getByRole('link', { name: t.maps.search.washroom })).toHaveAttribute(
      'href',
      /^https:\/\/www\.google\.com\/maps\/search\//,
    );
  });
}

test('hospitals: every city has them, with a note about emergencies', async ({ page }) => {
  await fakeTiles(page);
  await page.goto('/en/map/?type=hospital&city=patna');
  await expect(page.getByRole('button', { name: /Patna Medical College and Hospital/ })).toBeAttached();
  await expect(page.getByText(/may not take emergencies/)).toBeAttached();
  expect(await page.locator('[data-place]').count()).toBeGreaterThan(20);
});

test('in the dark, the map is never drawn in its own light colours', async ({ page }) => {
  await savedTheme(page, 'dark');
  await page.route('https://tiles.openfreemap.org/**', (r) =>
    r.fulfill({
      json: { version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#ffffff' } }] },
      headers: { 'access-control-allow-origin': '*' },
    }),
  );
  // Every colour the map asks for as it starts, before anything can repaint it.
  await page.addInitScript(() => {
    const seen: number[] = ((window as unknown as { seen: number[] }).seen = []);
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      draw.apply(this, args);
      const px = new Uint8Array(4);
      this.readPixels(5, 5, 1, 1, this.RGBA, this.UNSIGNED_BYTE, px);
      if (px[3] === 255) seen.push(px[0]!);
    };
  });
  await page.goto('/en/map/');
  const seen = () => page.evaluate(() => (window as unknown as { seen: number[] }).seen);
  await expect.poll(async () => (await seen()).length).toBeGreaterThan(0);
  await page.waitForTimeout(500);
  expect(Math.max(...(await seen()))).toBeLessThan(80);
});
