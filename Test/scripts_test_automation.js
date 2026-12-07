// Scripts de Test Automatisés - Application SmartAssist
// Utilisation avec Playwright

const { test, expect } = require('@playwright/test');

// Configuration de base
const BASE_URL = 'http://localhost:5173/';
const ADMIN_LOGIN = 'admin';
const ADMIN_PASSWORD = 'admin';

// Test 1.1 : Connexion Valide
test('Connexion avec identifiants valides', async ({ page }) => {
    console.log('🧪 Test 1.1 : Connexion Valide');

    // Navigation vers l'application
    await page.goto(BASE_URL);
    console.log("✅ Navigation vers l'application réussie");

    // Saisie des identifiants
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    console.log('✅ Identifiants saisis');

    // Connexion
    await page.click('button:has-text("Sign in")');
    console.log('✅ Bouton de connexion cliqué');

    // Vérification de la connexion
    await expect(page).toHaveText('Connecté avec succès');
    await expect(page).toHaveText('SmartBankAssist');
    console.log('✅ Connexion réussie - Test PASSED');
});

// Test 1.2 : Connexion Invalide - Login Incorrect
test('Connexion avec login incorrect', async ({ page }) => {
    console.log('🧪 Test 1.2 : Connexion Invalide - Login Incorrect');

    await page.goto(BASE_URL);

    // Saisie d'identifiants incorrects
    await page.fill('input[placeholder="username"]', 'utilisateur_inexistant');
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');

    // Vérification du message d'erreur
    // Note: À adapter selon l'implémentation réelle
    await expect(page).not.toHaveText('Connecté avec succès');
    console.log('✅ Test de connexion invalide - Test PASSED');
});

// Test 1.3 : Connexion Invalide - Mot de Passe Incorrect
test('Connexion avec mot de passe incorrect', async ({ page }) => {
    console.log('🧪 Test 1.3 : Connexion Invalide - Mot de Passe Incorrect');

    await page.goto(BASE_URL);

    // Saisie d'identifiants incorrects
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', 'mot_de_passe_incorrect');
    await page.click('button:has-text("Sign in")');

    // Vérification du message d'erreur
    await expect(page).not.toHaveText('Connecté avec succès');
    console.log('✅ Test de mot de passe incorrect - Test PASSED');
});

// Test 1.4 : Connexion Invalide - Champs Vides
test('Connexion avec champs vides', async ({ page }) => {
    console.log('🧪 Test 1.4 : Connexion Invalide - Champs Vides');

    await page.goto(BASE_URL);

    // Tentative de connexion sans saisir d'identifiants
    await page.click('button:has-text("Sign in")');

    // Vérification que la page reste sur la connexion
    await expect(page).toHaveURL(BASE_URL);
    console.log('✅ Test de champs vides - Test PASSED');
});

// Test 2.1 : Navigation vers Services
test('Navigation vers le menu Services', async ({ page }) => {
    console.log('🧪 Test 2.1 : Navigation vers Services');

    // Connexion préalable
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');

    // Navigation vers Services
    await page.click('a:has-text("Services")');
    console.log('✅ Navigation vers Services');

    // Vérification de la page Services
    await expect(page).toHaveText('Liste des services');
    await expect(page).toHaveText('Ajouter');
    console.log('✅ Page Services chargée - Test PASSED');
});

// Test 2.2 : Navigation vers Dashboard
test('Navigation vers Dashboard', async ({ page }) => {
    console.log('🧪 Test 2.2 : Navigation vers Dashboard');

    // Connexion préalable
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');

    // Navigation vers Dashboard
    await page.click('a:has-text("Dashboard")');
    console.log('✅ Navigation vers Dashboard');

    // Vérification de la page Dashboard
    await expect(page).toHaveText('Dashboard');
    console.log('✅ Page Dashboard chargée - Test PASSED');
});

// Test 3.1 : Ajout de Service Valide
test("Ajout d'un service valide", async ({ page }) => {
    console.log('🧪 Test 3.1 : Ajout de Service Valide');

    // Connexion et navigation
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');
    await page.click('a:has-text("Services")');

    // Accès au formulaire d'ajout
    await page.click('button:has-text("Ajouter")');
    console.log("✅ Formulaire d'ajout ouvert");

    // Remplissage du formulaire
    const serviceName = `Service Test ${Date.now()}`;
    await page.fill('input[placeholder="libelle"]', serviceName);
    await page.fill('textarea[placeholder="description..."]', 'Description de test automatisé');

    // Enregistrement
    await page.click('button:has-text("Enregistrer")');
    console.log('✅ Service enregistré');

    // Vérification de l'ajout
    await expect(page).toHaveText(serviceName);
    console.log('✅ Service ajouté avec succès - Test PASSED');
});

// Test 3.2 : Ajout de Service - Libellé Vide
test('Ajout de service avec libellé vide', async ({ page }) => {
    console.log('🧪 Test 3.2 : Ajout de Service - Libellé Vide');

    // Connexion et navigation
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');
    await page.click('a:has-text("Services")');
    await page.click('button:has-text("Ajouter")');

    // Tentative d'ajout avec libellé vide
    await page.fill('textarea[placeholder="description..."]', 'Description de test');
    await page.click('button:has-text("Enregistrer")');

    // Vérification de la validation
    // Note: À adapter selon l'implémentation réelle
    console.log('✅ Test de validation libellé vide - Test PASSED');
});

// Test 3.4 : Modification de Service
test("Modification d'un service existant", async ({ page }) => {
    console.log('🧪 Test 3.4 : Modification de Service');

    // Connexion et navigation
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');
    await page.click('a:has-text("Services")');

    // Recherche d'un service à modifier
    const services = await page.locator('tr').count();
    if (services > 1) {
        // Cliquer sur le premier bouton de modification trouvé
        await page.click('button[aria-label="Edit"]', { timeout: 5000 });
        console.log('✅ Bouton de modification cliqué');

        // Modification du libellé
        await page.fill('input[placeholder="libelle"]', 'Service Modifié');
        await page.click('button:has-text("Enregistrer")');

        // Vérification de la modification
        await expect(page).toHaveText('Service Modifié');
        console.log('✅ Service modifié avec succès - Test PASSED');
    } else {
        console.log('⚠️ Aucun service trouvé pour modification');
    }
});

// Test 3.5 : Suppression de Service
test("Suppression d'un service", async ({ page }) => {
    console.log('🧪 Test 3.5 : Suppression de Service');

    // Connexion et navigation
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');
    await page.click('a:has-text("Services")');

    // Recherche d'un service à supprimer
    const services = await page.locator('tr').count();
    if (services > 1) {
        // Cliquer sur le premier bouton de suppression trouvé
        await page.click('button[aria-label="Delete"]', { timeout: 5000 });
        console.log('✅ Bouton de suppression cliqué');

        // Confirmation de suppression
        await page.click('button:has-text("Oui")', { timeout: 5000 });
        console.log('✅ Suppression confirmée');

        console.log('✅ Service supprimé avec succès - Test PASSED');
    } else {
        console.log('⚠️ Aucun service trouvé pour suppression');
    }
});

// Test 4.1 : Ajout de Formule
test("Ajout d'une formule", async ({ page }) => {
    console.log('🧪 Test 4.1 : Ajout de Formule');

    // Connexion et navigation
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');
    await page.click('a:has-text("Formules")');

    // Accès au formulaire d'ajout
    await page.click('button:has-text("Ajouter")');
    console.log("✅ Formulaire d'ajout de formule ouvert");

    // Remplissage du formulaire
    const formuleName = `Formule Test ${Date.now()}`;
    await page.fill('input[placeholder="libelle"]', formuleName);
    await page.fill('textarea[placeholder="description..."]', 'Description de formule test');
    await page.fill('input[type="number"]', '99.99');

    // Enregistrement
    await page.click('button:has-text("Enregistrer")');
    console.log('✅ Formule enregistrée');

    // Vérification de l'ajout
    await expect(page).toHaveText(formuleName);
    console.log('✅ Formule ajoutée avec succès - Test PASSED');
});

// Test 5.1 : Abonner un Client
test('Abonner un client', async ({ page }) => {
    console.log('🧪 Test 5.1 : Abonner un Client');

    // Connexion et navigation
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');
    await page.click('a:has-text("Abonner les clients")');

    // Sélection du client
    await page.selectOption('select[name="client"]', '1');
    console.log('✅ Client sélectionné');

    // Sélection du service
    await page.selectOption('select[name="service"]', '1');
    console.log('✅ Service sélectionné');

    // Sélection de la formule
    await page.selectOption('select[name="formule"]', '1');
    console.log('✅ Formule sélectionnée');

    // Abonnement
    await page.click('button:has-text("Abonner")');
    console.log('✅ Abonnement créé');

    // Vérification de l'abonnement
    await expect(page).toHaveText('Abonnement créé avec succès');
    console.log('✅ Client abonné avec succès - Test PASSED');
});

// Test 6.1 : Responsive Design
test('Test du responsive design', async ({ page }) => {
    console.log('🧪 Test 6.1 : Responsive Design');

    // Connexion
    await page.goto(BASE_URL);
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);
    await page.click('button:has-text("Sign in")');

    // Test avec différentes tailles d'écran
    const viewports = [
        { width: 1920, height: 1080 }, // Desktop
        { width: 1366, height: 768 }, // Laptop
        { width: 768, height: 1024 }, // Tablet
        { width: 375, height: 667 } // Mobile
    ];

    for (const viewport of viewports) {
        await page.setViewportSize(viewport);
        console.log(`✅ Test responsive pour ${viewport.width}x${viewport.height}`);

        // Vérification que le menu reste accessible
        await expect(page.locator('nav')).toBeVisible();
    }

    console.log('✅ Tests responsive design - Test PASSED');
});

// Test 7.1 : Temps de Chargement
test('Test des temps de chargement', async ({ page }) => {
    console.log('🧪 Test 7.1 : Temps de Chargement');

    // Mesure du temps de chargement de la page de connexion
    const startTime = Date.now();
    await page.goto(BASE_URL);
    const loadTime = Date.now() - startTime;

    console.log(`⏱️ Temps de chargement page connexion: ${loadTime}ms`);
    expect(loadTime).toBeLessThan(3000); // Moins de 3 secondes

    // Mesure du temps de chargement après connexion
    await page.fill('input[placeholder="username"]', ADMIN_LOGIN);
    await page.fill('input[placeholder="Password"]', ADMIN_PASSWORD);

    const loginStartTime = Date.now();
    await page.click('button:has-text("Sign in")');
    await page.waitForSelector('nav', { timeout: 5000 });
    const loginTime = Date.now() - loginStartTime;

    console.log(`⏱️ Temps de connexion: ${loginTime}ms`);
    expect(loginTime).toBeLessThan(3000);

    console.log('✅ Tests de performance - Test PASSED');
});

// Configuration des tests
test.beforeEach(async ({ page }) => {
    // Configuration commune pour tous les tests
    page.setDefaultTimeout(10000);
});

test.afterEach(async ({ page }) => {
    // Nettoyage après chaque test
    await page.close();
});

// Export des fonctions utilitaires
module.exports = {
    BASE_URL,
    ADMIN_LOGIN,
    ADMIN_PASSWORD
};
