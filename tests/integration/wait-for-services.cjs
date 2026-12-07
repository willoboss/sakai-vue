const { request } = require('@playwright/test');
module.exports = async function waitForServices() {
    const api = process.env.E2E_API_URL || 'http://localhost:18090/api/v1';
    const health = api.replace(/\/api\/v1\/?$/, '') + '/actuator/health';
    const frontend = process.env.E2E_BASE_URL || 'http://localhost:5173';
    const client = await request.newContext({ timeout: 3000 });
    try {
        for (const url of [health, frontend]) {
            const deadline = Date.now() + 90000;
            let ready = false;
            while (Date.now() < deadline) {
                try {
                    const response = await client.get(url);
                    if (response.ok()) {
                        ready = true;
                        break;
                    }
                } catch {
                    /* The local service may still be starting. */
                }
                await new Promise((resolve) => setTimeout(resolve, 1000));
            }
            if (!ready) throw new Error('Integration service not ready: ' + url);
        }
    } finally {
        await client.dispose();
    }
};
