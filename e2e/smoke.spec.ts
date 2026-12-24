import { expect, test } from '@playwright/test';

test('homepage loads with the brand promise', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/CompressKaro/);
  await expect(page.locator('h1')).toHaveText(/Badi file\?\s*Chhoti karo\./);
  await expect(page.getByText('your files never leave your device')).toBeVisible();
});
