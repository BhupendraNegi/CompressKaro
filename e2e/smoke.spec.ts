import { expect, test } from '@playwright/test';

test('homepage loads with the brand promise', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/CompressKaro/);
  await expect(page.locator('h1')).toHaveText('Free PDF and image tools that keep your files private');
  await expect(page.getByText('your files never leave your device')).toBeVisible();
});
