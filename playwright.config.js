import { defineConfig, devices } from '@playwright/test';

// PW_CHROMIUM_PATH lets you point at an already-installed Chromium (handy offline / in sandboxes).
const executablePath = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  testDir: 'e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 1,                     // each file builds one real encrypted vault; keep them from fighting for CPU
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    serviceWorkers: 'block',      // tests must see the network, not a stale cache
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 860 } } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] } },
    // Safari engine: only runs where WebKit is installed (CI). `npm run test:e2e -- --project=mobile-safari`
    ...(process.env.CI ? [{ name: 'mobile-safari', use: { ...devices['iPhone 14'] } }] : []),
  ],
});
