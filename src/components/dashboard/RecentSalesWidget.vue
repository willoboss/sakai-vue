<script setup>
defineProps({ activities: Array });
</script>
<template>
    <div class="card">
        <div class="font-semibold text-xl mb-4">Activités récentes</div>
        <DataTable :value="activities" :rows="5" paginator responsiveLayout="scroll"
            ><template #empty>Aucune activité disponible.</template><Column field="createdAt" header="Date" /><Column field="actor" header="Auteur" /><Column field="action" header="Action" /><Column field="module" header="Module"
        /></DataTable>
    </div>
</template>
