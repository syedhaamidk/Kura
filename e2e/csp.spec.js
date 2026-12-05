import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createVault, addDoc, lockVault, unlockVault } from './helpers.js';

// The policy is read from vercel.json (the file that ships), enforced here on every response,
// so a feature that needs something the policy forbids fails CI instead of failing for users.
const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
const SHIPPED = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')?.value;
// CSP_PROBE_STRIP removes a token to prove this test really enforces the policy (see README: Testing).
const CSP = process.env.CSP_PROBE_STRIP ? SHIPPED.replace(process.env.CSP_PROBE_STRIP, '') : SHIPPED;

test.describe('under the enforced Content-Security-Policy', () => {
  test('the policy is enforcing, not report-only', () => {
    expect(CSP).toBeTruthy();
    expect(JSON.stringify(vercel)).not.toContain('Report-Only');
  });

  test('landing, vault, scanning and locking work with no violations and no outside requests', async ({ browser }) => {
    const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
    const outside = [];
    await context.route('**/*', async (route) => {
      const url = route.request().url();
      if (!/^(https?:\/\/localhost|data:|blob:)/.test(url)) { outside.push(url); return route.abort(); }
      const res = await route.fetch();
      await route.fulfill({ response: res, headers: { ...res.headers(), 'content-security-policy': CSP.replace('; upgrade-insecure-requests', '') } });
    });
    await context.addInitScript(() => {
      window.__csp = [];
      document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
      Object.defineProperty(navigator, 'deviceMemory', { get: () => 8 });     // exercise the WebGL scene
      Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 });
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kura');
    await page.waitForTimeout(2500);                                           // let the idle-started 3D scene boot

    await createVault(page);
    await addDoc(page, { name: 'Passport', number: 'X1234567', category: 'identity', expires: '2035-01-01' });

    // On-device OCR: engine, WebAssembly and language data must all load from our own origin.
    await page.locator('#addBtn').click();
    const png = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 900; c.height = 500;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 500);
      g.fillStyle = '#000'; g.font = 'bold 44px sans-serif'; g.fillText('PASSPORT', 60, 100);
      g.font = '36px sans-serif'; g.fillText('Passport No: X1234567', 60, 200); g.fillText('Date of expiry: 12/05/2032', 60, 280);
      return c.toDataURL('image/png').split(',')[1];
    });
    await page.locator('[role=dialog] input[type=file]').first().setInputFiles({ name: 'doc.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
    await page.getByRole('button', { name: 'On-device' }).click();
    await expect.poll(
      () => page.evaluate(() => [...document.querySelectorAll('[role=dialog] input')].some((i) => i.value)),
      { timeout: 90_000, message: 'on-device scan filled the form' },
    ).toBe(true);
    await page.keyboard.press('Escape');

    await lockVault(page);
    await unlockVault(page);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('1 document', { timeout: 60_000 });

    expect(await page.evaluate(() => window.__csp)).toEqual([]);
    expect(outside).toEqual([]);
    expect(errors).toEqual([]);
    await context.close();
  });
});
