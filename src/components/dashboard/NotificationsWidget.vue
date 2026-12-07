<script setup>
defineProps({ notifications: Array, error: String });
</script>
<template>
    <div class="card">
        <div class="flex items-center justify-between mb-6">
            <div class="font-semibold text-xl">Notifications</div>
            <Button as="router-link" to="/notifications" label="Voir tout" text />
        </div>
        <Message v-if="error" severity="error">{{ error }}</Message>
        <p v-else-if="!notifications.length" class="text-muted-color">Aucune notification.</p>
        <ul v-else class="p-0 m-0 list-none">
            <li v-for="notification in notifications" :key="notification.id" class="flex items-start py-4 border-b border-surface">
                <i class="pi pi-inbox text-primary mr-4 mt-1"></i>
                <div>
                    <span class="font-medium">{{ notification.title }}</span>
                    <p class="text-muted-color whitespace-pre-wrap">{{ notification.body }}</p>
                    <small>{{ notification.createdAt }}</small>
                </div>
            </li>
        </ul>
    </div>
</template>
