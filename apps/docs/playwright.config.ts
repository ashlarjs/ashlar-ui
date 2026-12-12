import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4389";

export default defineConfig({
  testDir: "./tests",
  outputDir: "./node_modules/.cache/navigation-tests",
  use: { baseURL, channel: process.env.CHROME_CHANNEL, trace: "retain-on-failure" },
  webServer: {
    command: "pnpm exec astro preview --ignore-lock --host 127.0.0.1 --port 4389",
    url: baseURL + "/docs/button/",
  },
});
