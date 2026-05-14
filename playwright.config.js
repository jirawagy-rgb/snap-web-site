const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'e2e',
  reporter: [['list'], ['html']],
  use: {
    baseURL: 'http://127.0.0.1:8080',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'chromium-390',
      use: { browserName: 'chromium', viewport: { width: 390, height: 844 } }
    },
    {
      name: 'chromium-768',
      use: { browserName: 'chromium', viewport: { width: 768, height: 1024 } }
    },
    {
      name: 'chromium-1280',
      use: { browserName: 'chromium', viewport: { width: 1280, height: 900 } }
    }
  ],
  ...(process.env.E2E_NO_SERVER
    ? {}
    : {
        webServer: {
          command: 'npm run serve:e2e',
          url: 'http://127.0.0.1:8080',
          reuseExistingServer: !process.env.CI
        }
      })
});
