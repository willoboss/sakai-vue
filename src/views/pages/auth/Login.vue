<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import FloatingConfigurator from '@/components/FloatingConfigurator.vue';
import { useAuthStore } from '@/stores/auth';
import { useApiFeedback } from '@/composables/useApiFeedback';
const router = useRouter(),
    route = useRoute(),
    authStore = useAuthStore(),
    feedback = useApiFeedback();
const checked = ref(false),
    isLoading = ref(false),
    errorMessage = ref('');
const user = ref({ identifier: '', password: '' });
async function handleLogin() {
    if (isLoading.value) return;
    isLoading.value = true;
    errorMessage.value = '';
    try {
        const identifier = user.value.identifier.trim();
        await authStore.login({ [identifier.includes('@') ? 'email' : 'login']: identifier, password: user.value.password }, checked.value);
        user.value.password = '';
        const destination = route.query.redirect;
        await router.replace(typeof destination === 'string' && destination.startsWith('/') && !destination.startsWith('//') && router.resolve(destination).meta.requiresAuth ? destination : authStore.home);
        feedback.success('Connexion réussie.');
    } catch (e) {
        errorMessage.value = feedback.failure(e).message;
    } finally {
        isLoading.value = false;
    }
}
</script>
<template>
    <FloatingConfigurator />
    <div class="bg-surface-50 dark:bg-surface-950 flex items-center justify-center min-h-screen min-w-[100vw] overflow-hidden">
        <div class="flex flex-col items-center justify-center">
            <div style="border-radius: 56px; padding: 0.3rem; background: linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)">
                <Message v-if="errorMessage" severity="error">{{ errorMessage }}</Message>
                <form @submit.prevent="handleLogin">
                    <div class="w-full bg-surface-0 dark:bg-surface-900 py-20 px-8 sm:px-20" style="border-radius: 53px">
                        <div class="text-center mb-8">
                            <svg viewBox="0 0 54 40" fill="none" xmlns="http://www.w3.org/2000/svg" class="mb-8 w-16 shrink-0 mx-auto"></svg>
                            <div class="text-surface-900 dark:text-surface-0 text-3xl font-medium mb-4">Welcome to SmartBankAssist!</div>
                            <span class="text-muted-color font-medium">Sign in to continue</span>
                        </div>

                        <div>
                            <label for="identifier" class="block text-surface-900 dark:text-surface-0 text-xl font-medium mb-2">Login or Email</label>
                            <InputText id="identifier" type="text" autocomplete="username" placeholder="Username or Email" class="w-full md:w-[30rem] mb-8" v-model="user.identifier" required />

                            <label for="password1" class="block text-surface-900 dark:text-surface-0 font-medium text-xl mb-2">Password</label>
                            <Password inputId="password1" autocomplete="current-password" v-model="user.password" placeholder="Password" :toggleMask="true" class="mb-4" fluid :feedback="false" required></Password>

                            <div class="flex items-center justify-between mt-2 mb-8 gap-8">
                                <div class="flex items-center">
                                    <Checkbox v-model="checked" id="rememberme1" binary class="mr-2"></Checkbox>
                                    <label for="rememberme1">Remember me</label>
                                </div>
                                <router-link to="/auth/forgot-password" class="font-medium no-underline ml-2 text-right cursor-pointer text-primary">Mot de passe oublié ?</router-link>
                            </div>

                            <Button type="submit" class="mr-2 mb-2 w-full" label="Sign in" :loading="isLoading" /><router-link to="/auth/register" class="block text-center text-primary mt-4">Créer un compte</router-link>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<style scoped>
.pi-eye,
.pi-eye-slash {
    transform: scale(1.6);
    margin-right: 1rem;
}
</style>
