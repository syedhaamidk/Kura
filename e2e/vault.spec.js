import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { PASSPHRASE, createVault, addDoc, lockVault, unlockVault, trackPageErrors } from './helpers.js';

const axe = (page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();

test.describe('landing', () => {
  test('renders, has a working skip link, and is accessible', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kura');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    expect((await axe(page)).violations).toEqual([]);
    expect(errors).toEqual([]);
  });
});

// One real encrypted vault is shared by the tests below (creating it runs PBKDF2 for real).
test.describe.serial('vault', () => {
  let page; let errors;

  test.beforeAll(async ({ browser }) => {
    page = await (await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage();
    errors = trackPageErrors(page);
    await createVault(page);
  });
  test.afterAll(async () => { await page.context().close(); });

  test('an empty vault invites you to add a document', async () => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText('0 documents');
    await expect(page.getByText('Nothing filed yet. Use Add to file your first document.')).toBeVisible();
    expect((await axe(page)).violations).toEqual([]);
  });

  test('documents land in the right drawers with real status, and numbers are masked', async () => {
    await addDoc(page, { name: 'Passport', number: 'X1234567', category: 'identity', expires: '2035-01-01' });
    await addDoc(page, { name: 'Health insurance', number: 'HI-998877', category: 'medical', expires: '2020-01-01' });
    await expect(page.getByRole('heading', { level: 1 })).toContainText('2 documents');

    await page.getByRole('button', { name: 'Medical, 1 document' }).click();
    await expect(page.getByText('Expired', { exact: true })).toBeVisible();
    await expect(page.getByText('•••• 8877')).toBeVisible();
    await expect(page.getByText('HI-998877')).toHaveCount(0);          // masked by default
    await page.getByRole('button', { name: 'Show Health insurance number' }).click();
    await expect(page.getByText('HI-998877')).toBeVisible();
    expect((await axe(page)).violations).toEqual([]);
  });

  test('the alerts bubble grows to fit every alert (regression: text spilled out)', async () => {
    await addDoc(page, { name: 'Ophthalmology Rx', number: 'RX-111222', category: 'medical', expires: '2020-02-01' });
    await addDoc(page, { name: 'Rental Agreement', number: 'RENT-0001', category: 'property', expires: '2020-03-01' });
    await page.locator('#alertBtn').click();
    const goo = page.locator('#goo');
    await expect(goo.getByRole('heading')).toContainText('3 alerts');
    const [g, t] = await Promise.all([goo.boundingBox(), goo.locator('.text').boundingBox()]);
    expect(t.y + t.height).toBeLessThanOrEqual(g.y + g.height);        // text stays inside the bubble
    await page.keyboard.press('Escape');
  });

  test('document detail shows a document face and masks the number', async () => {
    await page.getByRole('button', { name: 'Identity, 1 document' }).click();
    await page.getByRole('button', { name: 'Open Passport' }).click();
    const dlg = page.getByRole('dialog', { name: 'Document details' });
    await expect(dlg).toBeVisible();
    await expect(dlg.getByText('X1234567')).toHaveCount(0);
    expect((await axe(page)).violations).toEqual([]);
    await page.keyboard.press('Escape');
  });

  test('the Add form previews the document as you type', async () => {
    await page.locator('#addBtn').click();
    const dlg = page.getByRole('dialog');
    await dlg.getByRole('tab', { name: 'Manual' }).click();
    await dlg.getByPlaceholder('e.g. Passport, Health insurance').fill('Visa');
    await dlg.getByPlaceholder('e.g. X0000000').fill('V-9988776');
    await expect(dlg.locator('.df-id')).toContainText('Visa');              // identity is the default drawer
    await expect(dlg.locator('.df-id')).toContainText('•••• 8776');          // number is masked in the preview too
    await expect(dlg.getByText('Unrecognized format')).toHaveCount(0);       // non-Indian numbers are not nagged
    await dlg.getByPlaceholder('e.g. X0000000').fill('123456789012');       // looks like an Aadhaar, fails its checksum
    await expect(dlg.getByText('Invalid Aadhaar checksum.')).toBeVisible();
    await dlg.getByPlaceholder('e.g. X0000000').fill('V-9988776');
    await dlg.locator('select').selectOption('medical');
    await expect(dlg.locator('.df-med')).toContainText('Visa');             // the face changes with the category
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('the Add modal survives dragging a file over the upload zone (regression: setDrag crash)', async () => {
    await page.locator('#addBtn').click();
    const zone = page.locator('.uz');
    await zone.dispatchEvent('dragover');
    await expect(zone).toHaveClass(/dg/);
    await zone.dispatchEvent('dragleave');
    await expect(zone).not.toHaveClass(/dg/);
    await page.keyboard.press('Escape');                                // Escape closes modals
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('emergency card can be edited, including list fields (regressions: setEmDraft, listFromText)', async () => {
    await page.getByRole('button', { name: 'SOS' }).click();
    await page.getByRole('button', { name: 'Edit emergency details' }).click();
    const dlg = page.getByRole('dialog');
    await dlg.getByPlaceholder('e.g. O+').fill('O+');
    const fields = dlg.locator('input.ainp');
    await fields.nth(1).fill('Penicillin, Peanuts');   // allergies: comma list goes through listFromText
    await expect(fields.nth(1)).toHaveValue('Penicillin, Peanuts');
    await dlg.getByRole('button', { name: /save/i }).click();
    await expect(page.locator('.ecard-blood .drop')).toContainText('O+');
    await expect(page.locator('.ecard-info')).toContainText('Penicillin, Peanuts');
    expect((await axe(page)).violations).toEqual([]);
    await page.keyboard.press('Escape');
  });

  test('locking, a wrong passphrase, then the right one brings every document back', async () => {
    await lockVault(page);
    await unlockVault(page, 'not-the-passphrase');
    await expect(page.getByRole('alert').first()).toBeVisible({ timeout: 60_000 });
    await unlockVault(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('4 documents', { timeout: 60_000 });
  });

  test('the page never threw an uncaught error', async () => {
    expect(errors).toEqual([]);
  });
});
