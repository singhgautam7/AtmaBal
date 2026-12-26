import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { fakeTiles, savedTheme } from './helpers';

const PAGES = ['', 'unsafe', 'map', 'periods', 'periods/check', 'periods/pain', 'calm', 'options', 'crime', 'official/cybercrime', 'search'];

for (const scheme of ['light', 'dark'] as const) {
  for (const route of PAGES) {
    test(`axe ${scheme} /en/${route}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await savedTheme(page, scheme);
      await fakeTiles(page);
      await page.goto(route ? `/en/${route}/` : '/en/');
      await page.waitForLoadState('networkidle');
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      const bad = violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`).slice(0, 4).join(' | ')}`);
      expect(bad).toEqual([]);
    });
  }
}
