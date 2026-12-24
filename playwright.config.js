import { defineConfig, devices } from "@playwright/test";

const SITE = "http://127.0.0.1:8347";

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: !!process.env.CI, // a leftover test.only would skip the rest
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: SITE,
    trace: "retain-on-failure",
  },
  projects: [
    // Uses the Chrome that's already installed, so there's no browser to download.
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
  ],
  webServer: {
    command: "npx http-server -a 127.0.0.1 -p 8347 -c-1 --silent",
    url: SITE,
    reuseExistingServer: false, // it could be some other site on the same port
  },
});
