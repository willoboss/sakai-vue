import { defineStore } from 'pinia';
import Cookies from 'js-cookie';
import { authApi } from '@/api/auth';
import { readSession, saveSession, clearSession, expiresAt } from '@/api/session';
export const useAuthStore = defineStore('auth', {
    state: () => ({ token: null, user: null, isAuthenticated: false, expiryTimer: null }),
    getters: {
        getAuth: (state) => state.isAuthenticated,
        getUser: (state) => state.user,
        getMenus: (state) => state.user?.profile?.menus || [],
        permissions: (state) => state.user?.permissions || [],
        can: (state) => (permission) => !permission || (state.user?.permissions || []).includes(permission),
        home() {
            return this.can('DASHBOARD_READ') && this.can('AUDIT_READ') ? '/dashboard' : '/account';
        }
    },
    actions: {
        checkAuth() {
            const session = readSession();
            this.token = session?.token || null;
            this.user = session?.user || null;
            this.isAuthenticated = !!session;
            clearTimeout(this.expiryTimer);
            if (session)
                this.expiryTimer = setTimeout(
                    () => {
                        this.clear();
                        window.dispatchEvent(new Event('session-expired'));
                    },
                    Math.min(expiresAt(session.token) - Date.now(), 2147483647)
                );
            return this.isAuthenticated;
        },
        async login(credentials, remember = false) {
            const session = await authApi.login(credentials);
            saveSession(session, remember);
            this.checkAuth();
            ['token', 'user', 'menus', 'isAuthenticated'].forEach((key) => Cookies.remove(key));
        },
        clear() {
            clearTimeout(this.expiryTimer);
            clearSession();
            this.token = null;
            this.user = null;
            this.isAuthenticated = false;
        },
        async logout() {
            try {
                await authApi.logout();
            } finally {
                this.clear();
            }
        }
    }
});
