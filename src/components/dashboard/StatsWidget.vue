<script setup>
import { computed } from 'vue';
const props = defineProps({ data: Object });
const stats = computed(() => [
    { label: 'Utilisateurs', value: props.data.users.total, note: 'Comptes non supprimés', icon: 'pi-users', color: 'bg-blue-100 dark:bg-blue-400/10 text-blue-500' },
    { label: 'Utilisateurs actifs', value: props.data.users.active, note: 'Comptes actifs', icon: 'pi-user-plus', color: 'bg-orange-100 dark:bg-orange-400/10 text-orange-500' },
    { label: 'Utilisateurs inactifs', value: props.data.users.inactive, note: 'Autres statuts', icon: 'pi-user-minus', color: 'bg-cyan-100 dark:bg-cyan-400/10 text-cyan-500' },
    { label: 'Connexions réussies', value: props.data.connections24h.success, note: 'Sur les dernières 24 heures', icon: 'pi-sign-in', color: 'bg-purple-100 dark:bg-purple-400/10 text-purple-500' }
]);
</script>
<template>
    <div v-for="stat in stats" :key="stat.label" class="col-span-12 lg:col-span-6 xl:col-span-3">
        <div class="card mb-0">
            <div class="flex justify-between mb-4">
                <div>
                    <span class="block text-muted-color font-medium mb-4">{{ stat.label }}</span>
                    <div class="text-surface-900 dark:text-surface-0 font-medium text-xl">{{ stat.value }}</div>
                </div>
                <div class="flex items-center justify-center rounded-border" :class="stat.color" style="width: 2.5rem; height: 2.5rem"><i :class="['pi', stat.icon, '!text-xl']"></i></div>
            </div>
            <span class="text-muted-color">{{ stat.note }}</span>
        </div>
    </div>
</template>
