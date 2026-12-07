// Setup global pour les tests SmartAssist
const { chromium } = require('@playwright/test');

async function globalSetup(config) {
    console.log('🚀 Démarrage du setup global des tests SmartAssist');

    // Vérification que l'application est accessible
    const browser = await chromium.launch();
    const page = await browser.newPage();

    try {
        console.log("🔍 Vérification de l'accessibilité de l'application...");
        await page.goto('http://localhost:5173/');

        // Vérification que la page de connexion est accessible
        await page.waitForSelector('input[placeholder="username"]', { timeout: 10000 });
        console.log('✅ Application accessible et prête pour les tests');

        // Test de connexion rapide pour vérifier les identifiants
        await page.fill('input[placeholder="username"]', 'admin');
        await page.fill('input[placeholder="Password"]', 'admin');
        await page.click('button:has-text("Sign in")');

        // Attendre la connexion
        await page.waitForSelector('nav', { timeout: 10000 });
        console.log('✅ Identifiants de test valides');
    } catch (error) {
        console.error('❌ Erreur lors du setup global:', error.message);
        console.log("⚠️ Assurez-vous que l'application SmartAssist est démarrée sur localhost:5173");
        process.exit(1);
    } finally {
        await browser.close();
    }

    console.log('✅ Setup global terminé avec succès');
}

module.exports = globalSetup;
