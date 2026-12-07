import { ref, reactive, onBeforeUnmount } from 'vue';
import { resources } from '@/api/resources';
import { apiError } from '@/api/client';
export function usePagedResource(resource, initial = {}) {
    const rows = ref([]),
        total = ref(0),
        loading = ref(false),
        error = ref('');
    const query = reactive({ page: 0, size: 10, search: '', ...initial });
    let controller;
    async function load() {
        controller?.abort();
        const request = new AbortController();
        controller = request;
        loading.value = true;
        error.value = '';
        try {
            const params = Object.fromEntries(Object.entries(query).filter(([, value]) => value !== '' && value !== null && value !== undefined));
            const result = await resources[resource].list(params, request.signal);
            if (request.signal.aborted) return;
            rows.value = result.content;
            total.value = result.totalElements;
            if (!rows.value.length && query.page > 0) {
                query.page = Math.max(0, result.totalPages - 1);
                await load();
            }
        } catch (e) {
            if (!request.signal.aborted) {
                rows.value = [];
                total.value = 0;
                error.value = apiError(e).message;
            }
        } finally {
            if (controller === request) loading.value = false;
        }
    }
    function page(event) {
        query.page = event.page;
        query.size = event.rows;
        return load();
    }
    function sort(event) {
        query.sort = event.sortOrder ? `${event.sortField},${event.sortOrder === 1 ? 'asc' : 'desc'}` : initial.sort;
        query.page = 0;
        return load();
    }
    function search() {
        query.page = 0;
        return load();
    }
    onBeforeUnmount(() => controller?.abort());
    return { rows, total, loading, error, query, load, page, sort, search };
}
