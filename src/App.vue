<script setup>
import { onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useApiFeedback } from '@/composables/useApiFeedback';
const auth = useAuthStore(),
    router = useRouter(),
    feedback = useApiFeedback();
function expired() {
    auth.clear();
    if (router.currentRoute.value.meta.requiresAuth) {
        feedback.failure({ response: { status: 401 } });
        router.replace({ path: '/auth/login', query: { redirect: router.currentRoute.value.fullPath } });
    }
}
function sync() {
    if (!auth.checkAuth() && router.currentRoute.value.meta.requiresAuth) expired();
}
onMounted(() => {
    window.addEventListener('session-expired', expired);
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
});
onBeforeUnmount(() => {
    window.removeEventListener('session-expired', expired);
    window.removeEventListener('storage', sync);
    window.removeEventListener('focus', sync);
});
</script>
<template><router-view :key="$route.path" /><Toast /><ConfirmDialog /></template>
