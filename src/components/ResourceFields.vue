<script setup>
/* eslint vue/no-mutating-props: ["error", { "shallowOnly": true }] */
import RemoteSelect from './RemoteSelect.vue';
import MenuFields from './MenuFields.vue';
import { useAuthStore } from '@/stores/auth';
defineProps({ fields: Array, model: Object, errors: Object, editing: Boolean, busy: Boolean });
const auth = useAuthStore();
</script>
<template>
    <div class="flex flex-col gap-4 mt-2">
        <div v-for="field in fields" :key="field.key">
            <label :for="'field-' + field.key" class="block font-bold mb-2">{{ field.label }}<span v-if="field.required || (!editing && field.createRequired)"> *</span></label>
            <RemoteSelect
                v-if="field.type === 'remote'"
                v-model="model[field.key]"
                :resource="field.resource"
                :label="field.label"
                :optionLabel="field.optionLabel"
                :optionValue="field.optionValue"
                :multiple="field.multiple"
                :excludeSystem="field.excludeSystem"
                :inputId="'field-' + field.key"
                :disabled="busy || !auth.can(field.permission)"
                :invalid="!!errors[field.key]"
            />
            <Select
                v-else-if="field.type === 'select'"
                v-model="model[field.key]"
                :options="field.options"
                :aria-label="field.label"
                :inputId="'field-' + field.key"
                :disabled="busy || (editing && field.immutable)"
                :invalid="!!errors[field.key]"
                fluid
            />
            <ToggleSwitch v-else-if="field.type === 'boolean'" v-model="model[field.key]" :inputId="'field-' + field.key" :disabled="busy" />
            <Textarea v-else-if="field.type === 'textarea'" v-model="model[field.key]" :id="'field-' + field.key" :maxlength="field.max || 16000" :required="field.required" :invalid="!!errors[field.key]" :disabled="busy" rows="3" fluid />
            <MenuFields v-else-if="field.type === 'menu'" v-model="model[field.key]" />
            <input v-else-if="field.type === 'file'" :id="'field-' + field.key" type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" :disabled="busy" required @change="model[field.key] = $event.target.files[0]" />
            <InputText
                v-else
                v-model="model[field.key]"
                :id="'field-' + field.key"
                :type="field.type"
                :required="field.required || (!editing && field.createRequired)"
                :pattern="field.pattern"
                :maxlength="field.max || (field.type === 'password' ? 72 : 255)"
                :disabled="busy || (editing && field.immutable)"
                :invalid="!!errors[field.key]"
                :autocomplete="field.type === 'password' ? 'new-password' : 'off'"
                fluid
            />
            <small v-if="field.hint" class="block text-muted-color mt-1">{{ field.hint }}</small>
            <small v-if="errors[field.key]" class="block text-red-500" role="alert">{{ errors[field.key] }}</small>
        </div>
    </div>
</template>
