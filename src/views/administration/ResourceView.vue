<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useConfirm } from 'primevue/useconfirm';
import { useAuthStore } from '@/stores/auth';
import { definitions, statuses } from '@/config/resources';
import { resources } from '@/api/resources';
import { usePagedResource } from '@/composables/usePagedResource';
import { useApiFeedback } from '@/composables/useApiFeedback';
import ResourceFields from '@/components/ResourceFields.vue';

const props = defineProps({ resource: { type: String, required: true }, pending: Boolean });
const definition = definitions[props.resource];
const service = resources[props.resource];
const auth = useAuthStore(),
    feedback = useApiFeedback(),
    confirm = useConfirm();
const { rows, total, loading, error, query, load, page, sort, search } = usePagedResource(props.resource, { sort: definition.sort, ...(props.pending ? { status: 'PENDING_APPROVAL' } : {}) });
const table = ref(),
    selected = ref([]),
    dialog = ref(false),
    busy = ref(false),
    errors = ref({}),
    formError = ref(''),
    form = ref({}),
    original = ref(null),
    mode = ref('edit'),
    detail = ref(null),
    detailVisible = ref(false);
watch(query, () => {
    selected.value = [];
});
const createPermission = definition.createPermission || (definition.prefix && definition.prefix + '_CREATE');
const updatePermission = definition.prefix && definition.prefix + '_UPDATE';
const deletePermission = definition.deletePermission || (definition.prefix && definition.prefix + '_DELETE');
const canCreate = computed(() => !!service.create && auth.can(createPermission));
const canUpdate = (row) => !!service.update && auth.can(updatePermission) && !row.system && !row.deletedAt && !(props.resource === 'users' && row.id === auth.user?.id);
const canDelete = (row) =>
    !!service.remove && auth.can(deletePermission) && !row.system && !row.deletedAt && !(props.resource === 'users' && row.id === auth.user?.id) && !(props.resource === 'files' && row.ownerId !== auth.user?.id && !auth.can('FILE_DELETE_ALL'));
const stateOptions = computed(() => (original.value?.status === 'ACTIVE' ? ['DISABLED', 'LOCKED', 'SUSPENDED'] : ['ACTIVE']));
const extraFields = computed(() => {
    if (mode.value === 'value')
        return [
            { key: 'newValue', label: 'Nouvelle valeur', required: true, type: original.value?.sensitive ? 'password' : 'textarea', max: 16000 },
            { key: 'reason', label: 'Motif', type: 'textarea', required: true, max: 255 }
        ];
    if (mode.value === 'state')
        return [
            { key: 'newStatus', label: 'Nouveau statut', type: 'select', options: stateOptions.value, required: true },
            { key: 'reason', label: 'Motif', type: 'textarea', required: true, max: 255 }
        ];
    if (mode.value === 'roles') return [{ key: 'roleIds', label: 'Rôles personnalisés à attribuer', type: 'remote', resource: 'roles', optionLabel: 'code', optionValue: 'id', multiple: true, excludeSystem: true, permission: 'ROLE_READ' }];
    return definition.fields.map((field) =>
        field.key === 'defaultValue' && original.value?.sensitive ? { ...field, type: 'password', required: true, hint: 'La valeur actuelle est masquée. Saisissez explicitement une nouvelle valeur par défaut.' } : field
    );
});
const dialogTitle = computed(() => ({ value: 'Modifier la valeur', state: 'Changer le statut', roles: 'Remplacer les rôles personnalisés', edit: original.value ? 'Modifier' : 'Ajouter' })[mode.value]);
function display(value) {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
    if (Array.isArray(value)) return value.map((item) => (typeof item === 'object' ? item.label || item.code : item)).join(', ') || '—';
    return String(value);
}
function open(row = null, action = 'edit') {
    original.value = row;
    mode.value = action;
    errors.value = {};
    formError.value = '';
    if (action === 'value') form.value = { newValue: row.sensitive ? '' : row.value, reason: '' };
    else if (action === 'state') form.value = { newStatus: row.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE', reason: '' };
    else if (action === 'roles') form.value = { roleIds: [] };
    else {
        form.value = Object.fromEntries(definition.fields.map((field) => [field.key, row?.[field.key] ?? structuredClone(field.default ?? '')]));
        if (props.resource === 'profiles') form.value.menuIds = (row?.menus || []).map((menu) => menu.menuId);
        if (props.resource === 'parameters' && row?.sensitive) form.value.defaultValue = '';
        if (props.resource === 'users') {
            form.value.password = '';
            form.value.confirmationPassword = '';
        }
        form.value = JSON.parse(JSON.stringify(form.value));
    }
    dialog.value = true;
}
async function save() {
    if (busy.value) return;
    errors.value = {};
    formError.value = '';
    for (const field of extraFields.value) {
        const value = form.value[field.key];
        if ((field.required || (!original.value && field.createRequired)) && (value === '' || value === null || value === undefined)) errors.value[field.key] = 'Ce champ est obligatoire.';
    }
    if (props.resource === 'users' && mode.value === 'edit' && form.value.password !== form.value.confirmationPassword) errors.value.confirmationPassword = 'Les mots de passe ne correspondent pas.';
    if (Object.keys(errors.value).length) return;
    busy.value = true;
    try {
        const body = { ...form.value };
        if (mode.value === 'value') await service.value(original.value.code, body);
        else if (mode.value === 'state') await service.state(original.value, body);
        else if (mode.value === 'roles') await service.assign(original.value, body.roleIds);
        else {
            if (props.resource === 'users' && !body.password) {
                delete body.password;
                delete body.confirmationPassword;
            }
            if (props.resource === 'users' && !body.profile) body.profile = null;
            if (props.resource === 'menus') body.items = body.items.map(({ label, icon, to, items }) => ({ label, icon, to, items: (items || []).map(({ label, icon, to }) => ({ label, icon, to })) }));
            if (props.resource === 'files') await service.create(body.file);
            else if (original.value) await service.update(original.value[definition.key], body);
            else await service.create(body);
        }
        dialog.value = false;
        form.value = {};
        feedback.success(props.resource === 'users' ? 'Opération effectuée. Une validation indépendante peut être nécessaire.' : undefined);
        await refresh();
    } catch (e) {
        const result = feedback.failure(e);
        errors.value = result.fields;
        formError.value = result.message;
    } finally {
        busy.value = false;
    }
}
async function refresh() {
    selected.value = [];
    await load();
}
function ask(message, operation) {
    confirm.require({
        message,
        header: 'Confirmation',
        icon: 'pi pi-exclamation-triangle',
        rejectLabel: 'Annuler',
        acceptLabel: 'Confirmer',
        accept: async () => {
            busy.value = true;
            try {
                await operation();
                feedback.success();
                await refresh();
            } catch (e) {
                feedback.failure(e);
            } finally {
                busy.value = false;
            }
        }
    });
}
function remove(row) {
    ask('Confirmer la suppression de cet élément ?', () => service.remove(row[definition.key]));
}
function approve(row) {
    ask('Valider cet utilisateur ? Le serveur vérifie que vous êtes un valideur indépendant.', () => service.approve(row));
}
function bulk(action) {
    const ids = selected.value.map((row) => row.id);
    ask(`Confirmer cette opération pour ${ids.length} utilisateur(s) ?`, () => service[action](ids));
}
async function history(row) {
    try {
        detail.value = (await service.history(row)).map((entry) => ({ ...entry, oldStatus: entry.oldStatus?.code, newStatus: entry.newStatus?.code }));
        detailVisible.value = true;
    } catch (e) {
        feedback.failure(e);
    }
}
async function markRead(row) {
    busy.value = true;
    try {
        await service.read(row.id);
        await refresh();
        feedback.success('Notification marquée comme lue.');
    } catch (e) {
        feedback.failure(e);
    } finally {
        busy.value = false;
    }
}
async function download(row) {
    busy.value = true;
    try {
        const response = await service.download(row.id);
        const url = URL.createObjectURL(response.data);
        const link = document.createElement('a');
        link.href = url;
        link.download = row.name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
        if (e.response?.data instanceof Blob) {
            try {
                e.response.data = JSON.parse(await e.response.data.text());
            } catch {
                /* Fall back to status. */
            }
        }
        feedback.failure(e);
    } finally {
        busy.value = false;
    }
}
onMounted(load);
</script>

<template>
    <div>
        <div class="card">
            <Toolbar class="mb-6">
                <template #start>
                    <Button v-if="canCreate && !pending" label="Ajouter" icon="pi pi-plus" severity="secondary" class="mr-2" :disabled="busy" @click="open()" />
                    <Button
                        v-if="resource === 'users' && auth.can('USER_DELETE')"
                        label="Supprimer la sélection"
                        icon="pi pi-trash"
                        severity="secondary"
                        class="mr-2"
                        :disabled="busy || !selected.length || selected.some((row) => !canDelete(row))"
                        @click="bulk('bulkDelete')"
                    />
                    <Button
                        v-if="resource === 'users' && auth.can('USER_APPROVE')"
                        label="Valider la sélection"
                        icon="pi pi-check"
                        severity="secondary"
                        :disabled="busy || !selected.length || selected.some((row) => row.status !== 'PENDING_APPROVAL' || row.id === auth.user?.id)"
                        @click="bulk('bulkApprove')"
                    />
                </template>
                <template #end>
                    <Button label="Actualiser" icon="pi pi-refresh" text :loading="loading" @click="refresh" />
                    <Button label="Exporter cette page" icon="pi pi-upload" severity="secondary" :disabled="!rows.length" @click="table.exportCSV()" />
                </template>
            </Toolbar>
            <Message v-if="error" severity="error" class="mb-4">{{ error }} <Button label="Réessayer" text @click="refresh" /></Message>
            <form class="flex flex-wrap gap-3 mb-4 items-end" @submit.prevent="search">
                <div v-if="resource === 'users' && !pending"><label for="status-filter" class="block mb-2">Statut</label><Select v-model="query.status" inputId="status-filter" :options="statuses" showClear placeholder="Tous" @change="search" /></div>
                <div v-if="resource === 'users'" class="flex items-center gap-2"><Checkbox v-model="query.includeDeleted" inputId="deleted-filter" binary @change="search" /><label for="deleted-filter">Inclure les supprimés</label></div>
                <template v-if="resource === 'parameters'">
                    <InputText v-model="query.category" placeholder="Code catégorie" aria-label="Code catégorie" />
                    <Select
                        v-model="query.active"
                        :options="[
                            { label: 'Actifs', value: true },
                            { label: 'Inactifs', value: false }
                        ]"
                        optionLabel="label"
                        optionValue="value"
                        showClear
                        placeholder="Tous les états"
                        aria-label="État"
                        @change="search"
                    />
                    <Button type="submit" label="Filtrer" outlined />
                </template>
                <Select
                    v-if="resource === 'notifications'"
                    v-model="query.unread"
                    :options="[
                        { label: 'Non lues', value: true },
                        { label: 'Lues', value: false }
                    ]"
                    optionLabel="label"
                    optionValue="value"
                    showClear
                    placeholder="Toutes les notifications"
                    aria-label="Lecture"
                    @change="search"
                />
                <template v-if="resource === 'audit'">
                    <InputText v-model="query.action" placeholder="Action" aria-label="Action" />
                    <InputText v-model="query.module" placeholder="Module" aria-label="Module" />
                    <InputText v-model="query.userId" type="number" min="1" placeholder="ID utilisateur" aria-label="ID utilisateur" />
                    <div><label for="audit-from" class="block">Du</label><InputText id="audit-from" v-model="query.from" type="datetime-local" /></div>
                    <div><label for="audit-to" class="block">Au</label><InputText id="audit-to" v-model="query.to" type="datetime-local" /></div>
                    <Button type="submit" label="Filtrer" outlined />
                </template>
            </form>
            <DataTable
                ref="table"
                v-model:selection="selected"
                :value="rows"
                :dataKey="definition.key"
                lazy
                paginator
                :loading="loading"
                :rows="query.size"
                :first="query.page * query.size"
                :totalRecords="total"
                :sortField="query.sort?.split(',')[0]"
                :sortOrder="query.sort?.endsWith('asc') ? 1 : -1"
                @page="page"
                @sort="sort"
                :rowsPerPageOptions="[5, 10, 25, 50, 100]"
                scrollable
                scrollHeight="400px"
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate="Affichage de {first} à {last} sur {totalRecords} éléments"
            >
                <template #header>
                    <div class="flex flex-wrap gap-2 items-center justify-between">
                        <h4 class="m-0">{{ pending ? 'Utilisateurs en attente de validation' : definition.title }}</h4>
                        <form class="flex gap-2" @submit.prevent="search">
                            <IconField
                                ><InputIcon><i class="pi pi-search" /></InputIcon><InputText v-model="query.search" placeholder="Recherche..." aria-label="Recherche" type="search"
                            /></IconField>
                            <Button type="submit" label="Rechercher" outlined :disabled="loading" />
                        </form>
                    </div>
                </template>
                <template #empty>{{ error ? 'Les données n’ont pas pu être chargées.' : 'Aucune donnée disponible.' }}</template>
                <Column v-if="resource === 'users' && (auth.can('USER_DELETE') || auth.can('USER_APPROVE'))" selectionMode="multiple" style="width: 3rem" :exportable="false" />
                <Column
                    v-for="column in definition.columns"
                    :key="column.field"
                    :field="column.field"
                    :header="column.header"
                    :sortable="!!column.sort"
                    :sortField="typeof column.sort === 'string' ? column.sort : column.field"
                    style="min-width: 8rem"
                >
                    <template #body="{ data }">
                        <Tag v-if="column.field === 'status'" :value="data.status" :severity="data.status === 'ACTIVE' ? 'success' : data.status === 'PENDING_APPROVAL' ? 'warn' : 'info'" />
                        <span v-else class="whitespace-pre-wrap break-words">{{ display(data[column.field]) }}</span>
                    </template>
                </Column>
                <Column header="Actions" :exportable="false" frozen alignFrozen="right" style="min-width: 10rem">
                    <template #body="{ data }">
                        <div class="flex gap-1">
                            <Button v-if="canUpdate(data)" icon="pi pi-pencil" aria-label="Modifier" title="Modifier" outlined rounded :disabled="busy" @click="open(data)" />
                            <Button v-if="canDelete(data)" icon="pi pi-trash" aria-label="Supprimer" title="Supprimer" severity="danger" outlined rounded :disabled="busy" @click="remove(data)" />
                            <template v-if="resource === 'users' && !data.deletedAt">
                                <Button v-if="auth.can('USER_APPROVE') && data.status === 'PENDING_APPROVAL' && data.id !== auth.user?.id" icon="pi pi-check" aria-label="Valider" title="Valider" rounded text :disabled="busy" @click="approve(data)" />
                                <Button
                                    v-if="auth.can('USER_UPDATE') && ['ACTIVE', 'DISABLED', 'LOCKED', 'SUSPENDED'].includes(data.status) && data.id !== auth.user?.id"
                                    icon="pi pi-lock"
                                    aria-label="Changer le statut"
                                    title="Changer le statut"
                                    text
                                    rounded
                                    :disabled="busy"
                                    @click="open(data, 'state')"
                                />
                                <Button
                                    v-if="auth.can('ROLE_ASSIGN') && auth.can('ROLE_READ') && data.id !== auth.user?.id"
                                    icon="pi pi-shield"
                                    aria-label="Attribuer des rôles"
                                    title="Attribuer des rôles"
                                    text
                                    rounded
                                    :disabled="busy"
                                    @click="open(data, 'roles')"
                                />
                                <Button v-if="auth.can('AUDIT_READ')" icon="pi pi-history" aria-label="Historique" title="Historique" text rounded @click="history(data)" />
                            </template>
                            <Button v-if="resource === 'parameters' && auth.can('PARAMETER_UPDATE')" icon="pi pi-sliders-h" aria-label="Modifier la valeur" title="Modifier la valeur" text rounded :disabled="busy" @click="open(data, 'value')" />
                            <Button v-if="resource === 'notifications' && !data.readAt" icon="pi pi-check" aria-label="Marquer comme lue" title="Marquer comme lue" text rounded :disabled="busy" @click="markRead(data)" />
                            <Button v-if="resource === 'files'" icon="pi pi-download" aria-label="Télécharger" title="Télécharger" text rounded :disabled="busy" @click="download(data)" />
                            <Button
                                v-if="resource === 'audit'"
                                icon="pi pi-eye"
                                aria-label="Détails"
                                text
                                rounded
                                @click="
                                    detail = data;
                                    detailVisible = true;
                                "
                            />
                        </div>
                    </template>
                </Column>
            </DataTable>
        </div>
        <Dialog v-model:visible="dialog" :header="dialogTitle" modal :style="{ width: resource === 'menus' ? '650px' : '450px' }" :breakpoints="{ '640px': '95vw' }" :closable="!busy">
            <form id="resource-form" @submit.prevent="save">
                <Message v-if="mode === 'roles'" severity="warn" class="mb-4"
                    >Cette opération remplace tous les rôles personnalisés. Le rôle standard est conservé. Les rôles actuels ne sont pas exposés par le serveur ; une sélection vide les retire tous. Les rôles système ne peuvent pas être
                    attribués.</Message
                >
                <Message v-if="resource === 'users' && mode === 'edit'" severity="info" class="mb-4">La création ou la modification peut nécessiter une validation par un autre administrateur.</Message>
                <Message v-if="formError" severity="error" class="mb-4">{{ formError }}</Message>
                <ResourceFields :key="mode + String(original?.[definition.key])" :fields="extraFields" :model="form" :errors="errors" :editing="!!original" :busy="busy" />
            </form>
            <template #footer
                ><Button
                    label="Annuler"
                    icon="pi pi-times"
                    text
                    :disabled="busy"
                    @click="
                        dialog = false;
                        form = {};
                    " /><Button type="submit" form="resource-form" label="Sauvegarder" icon="pi pi-check" :loading="busy"
            /></template>
        </Dialog>
        <Dialog v-model:visible="detailVisible" header="Détails" modal :style="{ width: '750px' }" :breakpoints="{ '768px': '95vw' }">
            <DataTable v-if="Array.isArray(detail)" :value="detail" paginator :rows="10">
                <template #empty>Aucun historique disponible.</template>
                <Column field="changeDate" header="Date" /><Column field="oldStatus" header="Ancien statut" /><Column field="newStatus" header="Nouveau statut" /><Column field="changedBy" header="Auteur" /><Column field="reason" header="Motif" />
            </DataTable>
            <dl v-else class="flex flex-col gap-3">
                <div v-for="(value, key) in detail" :key="key">
                    <dt class="font-bold">{{ key }}</dt>
                    <dd class="whitespace-pre-wrap break-words">{{ display(value) }}</dd>
                </div>
            </dl>
        </Dialog>
    </div>
</template>
