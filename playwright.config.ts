import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", testIgnore: ["**/export-*.spec.*", "**/*.test.mjs"], workers: 1, fullyParallel: false,
  use: { baseURL: "http://127.0.0.1:3107", headless: true, channel: process.env.PLAYWRIGHT_CHANNEL },
  webServer: { command: "node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3107", url: "http://127.0.0.1:3107/fr/account/data/", reuseExistingServer: false, timeout: 120000 },
});
