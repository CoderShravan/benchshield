import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 60000,
  expect: { timeout: 10000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:8080",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node tools/agentify/scripts/serve_site.mjs sites/benchshield --port 8080 --open-as 127.0.0.1",
      url: "http://127.0.0.1:8080/",
      reuseExistingServer: true,
      timeout: 30000,
    },
    {
      command: "node tools/agentify/scripts/serve_site.mjs sites/ehs-pickup --port 8081 --open-as localhost",
      url: "http://localhost:8081/",
      reuseExistingServer: true,
      timeout: 30000,
    },
  ],
});
