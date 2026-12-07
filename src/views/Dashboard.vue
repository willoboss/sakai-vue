<script setup>
import BestSellingWidget from '@/components/dashboard/BestSellingWidget.vue';
import NotificationsWidget from '@/components/dashboard/NotificationsWidget.vue';
import RecentSalesWidget from '@/components/dashboard/RecentSalesWidget.vue';
import RevenueStreamWidget from '@/components/dashboard/RevenueStreamWidget.vue';
import StatsWidget from '@/components/dashboard/StatsWidget.vue';
import { useDashboard } from '@/composables/useDashboard';
const { data, notifications, notificationError, loading, error, load } = useDashboard();
</script>
<template>
    <div class="flex justify-between items-center mb-6">
        <h4 class="m-0">Tableau de bord</h4>
        <Button label="Actualiser" icon="pi pi-refresh" text :loading="loading" @click="load" />
    </div>
    <ProgressBar v-if="loading" mode="indeterminate" style="height: 4px" class="mb-6" />
    <Message v-if="error" severity="error" class="mb-6">{{ error }}</Message>
    <div v-if="data" class="grid grid-cols-12 gap-8">
        <StatsWidget :data="data" />
        <div class="col-span-12 xl:col-span-6"><RecentSalesWidget :activities="data.recentActivities" /><BestSellingWidget :modules="data.modules" :uptime="data.system.uptimeMs" /></div>
        <div class="col-span-12 xl:col-span-6"><RevenueStreamWidget :connections="data.connections24h" /><NotificationsWidget :notifications="notifications" :error="notificationError" /></div>
    </div>
</template>
