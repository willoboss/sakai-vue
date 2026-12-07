const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
    testDir: './tests/integration',
    globalSetup: './tests/integration/wait-for-services.cjs',
    timeout: 90000,
    expect: { timeout: 10000 },
    fullyParallel: false,
    workers: 1,
    reporter: [['list'], ['html', { outputFolder: 'playwright-report/integration', open: 'never' }]],
    use: { actionTimeout: 15000, baseURL: process.env.E2E_BASE_URL || 'http://localhost:5173', channel: process.env.E2E_BROWSER || 'msedge', headless: true, viewport: { width: 1440, height: 1000 }, screenshot: 'only-on-failure', trace: 'off' }
});
