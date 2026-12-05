import { expect } from '@playwright/test';

export const PASSPHRASE = 'Cedar-Lantern-Orchard-47';

/** Create a brand-new encrypted vault through the real UI (PBKDF2 runs for real, so allow time). */
export async function createVault(page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open your vault' }).first().click();
  await page.getByRole('button', { name: 'Create passphrase' }).click();
  const dlg = page.getByRole('dialog');
  const pw = dlg.locator('input[type=password]');
  await pw.nth(0).fill(PASSPHRASE);
  await pw.nth(1).fill(PASSPHRASE);
  await dlg.locator('input[type=checkbox]').check();
  await dlg.getByRole('button', { name: 'Create Vault' }).click();
  await expect(page.locator('#addBtn')).toBeVisible({ timeout: 60_000 });
}

/** Add one document through the manual form. `expires` is YYYY-MM-DD or omitted. */
export async function addDoc(page, { name, number, by = 'Sample issuer', category, expires }) {
  await page.locator('#addBtn').click();
  const dlg = page.getByRole('dialog');
  await dlg.getByRole('tab', { name: 'Manual' }).click();
  await dlg.getByPlaceholder('e.g. Passport, Health insurance').fill(name);
  await dlg.getByPlaceholder('e.g. X0000000').fill(number);
  await dlg.getByPlaceholder('Issuing authority').fill(by);
  await dlg.locator('select').selectOption(category);
  if (expires) await dlg.locator('input[type=date]').last().fill(expires);
  await dlg.getByRole('button', { name: 'Save & Encrypt' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 30_000 });
}

export async function lockVault(page) {
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('button', { name: 'Lock vault' }).click();
}

export async function unlockVault(page, passphrase = PASSPHRASE) {
  await page.getByLabel('Passphrase').fill(passphrase);
  await page.getByLabel('Passphrase').press('Enter');
}

/** Fail the test if the page threw an uncaught error (the class of bug that blanks the screen). */
export function trackPageErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}
