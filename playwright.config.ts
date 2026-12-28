import { defineConfig, webkit } from "@playwright/test";

const baseURL = "http://127.0.0.1:3433";
const executablePath = process.env.TEST_CHROMIUM_PATH;

export default defineConfig({
  testDir: "./tests",
  testMatch: "site.spec.ts",
  timeout: 45_000,
  workers: 2,
  retries: 0,
  reporter: "list",
  use: { baseURL, reducedMotion: "reduce", locale: "en-US" },
  projects: [
    {
      name: "desktop",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath },
        viewport: { width: 1440, height: 960 },
      },
    },
    {
      name: "phone",
      use: {
        browserName: "chromium",
        launchOptions: { executablePath },
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    ...(process.env.TEST_WEBKIT
      ? [
          {
            name: "webkit",
            use: {
              browserName: "webkit" as const,
              launchOptions: { executablePath: webkit.executablePath() },
              viewport: { width: 390, height: 844 },
              isMobile: true,
              hasTouch: true,
            },
          },
        ]
      : []),
  ],
  webServer: {
    command: "node tests/local-server.mjs",
    url: baseURL,
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 4000 },
  },
});
