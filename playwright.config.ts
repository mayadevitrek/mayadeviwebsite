import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    actionTimeout: 8500,
    baseURL: "http://localhost:4173/mayadeviwebsite/",
    launchOptions: {
      executablePath: process.env.CHROMIUM,
      args: ["--enable-unsafe-swiftshader"],
    },
  },
  webServer: {
    command: "npm run preview",
    url: "http://localhost:4173/mayadeviwebsite/",
    reuseExistingServer: true,
  },
});
