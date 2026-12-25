import { defineConfig } from "@playwright/test";

const isCI = Boolean(process.env.CI);
const baseURL = "http://127.0.0.1:3113";

export default defineConfig({
  testDir: "./tests",

  testMatch: [
    "export-checks.spec.mjs",
    "export-security.spec.ts",
  ],

  workers: 1,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  failOnFlakyTests: isCI,

  reporter: isCI
    ? [
        ["github"],
        ["html", { open: "never" }],
      ]
    : "list",

  use: {
    baseURL,
    headless: true,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  webServer: {
    command: "node tests/serve-export.mjs",
    url: `${baseURL}/fr/`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});