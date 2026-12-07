import { ref, onMounted } from 'vue';
import { dashboardApi, resources } from '@/api/resources';
import { apiError } from '@/api/client';
export function useDashboard() {
    const data = ref(null),
        notifications = ref([]),
        notificationError = ref(''),
        loading = ref(false),
        error = ref('');
    async function load() {
        loading.value = true;
        error.value = '';
        notificationError.value = '';
        const results = await Promise.allSettled([dashboardApi(), resources.notifications.list({ page: 0, size: 5 })]);
        if (results[0].status === 'fulfilled') data.value = results[0].value;
        else {
            data.value = null;
            error.value = apiError(results[0].reason).message;
        }
        if (results[1].status === 'fulfilled') notifications.value = results[1].value.content;
        else {
            notifications.value = [];
            notificationError.value = apiError(results[1].reason).message;
        }
        loading.value = false;
    }
    onMounted(load);
    return { data, notifications, notificationError, loading, error, load };
}
