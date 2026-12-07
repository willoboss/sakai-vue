const { test, expect } = require('@playwright/test');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const runtimeFile = path.resolve(__dirname, '../../.integration-runtime/runtime.json');
const runtime = fs.existsSync(runtimeFile) ? JSON.parse(fs.readFileSync(runtimeFile, 'utf8').replace(/^\uFEFF/, '')) : {};
const database = process.env.E2E_DB_NAME || runtime.database;
const psql = process.env.E2E_PSQL || 'C:/Program Files/PostgreSQL/17/bin/psql.exe';
function linkFromOutbox(email) {
    const body = execFileSync(
        psql,
        [
            '-h',
            process.env.E2E_DB_HOST || '127.0.0.1',
            '-p',
            process.env.E2E_DB_PORT || '55439',
            '-U',
            process.env.E2E_DB_USER || 'backendtest',
            '-d',
            database,
            '-At',
            '-c',
            "select body from mail_outbox where recipient='" + email.replace(/'/g, "''") + "' order by id desc limit 1"
        ],
        { encoding: 'utf8' }
    );
    const match = body.match(/https?:\/\/[^"<>\s]+token=[a-f0-9-]+/);
    if (!match) throw new Error('Verification/reset link missing from the local outbox.');
    return match[0];
}
test('inscription, renvoi, vérification email, mot de passe initial, changement et réinitialisation', async ({ page, request }) => {
    test.skip(!database || !fs.existsSync(psql), 'Requires read access to the disposable PostgreSQL mail outbox (no external mail sent).');
    const suffix = Date.now().toString();
    const email = 'lifecycle-' + suffix + '@example.invalid';
    const firstPassword = 'FirstPassword!' + suffix + 'Aa';
    const changedPassword = 'ChangedPassword!' + suffix + 'Aa';
    const resetPassword = 'ResetPassword!' + suffix + 'Aa';
    await page.goto('/auth/register');
    for (const [id, value] of Object.entries({ lastname: 'Lifecycle', firstname: 'Integration', email, phone: String(Date.now()) })) await page.locator('#field-' + id).fill(value);
    await page.getByRole('button', { name: 'Envoyer', exact: true }).click();
    await expect(page.locator('.p-message-success')).toBeVisible();
    await page.goto('/auth/resend-verification');
    await page.locator('#field-email').fill(email);
    await page.getByRole('button', { name: 'Envoyer', exact: true }).click();
    await expect(page.locator('.p-message-success')).toBeVisible();
    await page.goto(linkFromOutbox(email));
    await expect(page).toHaveURL(/auth\/set-password\?token=/);
    await page.locator('#field-password').fill(firstPassword);
    await page.locator('#field-confirmPassword').fill(firstPassword);
    await page.getByRole('button', { name: 'Envoyer', exact: true }).click();
    await expect(page.locator('.p-message-success')).toBeVisible();
    async function login(password) {
        await page.goto('/auth/login');
        await page.locator('#identifier').fill(email);
        await page.locator('#password1').fill(password);
        await page.getByRole('button', { name: 'Sign in', exact: true }).click();
        await expect(page).toHaveURL(/account/);
    }
    await login(firstPassword);
    const previous = await page.evaluate(() => JSON.parse(sessionStorage.getItem('basebackend.session')).token);
    await page.locator('#field-currentPassword').fill(firstPassword);
    await page.locator('#field-newPassword').fill(changedPassword);
    await page.locator('#field-confirmation').fill(changedPassword);
    await page.getByRole('button', { name: 'Modifier le mot de passe', exact: true }).click();
    await expect(page).toHaveURL(/auth\/login/);
    const revoked = await request.get((process.env.E2E_API_URL || 'http://localhost:18090/api/v1') + '/notifications', { headers: { Authorization: 'Bearer ' + previous } });
    expect(revoked.status()).toBe(401);
    await login(changedPassword);
    await page.locator('.p-splitbutton-dropdown').click();
    await page.getByRole('menuitem', { name: 'Déconnexion' }).click();
    await expect(page).toHaveURL(/auth\/login/);
    await page.goto('/auth/forgot-password');
    await page.locator('#field-email').fill(email);
    await page.getByRole('button', { name: 'Envoyer', exact: true }).click();
    await expect(page.locator('.p-message-success')).toBeVisible();
    await page.goto(linkFromOutbox(email));
    await expect(page).toHaveURL(/auth\/reset-password\?token=/);
    await page.locator('#field-password').fill(resetPassword);
    await page.locator('#field-confirmPassword').fill(resetPassword);
    await page.getByRole('button', { name: 'Envoyer', exact: true }).click();
    await expect(page.locator('.p-message-success')).toBeVisible();
    await login(resetPassword);
});
