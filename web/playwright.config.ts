import { defineConfig, devices } from "@playwright/test";
import { E2E_BASE_URL, E2E_ENV, E2E_PORT } from "./tests/e2e/env";

// End-to-end tests (docs/TECHNICAL-DESIGN.md §8). Run with `npm run test:e2e`,
// which starts the Firebase emulators, seeds them, then runs this. The app is a
// production build in .next-e2e that talks only to the emulators.

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: { baseURL: E2E_BASE_URL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    // Phone layout: public pages only (the flows run once, on desktop).
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } }, testMatch: /public\.spec\.ts/ },
  ],
  webServer: {
    command: `npx next build && npx next start -p ${E2E_PORT}`,
    url: E2E_BASE_URL,
    env: E2E_ENV,
    reuseExistingServer: false,
    timeout: 300_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
