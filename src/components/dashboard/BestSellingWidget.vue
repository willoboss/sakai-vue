<script setup>
defineProps({ modules: Object, uptime: Number });
</script>
<template>
    <div class="card">
        <div class="font-semibold text-xl mb-4">État du système</div>
        <p>Serveur démarré depuis {{ Math.floor(uptime / 60000) }} minute(s).</p>
        <Message v-if="!Object.keys(modules || {}).length" severity="secondary">Aucun indicateur métier supplémentaire n’est fourni.</Message>
        <div v-for="(metrics, name) in modules" :key="name" class="mt-4">
            <h5>{{ name }}</h5>
            <ul>
                <li v-for="(value, key) in metrics" :key="key">{{ key }} : {{ value }}</li>
            </ul>
        </div>
    </div>
</template>
