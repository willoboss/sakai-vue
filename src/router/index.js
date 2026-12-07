import AppLayout from '@/layout/AppLayout.vue';
import { useAuthStore } from '@/stores/auth';
import { navigation } from '@/config/resources';
import { createRouter, createWebHistory } from 'vue-router';
const adminResources = { '/roles': 'roles', '/permissions': 'permissions', '/menus': 'menus', '/parameters': 'parameters', '/parameter-categories': 'categories', '/files': 'files', '/audit': 'audit', '/notifications': 'notifications' };
const connected = Object.entries(adminResources).map(([path, resource]) => ({
    path,
    component: () => import('@/views/administration/ResourceView.vue'),
    props: { resource },
    meta: { permissions: navigation.find((item) => item.to === path).permissions }
}));
const disconnected = [
    '/services',
    '/formulas',
    '/add-subscriptions',
    '/listing-subscriptions',
    '/listing-validation-subscriptions',
    '/listing-activation-subscriptions',
    '/listing-desactivation-subscriptions',
    '/listing-termination-subscriptions'
].map((path) => ({ path, component: () => import('@/views/pages/Disconnected.vue'), meta: { disconnected: true, title: path.includes('subscriptions') ? 'Abonnements' : path === '/services' ? 'Services' : 'Formules' } }));
const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            component: AppLayout,
            meta: { requiresAuth: true },
            children: [
                { path: '', redirect: () => useAuthStore().home },
                { path: '/dashboard', name: 'dashboard', component: () => import('@/views/Dashboard.vue'), meta: { permissions: ['DASHBOARD_READ', 'AUDIT_READ'] } },
                { path: '/account', component: () => import('@/views/Account.vue') },
                { path: '/profiles', component: () => import('@/views/Profiles.vue'), meta: { permissions: ['ROLE_READ'] } },
                { path: '/listing-users', alias: '/users/listing-users', component: () => import('@/views/users/Listing.vue'), meta: { permissions: ['USER_READ'] } },
                { path: '/add-users', component: () => import('@/views/users/AddUsers.vue'), meta: { permissions: ['USER_READ', 'USER_CREATE'] } },
                { path: '/validate-users', component: () => import('@/views/users/ValidationUser.vue'), meta: { permissions: ['USER_READ', 'USER_APPROVE'] } },
                ...connected,
                ...disconnected,
                {
                    path: '/uikit/formlayout',
                    name: 'formlayout',
                    component: () => import('@/views/uikit/FormLayout.vue')
                },
                {
                    path: '/uikit/input',
                    name: 'input',
                    component: () => import('@/views/uikit/InputDoc.vue')
                },
                {
                    path: '/uikit/button',
                    name: 'button',
                    component: () => import('@/views/uikit/ButtonDoc.vue')
                },
                {
                    path: '/uikit/table',
                    name: 'table',
                    component: () => import('@/views/uikit/TableDoc.vue')
                },
                {
                    path: '/uikit/list',
                    name: 'list',
                    component: () => import('@/views/uikit/ListDoc.vue')
                },
                {
                    path: '/uikit/tree',
                    name: 'tree',
                    component: () => import('@/views/uikit/TreeDoc.vue')
                },
                {
                    path: '/uikit/panel',
                    name: 'panel',
                    component: () => import('@/views/uikit/PanelsDoc.vue')
                },

                {
                    path: '/uikit/overlay',
                    name: 'overlay',
                    component: () => import('@/views/uikit/OverlayDoc.vue')
                },
                {
                    path: '/uikit/media',
                    name: 'media',
                    component: () => import('@/views/uikit/MediaDoc.vue')
                },
                {
                    path: '/uikit/message',
                    name: 'message',
                    component: () => import('@/views/uikit/MessagesDoc.vue')
                },
                {
                    path: '/uikit/file',
                    name: 'file',
                    component: () => import('@/views/uikit/FileDoc.vue')
                },
                {
                    path: '/uikit/menu',
                    name: 'menu',
                    component: () => import('@/views/uikit/MenuDoc.vue')
                },
                {
                    path: '/uikit/charts',
                    name: 'charts',
                    component: () => import('@/views/uikit/ChartDoc.vue')
                },
                {
                    path: '/uikit/misc',
                    name: 'misc',
                    component: () => import('@/views/uikit/MiscDoc.vue')
                },
                {
                    path: '/uikit/timeline',
                    name: 'timeline',
                    component: () => import('@/views/uikit/TimelineDoc.vue')
                },
                {
                    path: '/pages/empty',
                    name: 'empty',
                    component: () => import('@/views/pages/Empty.vue')
                },
                {
                    path: '/pages/crud',
                    name: 'crud',
                    component: () => import('@/views/pages/Crud.vue')
                },
                {
                    path: '/documentation',
                    name: 'documentation',
                    component: () => import('@/views/pages/Documentation.vue')
                }
            ]
        },
        { path: '/landing', component: () => import('@/views/pages/Landing.vue') },
        { path: '/auth/login', name: 'login', component: () => import('@/views/pages/auth/Login.vue') },
        { path: '/auth/access', component: () => import('@/views/pages/auth/Access.vue') },
        { path: '/auth/error', component: () => import('@/views/pages/auth/Error.vue') },
        { path: '/auth/register', component: () => import('@/views/pages/auth/Register.vue') },
        ...Object.entries({ 'forgot-password': 'forgot', 'reset-password': 'reset', 'set-password': 'setPassword', 'resend-verification': 'resend' }).map(([path, mode]) => ({
            path: '/auth/' + path,
            component: () => import('@/views/pages/auth/AuthFlow.vue'),
            props: { mode }
        })),
        { path: '/:pathMatch(.*)*', name: 'notfound', component: () => import('@/views/pages/NotFound.vue') }
    ]
});
router.beforeEach((to) => {
    const auth = useAuthStore();
    auth.checkAuth();
    if (to.meta.requiresAuth && !auth.isAuthenticated) return { path: '/auth/login', query: { redirect: to.fullPath } };
    if (to.meta.permissions && !to.meta.permissions.every(auth.can)) return '/auth/access';
    if (to.path === '/auth/login' && auth.isAuthenticated) return auth.home;
});
export default router;
