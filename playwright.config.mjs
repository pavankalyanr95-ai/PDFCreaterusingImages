import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 8001);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    headless: true,
    launchOptions: process.platform === "darwin" ? { channel: "chrome" } : {},
    serviceWorkers: "block",
    trace: "retain-on-failure"
  },
  webServer: {
    command: "npm run preview",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  }
});
