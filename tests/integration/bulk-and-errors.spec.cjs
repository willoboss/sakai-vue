const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const runtimeFile = path.resolve(__dirname, '../../.integration-runtime/runtime.json');
const runtime = fs.existsSync(runtimeFile) ? JSON.parse(fs.readFileSync(runtimeFile, 'utf8').replace(/^\uFEFF/, '')) : {};
const admin = { email: process.env.E2E_ADMIN_EMAIL || runtime.adminEmail, password: process.env.E2E_ADMIN_PASSWORD || runtime.adminPassword };
const reviewer = { email: process.env.E2E_REVIEWER_EMAIL || runtime.reviewerEmail, password: process.env.E2E_REVIEWER_PASSWORD || runtime.reviewerPassword };
const api = process.env.E2E_API_URL || 'http://localhost:18090/api/v1';
async function login(page, credentials) {
    await page.goto('/auth/login');
    await page.locator('#identifier').fill(credentials.email);
    await page.locator('#password1').fill(credentials.password);
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
}
test('validation et suppression groupées, suppression de rôle et erreur de conflit', async ({ page, request }) => {
    test.skip(!admin.email || !reviewer.email, 'Requires two administrators in a disposable environment.');
    const suffix = Date.now().toString();
    const prefix = 'bulk-' + suffix;
    const auth = await request.post(api + '/auth/authenticate', { data: admin });
    expect(auth.ok()).toBeTruthy();
    const session = await auth.json();
    for (let i = 0; i < 2; i++) {
        const password = 'BulkPassword!' + suffix + 'Aa';
        const response = await request.post(api + '/backoffice/users/create', {
            headers: { Authorization: 'Bearer ' + session.token },
            data: { firstname: 'Bulk', lastname: 'Integration', login: prefix + i, email: prefix + i + '@example.invalid', phone: suffix + i, profile: 'CUSTOMERS', password, confirmationPassword: password }
        });
        expect(response.ok()).toBeTruthy();
    }
    await login(page, reviewer);
    await page.goto('/validate-users');
    await page.getByRole('searchbox', { name: 'Recherche', exact: true }).fill(prefix);
    await page.getByRole('button', { name: 'Rechercher', exact: true }).click();
    await expect(page.getByRole('cell', { name: 'PENDING_APPROVAL', exact: true })).toHaveCount(2);
    await page.locator('thead input[type=checkbox]').check();
    await page.getByRole('button', { name: 'Valider la sélection', exact: true }).click();
    const approval = page.waitForResponse((r) => r.url().endsWith('/bulk-validate'));
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    expect((await approval).status()).toBe(200);
    await expect(page.getByText('Aucune donnée disponible.', { exact: true })).toBeVisible();
    await page.locator('.p-splitbutton-dropdown').click();
    await page.getByRole('menuitem', { name: 'Déconnexion' }).click();
    await expect(page).toHaveURL(/auth\/login/);
    await login(page, admin);
    await page.goto('/listing-users');
    await page.getByRole('searchbox', { name: 'Recherche', exact: true }).fill(prefix);
    await page.getByRole('button', { name: 'Rechercher', exact: true }).click();
    await expect(page.getByRole('cell', { name: 'ACTIVE', exact: true })).toHaveCount(2);
    await page.locator('thead input[type=checkbox]').check();
    await page.getByRole('button', { name: 'Supprimer la sélection', exact: true }).click();
    const deletion = page.waitForResponse((r) => r.url().endsWith('/bulk-delete'));
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    expect((await deletion).status()).toBe(200);
    await expect(page.getByText('Aucune donnée disponible.', { exact: true })).toBeVisible();
    await page.goto('/roles');
    const role = 'DELETE_' + suffix;
    async function createRole() {
        await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
        await page.locator('#field-code').fill(role);
        const response = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().endsWith('/roles'));
        await page.getByRole('button', { name: 'Sauvegarder', exact: true }).click();
        return response;
    }
    expect((await createRole()).status()).toBe(201);
    await expect(page.getByRole('dialog')).toBeHidden();
    expect((await createRole()).status()).toBe(409);
    await expect(page.getByRole('dialog').locator('.p-message-error')).toBeVisible();
    await page.getByRole('button', { name: 'Annuler', exact: true }).click();
    await page.getByRole('searchbox', { name: 'Recherche', exact: true }).fill(role);
    await page.getByRole('button', { name: 'Rechercher', exact: true }).click();
    await page.getByRole('row').filter({ hasText: role }).getByRole('button', { name: 'Supprimer', exact: true }).click();
    const removed = page.waitForResponse((r) => r.request().method() === 'DELETE');
    await page.getByRole('button', { name: 'Confirmer', exact: true }).click();
    expect((await removed).status()).toBe(204);
});
