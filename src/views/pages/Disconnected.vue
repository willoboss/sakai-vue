<script setup>
import { useRoute } from 'vue-router';
const route = useRoute();
</script>
<template>
    <div class="card">
        <h4>{{ route.meta.title || 'Fonctionnalité non connectée' }}</h4>
        <Message severity="info">Ce module n’est pas encore disponible dans BaseBackend. Aucune donnée n’est chargée ou enregistrée depuis cet écran.</Message>
    </div>
</template>
