import { useToast } from 'primevue/usetoast';
import { apiError } from '@/api/client';
export function useApiFeedback() {
    const toast = useToast();
    return {
        success(detail = 'Opération effectuée.') {
            toast.add({ severity: 'success', summary: 'Succès', detail, life: 4000 });
        },
        failure(error) {
            const result = apiError(error);
            toast.add({ severity: 'error', summary: 'Erreur', detail: result.message, life: 7000 });
            return result;
        }
    };
}
