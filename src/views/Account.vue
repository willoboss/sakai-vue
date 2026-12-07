<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { authApi } from '@/api/auth';
import { useApiFeedback } from '@/composables/useApiFeedback';
import ResourceFields from '@/components/ResourceFields.vue';
const auth = useAuthStore(),
    feedback = useApiFeedback(),
    router = useRouter();
const form = ref({}),
    busy = ref(false),
    errors = ref({});
const fields = [
    { key: 'currentPassword', label: 'Mot de passe actuel', type: 'password', required: true },
    { key: 'newPassword', label: 'Nouveau mot de passe', type: 'password', required: true },
    { key: 'confirmation', label: 'Confirmer le nouveau mot de passe', type: 'password', required: true }
];
async function submit() {
    errors.value = {};
    if (form.value.newPassword !== form.value.confirmation) {
        errors.value.confirmation = 'Les mots de passe ne correspondent pas.';
        return;
    }
    busy.value = true;
    try {
        await authApi.changePassword({ currentPassword: form.value.currentPassword, newPassword: form.value.newPassword });
        auth.clear();
        feedback.success('Mot de passe modifié. Veuillez vous reconnecter.');
        await router.replace('/auth/login');
    } catch (e) {
        errors.value = feedback.failure(e).fields;
    } finally {
        busy.value = false;
    }
}
</script>
<template>
    <div class="grid grid-cols-12 gap-8">
        <div class="col-span-12 lg:col-span-6">
            <div class="card">
                <h4>Mon compte</h4>
                <p>{{ auth.user?.firstname }} {{ auth.user?.lastname }}</p>
                <p>{{ auth.user?.email }}</p>
                <p>Login : {{ auth.user?.login }}</p>
                <p>Profil : {{ auth.user?.profile?.libelleProfile || 'Aucun' }}</p>
                <div class="flex flex-wrap gap-2"><Tag v-for="permission in auth.permissions" :key="permission" :value="permission" severity="secondary" /></div>
            </div>
        </div>
        <div class="col-span-12 lg:col-span-6">
            <form class="card" @submit.prevent="submit">
                <h4>Changer mon mot de passe</h4>
                <ResourceFields :fields="fields" :model="form" :errors="errors" :busy="busy" /><Button type="submit" label="Modifier le mot de passe" :loading="busy" class="mt-6" />
            </form>
        </div>
    </div>
</template>
