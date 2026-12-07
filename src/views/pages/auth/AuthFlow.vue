<script setup>
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import FloatingConfigurator from '@/components/FloatingConfigurator.vue';
import ResourceFields from '@/components/ResourceFields.vue';
import { authApi } from '@/api/auth';
import { useApiFeedback } from '@/composables/useApiFeedback';
const props = defineProps({ mode: String });
const route = useRoute(),
    feedback = useApiFeedback();
const busy = ref(false),
    form = ref({}),
    errors = ref({}),
    message = ref(''),
    errorMessage = ref('');
const titles = { register: 'Créer un compte', forgot: 'Mot de passe oublié', reset: 'Réinitialiser le mot de passe', setPassword: 'Définir le mot de passe', resend: 'Renvoyer le lien de vérification' };
const fields = computed(() => {
    if (props.mode === 'register')
        return [
            { key: 'lastname', label: 'Nom', type: 'text', required: true },
            { key: 'firstname', label: 'Prénoms', type: 'text', required: true },
            { key: 'email', label: 'Email', type: 'email', required: true },
            { key: 'phone', label: 'Téléphone', type: 'text', required: true }
        ];
    if (['reset', 'setPassword'].includes(props.mode))
        return [
            { key: 'password', label: 'Nouveau mot de passe', type: 'password', required: true },
            { key: 'confirmPassword', label: 'Confirmer le mot de passe', type: 'password', required: true }
        ];
    return [{ key: 'email', label: 'Email', type: 'email', required: true }];
});
async function submit() {
    errors.value = {};
    errorMessage.value = '';
    message.value = '';
    let body = { ...form.value };
    if (['reset', 'setPassword'].includes(props.mode)) {
        if (!route.query.token) {
            errorMessage.value = 'Lien incomplet. Utilisez le lien reçu par email.';
            return;
        }
        if (body.password !== body.confirmPassword) {
            errors.value.confirmPassword = 'Les mots de passe ne correspondent pas.';
            return;
        }
        body = { token: route.query.token, confirmPassword: body.confirmPassword, [props.mode === 'reset' ? 'newPassword' : 'password']: body.password };
    }
    busy.value = true;
    try {
        message.value = await authApi[props.mode](body);
        form.value = {};
        feedback.success(message.value);
    } catch (e) {
        const error = feedback.failure(e);
        errors.value = { ...error.fields, password: error.fields.password || error.fields.newPassword };
        errorMessage.value = error.message;
    } finally {
        busy.value = false;
    }
}
</script>
<template>
    <FloatingConfigurator />
    <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
        <div class="flex flex-col items-center justify-center">
            <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
                <form @submit.prevent="submit" class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
                    <div class="text-center mb-8">
                        <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">SmartBankAssist</div>
                        <span class="text-muted-color font-medium">{{ titles[mode] }}</span>
                    </div>
                    <div class="w-full md:w-[30rem]">
                        <Message v-if="message" severity="success" class="mb-4">{{ message }}</Message>
                        <Message v-if="errorMessage" severity="error" class="mb-4">{{ errorMessage }}</Message>
                        <ResourceFields :fields="fields" :model="form" :errors="errors" :busy="busy" />
                        <Button type="submit" label="Envoyer" :loading="busy" class="mt-8 w-full" />
                        <router-link to="/auth/login" class="block text-primary mt-6 text-center">Retour à la connexion</router-link>
                        <router-link v-if="mode === 'register'" to="/auth/resend-verification" class="block text-primary mt-4 text-center">Renvoyer le lien de vérification</router-link>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>
