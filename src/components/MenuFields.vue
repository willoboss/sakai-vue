<script setup>
const props = defineProps({ modelValue: { type: Array, default: () => [] }, nested: Boolean });
const emit = defineEmits(['update:modelValue']);
function update(index, key, value) {
    emit(
        'update:modelValue',
        props.modelValue.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
}
function add() {
    emit('update:modelValue', [...props.modelValue, { label: '', icon: 'pi pi-fw pi-angle-right', to: '', ...(props.nested ? {} : { items: [] }) }]);
}
function remove(index) {
    emit(
        'update:modelValue',
        props.modelValue.filter((_, i) => i !== index)
    );
}
</script>
<template>
    <div class="flex flex-col gap-4">
        <div v-for="(item, index) in modelValue" :key="index" class="border border-surface rounded-border p-4 flex flex-col gap-3">
            <InputText :modelValue="item.label" @update:modelValue="update(index, 'label', $event)" placeholder="Libellé" aria-label="Libellé de la rubrique" required fluid />
            <InputText :modelValue="item.icon" @update:modelValue="update(index, 'icon', $event)" placeholder="Icône (pi pi-fw pi-home)" aria-label="Icône" fluid />
            <InputText :modelValue="item.to" @update:modelValue="update(index, 'to', $event)" placeholder="Chemin (ex. /dashboard)" aria-label="Chemin" pattern="/[^\\]*" fluid />
            <MenuFields v-if="!nested" :modelValue="item.items || []" @update:modelValue="update(index, 'items', $event)" nested />
            <Button label="Retirer la rubrique" icon="pi pi-trash" severity="danger" text @click="remove(index)" />
        </div>
        <Button :label="nested ? 'Ajouter une sous-rubrique' : 'Ajouter une rubrique'" icon="pi pi-plus" severity="secondary" @click="add" />
    </div>
</template>
