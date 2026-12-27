import { defineConfig, devices } from '@playwright/test';

declare const process: { env: Record<string, string | undefined> };

const url = 'http://localhost:8790';

/** Runs against the production build (`pnpm build` first) with a few saved satellites. */
export default defineConfig({
  testDir: 'e2e',
  // One worker locally: the development machine also runs live apps.
  workers: process.env['CI'] ? 2 : 1,
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: url,
    locale: 'en-GB',
    trace: 'retain-on-failure',
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'pnpm preview:test',
    env: { WRANGLER_HIDE_BANNER: 'true', WRANGLER_SEND_METRICS: 'false' },
    url,
    reuseExistingServer: !process.env['CI'],
  },
});
