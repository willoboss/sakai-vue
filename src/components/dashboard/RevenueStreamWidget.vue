<script setup>
import { onMounted, ref, watch } from 'vue';
import Chart from 'primevue/chart';
import { useLayout } from '@/layout/composables/layout';
const props = defineProps({ connections: Object });
const { getPrimary, getSurface, isDarkTheme } = useLayout();
const chart = ref(null),
    options = ref(null);
function updateChart() {
    const style = getComputedStyle(document.documentElement);
    const color = style.getPropertyValue('--text-color-secondary');
    const border = style.getPropertyValue('--surface-border');
    chart.value = {
        labels: ['Réussies', 'Échouées'],
        datasets: [
            {
                data: [props.connections.success, props.connections.failed],
                backgroundColor: [style.getPropertyValue('--p-primary-400'), style.getPropertyValue('--p-primary-200')],
                barThickness: 32,
                borderRadius: { topLeft: 8, topRight: 8 },
                borderSkipped: true
            }
        ]
    };
    options.value = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { ticks: { color }, grid: { color: 'transparent', borderColor: 'transparent' } },
            y: { beginAtZero: true, ticks: { color, precision: 0 }, grid: { color: border, borderColor: 'transparent', drawTicks: false } }
        }
    };
}
watch([getPrimary, getSurface, isDarkTheme, () => props.connections], updateChart, { flush: 'post' });
onMounted(updateChart);
</script>
<template>
    <div class="card">
        <div class="font-semibold text-xl mb-4">Connexions sur 24 heures</div>
        <Chart v-if="chart && connections.success + connections.failed > 0" type="bar" :data="chart" :options="options" class="h-80" />
        <Message v-else severity="secondary">Aucune connexion sur cette période.</Message>
        <p class="text-muted-color mt-4">{{ connections.success }} réussie(s) · {{ connections.failed }} échouée(s)</p>
    </div>
</template>
