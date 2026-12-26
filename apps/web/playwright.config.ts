import { defineConfig, devices } from '@playwright/test';

/** Runs against the built static export in out/. Build first; this never does. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  webServer: {
    command: 'python3 -m http.server 3222 -d out',
    url: 'http://localhost:3222/en/',
    reuseExistingServer: true,
  },
  use: {
    baseURL: 'http://localhost:3222',
    contextOptions: { reducedMotion: 'reduce' },
    // Only the offline test turns the service worker on.
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'phone',
      use: { ...devices['Desktop Chrome'], viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true },
    },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
});
