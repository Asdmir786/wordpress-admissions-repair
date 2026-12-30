import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 100000,
  expect: { timeout: 18000 },
  workers: 1,
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:4630",
    screenshot: "only-on-failure",
  },
  reporter: "list",
});
