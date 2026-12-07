// Configuration Playwright pour les tests SmartAssist
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './',
    testMatch: '**/scripts_test_automation.js',

    // Configuration des timeouts
    timeout: 30000,
    expect: {
        timeout: 5000
    },

    // Configuration des navigateurs
    projects: [
        {
            name: 'chromium',
            use: {
                ...devices['Desktop Chrome'],
                viewport: { width: 1280, height: 720 },
                screenshot: 'only-on-failure',
                video: 'retain-on-failure'
            }
        },
        {
            name: 'firefox',
            use: {
                ...devices['Desktop Firefox'],
                viewport: { width: 1280, height: 720 }
            }
        },
        {
            name: 'webkit',
            use: {
                ...devices['Desktop Safari'],
                viewport: { width: 1280, height: 720 }
            }
        },
        // Tests mobiles
        {
            name: 'Mobile Chrome',
            use: { ...devices['Pixel 5'] }
        },
        {
            name: 'Mobile Safari',
            use: { ...devices['iPhone 12'] }
        }
    ],

    // Configuration des rapports
    reporter: [
        ['html', { outputFolder: 'test-results/html' }],
        ['json', { outputFile: 'test-results/results.json' }],
        ['junit', { outputFile: 'test-results/results.xml' }],
        ['list'] // Affichage console
    ],

    // Configuration des captures d'écran et vidéos
    use: {
        // Base URL pour tous les tests
        baseURL: 'http://localhost:5173',

        // Captures d'écran automatiques
        screenshot: 'only-on-failure',

        // Enregistrement vidéo
        video: 'retain-on-failure',

        // Traces pour le débogage
        trace: 'retain-on-failure'
    },

    // Configuration des workers
    workers: process.env.CI ? 1 : undefined,

    // Configuration des retry
    retries: process.env.CI ? 2 : 0,

    // Configuration des dossiers
    outputDir: 'test-results/',

    // Configuration des variables d'environnement
    env: {
        BASE_URL: 'http://localhost:5173',
        ADMIN_LOGIN: 'admin',
        ADMIN_PASSWORD: 'admin'
    },

    // Configuration des hooks globaux
    globalSetup: require.resolve('./global-setup.js'),
    globalTeardown: require.resolve('./global-teardown.js')
});
