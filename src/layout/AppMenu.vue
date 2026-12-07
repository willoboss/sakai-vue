<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { navigationGroups } from '@/config/resources';
import AppMenuItem from './AppMenuItem.vue';
const auth = useAuthStore(),
    router = useRouter();
function filterMenu(item) {
    const children = (item.items || []).map(filterMenu).filter(Boolean);
    if (children.length) return { label: item.label, icon: item.icon || 'pi pi-fw pi-bars', items: children };
    if (!item.to || typeof item.to !== 'string' || !item.to.startsWith('/') || item.to.startsWith('//')) return null;
    const route = router.resolve(item.to);
    if (!route.meta.requiresAuth || route.meta.disconnected || route.name === 'notfound' || !(route.meta.permissions || []).every(auth.can)) return null;
    return { label: item.label, icon: item.icon || 'pi pi-fw pi-angle-right', to: item.to };
}
const model = computed(() => {
    const assigned = auth.getMenus.map(filterMenu).filter(Boolean);
    const known = new Set();
    function collect(items) {
        items.forEach((item) => {
            if (item.to) known.add(item.to);
            collect(item.items || []);
        });
    }
    collect(assigned);
    function filterCore(item) {
        if (item.items) {
            const items = item.items.map(filterCore).filter(Boolean);
            return items.length ? { ...item, items } : null;
        }
        return item.permissions.every(auth.can) && !known.has(item.to) ? item : null;
    }
    return [...navigationGroups.map(filterCore).filter(Boolean), ...assigned];
});
</script>
<template>
    <nav aria-label="Navigation principale">
        <ul class="layout-menu">
            <app-menu-item v-for="(item, i) in model" :key="item.to || item.label" :item="item" :index="i" />
        </ul>
    </nav>
</template>
