<script setup>
import { useLayout } from '@/layout/composables/layout';
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const { layoutState, setActiveMenuItem, toggleMenu } = useLayout();
const props = defineProps({
    item: { type: Object, default: () => ({}) },
    index: { type: Number, default: 0 },
    parentItemKey: { type: String, default: '' }
});
const itemKey = computed(() => (props.parentItemKey ? `${props.parentItemKey}-${props.index}` : String(props.index)));
const submenuId = computed(() => `navigation-submenu-${itemKey.value}`);
const isActiveMenu = computed(() => {
    const active = layoutState.activeMenuItem || '';
    return active === itemKey.value || active.startsWith(`${itemKey.value}-`);
});

// Open the ancestors of the current page, including on reload or browser Back.
watch(
    () => [route.path, props.item.to, itemKey.value],
    () => {
        if (props.item.to === route.path) setActiveMenuItem(itemKey.value);
    },
    { immediate: true }
);

function itemClick(event) {
    const item = props.item;
    if (item.disabled) {
        event.preventDefault();
        return;
    }
    if (!item.items && (item.to || item.url) && (layoutState.staticMenuMobileActive || layoutState.overlayMenuActive)) toggleMenu();
    if (item.command) item.command({ originalEvent: event, item });
    setActiveMenuItem(item.items && isActiveMenu.value ? props.parentItemKey : itemKey.value);
}
</script>

<template>
    <li v-if="item.visible !== false" :class="{ 'active-menuitem': isActiveMenu }">
        <button v-if="item.items" type="button" :class="item.class" :disabled="item.disabled" :aria-expanded="isActiveMenu" :aria-controls="submenuId" @click="itemClick">
            <i :class="item.icon" class="layout-menuitem-icon" aria-hidden="true"></i>
            <span class="layout-menuitem-text">{{ item.label }}</span>
            <i class="pi pi-fw pi-angle-down layout-submenu-toggler" aria-hidden="true"></i>
        </button>
        <router-link v-else-if="item.to" :to="item.to" :class="[item.class, { 'active-route': route.path === item.to }]" :aria-disabled="item.disabled || undefined" @click="itemClick">
            <i :class="item.icon" class="layout-menuitem-icon" aria-hidden="true"></i>
            <span class="layout-menuitem-text">{{ item.label }}</span>
        </router-link>
        <a v-else :href="item.url" :class="item.class" :target="item.target" @click="itemClick">
            <i :class="item.icon" class="layout-menuitem-icon" aria-hidden="true"></i>
            <span class="layout-menuitem-text">{{ item.label }}</span>
        </a>
        <Transition v-if="item.items" name="layout-submenu">
            <ul v-show="isActiveMenu" :id="submenuId" class="layout-submenu">
                <app-menu-item v-for="(child, i) in item.items" :key="child.to || child.label" :index="i" :item="child" :parent-item-key="itemKey" />
            </ul>
        </Transition>
    </li>
</template>
