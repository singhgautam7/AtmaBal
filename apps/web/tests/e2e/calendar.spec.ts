import { expect, test } from '@playwright/test';
import { text } from './helpers';

test('calendar: keyboard, no future days, and Escape closes it', async ({ page }) => {
  await page.goto('/en/periods/');
  await page.locator('summary', { hasText: text('periods').cycle.title }).click();
  const field = page.getByRole('button', { name: text('periods').cycle.lastLabel });
  await field.click();
  const days = page.locator('[data-day]');
  const today = page.locator('[data-day][aria-current=date]');
  await expect(today).toBeFocused();
  await expect(page.getByRole('button', { name: text('common').date.next })).toBeDisabled();
  await page.keyboard.press('ArrowRight');
  await expect(today).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(days.first()).toBeHidden();
  await expect(field).toBeFocused();
  await expect(page).toHaveURL(/\/en\/periods\/$/);

  await field.click();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(days.first()).toBeHidden();
  await expect(page.getByText('Day 8', { exact: true })).toBeVisible();
});
