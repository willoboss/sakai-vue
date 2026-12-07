const KEY = 'basebackend.session';
export function expiresAt(token) {
    try {
        return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000 || 0;
    } catch {
        return 0;
    }
}
export function readSession() {
    try {
        const session = JSON.parse(sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || 'null');
        if (session?.user && expiresAt(session.token) > Date.now()) return session;
    } catch {
        /* Discard damaged sessions. */
    }
    clearSession();
    return null;
}
export function clearSession() {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
}
export function saveSession(session, remember) {
    clearSession();
    (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(session));
}
