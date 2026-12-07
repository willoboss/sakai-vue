<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue';
import Select from 'primevue/select';
import MultiSelect from 'primevue/multiselect';
import { resources } from '@/api/resources';
import { apiError } from '@/api/client';
const props = defineProps({ modelValue: { default: null }, resource: String, optionLabel: String, optionValue: String, multiple: Boolean, inputId: String, label: String, disabled: Boolean, invalid: Boolean, excludeSystem: Boolean });
const emit = defineEmits(['update:modelValue']);
const options = ref([]),
    loading = ref(false),
    error = ref(''),
    page = ref(0),
    total = ref(0),
    search = ref('');
let timer,
    request = 0;
const selected = computed(() => (props.multiple ? props.modelValue || [] : props.modelValue === null || props.modelValue === undefined || props.modelValue === '' ? [] : [props.modelValue]));
const choices = computed(() => [...options.value, ...selected.value.filter((value) => !options.value.some((item) => item[props.optionValue] === value)).map((value) => ({ [props.optionValue]: value, [props.optionLabel]: String(value) }))]);
async function load(append = false) {
    const current = ++request;
    loading.value = true;
    error.value = '';
    try {
        const result = await resources[props.resource].list({ page: page.value, size: 30, search: search.value || undefined });
        if (current !== request) return;
        const items = props.excludeSystem ? result.content.filter((item) => !item.system) : result.content;
        options.value = append ? [...options.value, ...items] : items;
        total.value = result.totalElements;
    } catch (e) {
        if (current === request) error.value = apiError(e).message;
    } finally {
        if (current === request) loading.value = false;
    }
}
function filter(event) {
    clearTimeout(timer);
    search.value = event.value;
    page.value = 0;
    timer = setTimeout(() => load(), 250);
}
function more() {
    page.value++;
    load(true);
}
onMounted(() => {
    if (!props.disabled) load();
});
onBeforeUnmount(() => {
    clearTimeout(timer);
    request++;
});
</script>
<template>
    <component
        :is="multiple ? MultiSelect : Select"
        :modelValue="modelValue"
        @update:modelValue="emit('update:modelValue', $event)"
        :options="choices"
        :optionLabel="optionLabel"
        :optionValue="optionValue"
        :inputId="inputId"
        :aria-label="label"
        :disabled="disabled"
        :invalid="invalid"
        :loading="loading"
        filter
        :filterFields="[optionLabel, optionValue]"
        @filter="filter"
        :showClear="!multiple"
        fluid
        placeholder="Sélectionner"
    >
        <template #footer>
            <Button v-if="(page + 1) * 30 < total" label="Charger la suite" text :loading="loading" @click="more" />
            <Message v-if="error" severity="error">{{ error }}</Message>
        </template>
    </component>
    <small v-if="disabled" class="text-muted-color">Les droits de consultation sont nécessaires pour modifier ce choix.</small>
</template>
