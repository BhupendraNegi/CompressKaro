import { expect, test } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { waitForIsland } from './helpers';

async function pdf(name: string) {
  const doc = await PDFDocument.create();
  doc.addPage([300, 400]);
  return { name, mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) };
}

test('a file added on the homepage opens in the chosen tool, once', async ({ page }) => {
  await page.goto('/');
  await waitForIsland(page);
  await page.locator('input[type="file"]').setInputFiles([await pdf('form.pdf')]);
  await page.locator('main').getByRole('link', { name: 'Split PDF' }).first().click();

  await expect(page).toHaveURL(/split-pdf\/$/);
  await expect(page.getByText('form.pdf')).toBeVisible();

  // Handed over once, then gone from storage.
  await page.reload();
  await expect(page.getByText('Drop your file here')).toBeVisible();
  await expect(page.getByText('form.pdf')).toHaveCount(0);
});

test('files dropped anywhere on the homepage are picked up', async ({ page }) => {
  await page.goto('/');
  await waitForIsland(page);
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['a'], 'a.pdf', { type: 'application/pdf' }));
    dt.items.add(new File(['b'], 'b.png', { type: 'image/png' }));
    document.querySelector('footer')!.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
  });
  await expect(page.getByText('2 files')).toBeVisible();
  await expect(page.getByText(/No tool takes these files together/)).toBeVisible();
});

test('a finished file can go straight into another tool', async ({ page }) => {
  await page.goto('/merge-pdf/');
  await waitForIsland(page);
  await page.locator('input[type="file"]').setInputFiles([await pdf('a.pdf'), await pdf('b.pdf')]);
  await page.getByRole('button', { name: 'Merge Karo' }).click();
  await expect(page.getByText('Do more with this file')).toBeVisible({ timeout: 15_000 });
  await page.locator('main').getByRole('link', { name: 'Protect PDF' }).first().click();
  await expect(page).toHaveURL(/protect-pdf\/$/);
  await expect(page.getByText('merged.pdf')).toBeVisible();
});
