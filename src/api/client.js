import axios from 'axios';
import { readSession, clearSession } from './session';
const origin = (import.meta.env.VITE_API_URL || 'http://localhost:8090').replace(/\/$/, '');
export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || `${origin}/api/v1`, timeout: 30000 });
api.interceptors.request.use((config) => {
    if (!config.public) {
        const session = readSession();
        if (session) config.headers.Authorization = `Bearer ${session.token}`;
    }
    return config;
});
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && !error.config?.public) {
            const current = readSession();
            // Ignore a late response belonging to a previous session.
            if (!current || error.config?.headers?.Authorization === `Bearer ${current.token}`) {
                clearSession();
                window.dispatchEvent(new Event('session-expired'));
            }
        }
        return Promise.reject(error);
    }
);
export function apiError(error) {
    const data = error.response?.data;
    const messages = {
        400: 'Vérifiez les données saisies.',
        401: 'Session expirée ou identifiants incorrects.',
        403: 'Vous ne disposez pas des droits nécessaires.',
        404: 'Élément introuvable.',
        409: 'Cette opération entre en conflit avec les données existantes.',
        413: 'Le fichier est trop volumineux.',
        422: 'Vérifiez les données saisies.',
        500: 'Le serveur a rencontré une erreur.',
        503: 'Le service est temporairement indisponible.'
    };
    return {
        message: data?.message || messages[error.response?.status] || (error.response ? 'Impossible de terminer cette opération.' : 'Impossible de joindre le serveur. Vérifiez votre connexion.'),
        fields: data?.validationErrors || Object.fromEntries((data?.errors || []).map((item) => [item.field, item.message]))
    };
}
