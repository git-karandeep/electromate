import { expect, test } from '@playwright/test';

test('browse, persist cart, and complete checkout', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'ELECTROMATE' })).toBeVisible();

  await page.getByRole('button', { name: 'Voltage Stabilizer (Voltage Regulator)' }).first().click();
  await expect(page.getByText('Voltage Stabilizer 500VA').first()).toBeVisible({ timeout: 10000 });
  await page.getByRole('button', { name: 'Add Voltage Stabilizer 500VA to cart' }).click();
  await page.getByRole('button', { name: 'Open cart' }).click();
  await expect(page.getByRole('dialog', { name: 'Shopping cart' }).getByText('Voltage Stabilizer 500VA')).toBeVisible();

  await page.reload();
  await page.getByRole('button', { name: 'Open cart' }).click();
  await expect(page.getByRole('dialog', { name: 'Shopping cart' }).getByText('Voltage Stabilizer 500VA')).toBeVisible();

  await page.getByRole('button', { name: 'Checkout' }).click();
  await page.getByLabel('Full name').fill('Asha Example');
  await page.getByLabel('Email').fill('asha@example.com');
  await page.getByLabel('Phone').fill('+91 90000 00000');
  await page.getByLabel('Address line 1').fill('1 Example Road');
  await page.getByLabel('City').fill('Bengaluru');
  await page.getByLabel('State/region').fill('Karnataka');
  await page.getByLabel('Postal code').fill('560001');
  await page.getByRole('button', { name: 'Place order' }).click();

  await expect(page.getByRole('heading', { name: 'Thank you, your order is placed' })).toBeVisible({ timeout: 10000 });
  await expect(page.getByText(/Order number EM-\d{8}-[A-Z2-9]{5}/)).toBeVisible();
  await expect(page.getByText('Electromate will contact you to arrange payment. No online payment is taken.')).toBeVisible();

  await page.getByRole('button', { name: 'Continue shopping' }).click();
  await page.getByRole('button', { name: 'Open cart' }).click();
  await expect(page.getByText('Your cart is empty. Add something from the catalogue.')).toBeVisible();
});
