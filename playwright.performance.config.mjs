import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/performance",
  testMatch: "**/*.spec.mjs",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  reporter: "list",
  outputDir: "test-results/performance",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure",
  },
});
