import { api } from './client';
const encoded = (id) => encodeURIComponent(id);
const data = (request) => request.then((response) => response.data);
const crud = (path, listPath = path) => ({
    list: (params, signal) => data(api.get(listPath, { params, signal })),
    create: (body) => data(api.post(path, body)),
    update: (id, body) => data(api.put(`${path}/${encoded(id)}`, body)),
    remove: (id) => data(api.delete(`${path}/${encoded(id)}`))
});
export const resources = {
    users: {
        ...crud('/admin/users'),
        create: (body) => data(api.post('/backoffice/users/create', body)),
        update: (id, body) => data(api.put(`/backoffice/users/update/${id}`, body)),
        remove: (id) => data(api.delete(`/backoffice/users/delete/${id}`)),
        approve: (user) => data(api.post(`/backoffice/users/${encoded(user.email)}/validate`)),
        bulkDelete: (userIds) => data(api.post('/backoffice/users/bulk-delete', { userIds })),
        bulkApprove: (userIds) => data(api.post('/backoffice/users/bulk-validate', { userIds })),
        state: (user, body) => data(api.put(`/admin/users/${encoded(user.email)}/status`, null, { params: body })),
        history: (user) => data(api.get(`/admin/users/${user.id}/history`)),
        assign: (user, roleIds) => data(api.put(`/admin/users/${user.id}/roles`, { roleIds }))
    },
    roles: crud('/roles'),
    permissions: { list: (params, signal) => data(api.get('/permissions', { params, signal })) },
    parameters: { ...crud('/parameters'), value: (key, body) => data(api.put(`/parameters/${encoded(key)}/value`, body)) },
    categories: crud('/parameter-categories'),
    profiles: crud('/profiles', '/profiles/page'),
    menus: crud('/menus', '/menus/page'),
    notifications: {
        list: (params, signal) => data(api.get('/notifications', { params, signal })),
        create: (body) => data(api.post('/notifications', body)),
        read: (id) => data(api.put(`/notifications/${id}/read`))
    },
    files: {
        list: (params, signal) => data(api.get('/files', { params, signal })),
        create: (file) => {
            const form = new FormData();
            form.append('file', file);
            return data(api.post('/files', form));
        },
        remove: (id) => data(api.delete(`/files/${encoded(id)}`)),
        download: (id) => api.get(`/files/${encoded(id)}`, { responseType: 'blob' })
    },
    audit: { list: (params, signal) => data(api.get('/audit', { params, signal })) }
};
export const dashboardApi = () => data(api.get('/admin/dashboard'));
