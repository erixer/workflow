import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 30000,
  use: {
    baseURL: "http://127.0.0.1:3219",
    viewport: { width: 1440, height: 930 },
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: "npm start -- -H 127.0.0.1 -p 3219",
    url: "http://127.0.0.1:3219",
    reuseExistingServer: !process.env.CI,
  },
});
