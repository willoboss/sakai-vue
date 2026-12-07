import { api } from './client';
const publicPost = (path, data, config = {}) => api.post(`/auth/${path}`, data, { ...config, public: true }).then((r) => r.data);
export const authApi = {
    login: (data) => publicPost('authenticate', data),
    register: (data) => publicPost('register', data),
    forgot: (data) => publicPost('forgot-password', data),
    reset: (data) => publicPost('reset-password', data),
    setPassword: (data) => publicPost('set-password', data),
    resend: (data) => publicPost('resend-verification', null, { params: { email: data.email } }),
    logout: () => api.post('/auth/logout'),
    changePassword: (data) => api.post('/auth/change-password', data)
};
