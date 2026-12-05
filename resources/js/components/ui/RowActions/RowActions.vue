<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, provide, ref, useSlots } from 'vue';
import { EllipsisVertical } from 'lucide-vue-next';
import { useI18n } from 'vue-i18n';
import { cn } from '@/lib/utils';
import { Button } from '../Button';
import DropdownMenuItem from '../DropdownMenu/DropdownMenuItem.vue';
import DropdownMenuSeparator from '../DropdownMenu/DropdownMenuSeparator.vue';
import type { RowActionItem } from './types';

/**
 * Tombol ⋮ untuk kolom aksi per baris (DataTable, list, kartu).
 *
 *   <RowActions :items="[
 *       { label: 'Detail', icon: Eye, onClick: () => openDetail(row) },
 *       { label: 'Ubah', icon: Pencil, onClick: () => openEdit(row), show: can('update', 'user-management') },
 *       { label: 'Hapus', icon: Trash2, variant: 'destructive', onClick: () => hapus(row) },
 *   ]" />
 *
 * Menu di-teleport ke <body> dengan posisi `fixed`, jadi tidak terpotong oleh
 * `overflow-x-auto` milik tabel. Item destructive otomatis dipisah separator.
 * Item custom bisa ditaruh di slot default (pakai `DropdownMenuItem`).
 */
const props = withDefaults(
    defineProps<{
        items?: RowActionItem[];
        /** Label aksesibel untuk tombol ⋮. Default: `common.actions`. */
        label?: string;
        class?: string;
    }>(),
    { items: () => [], label: undefined, class: undefined },
);

const slots = useSlots();
const { t } = useI18n();

const visibleItems = computed(() => props.items.filter((item) => item.show !== false));
const hasContent = computed(() => visibleItems.value.length > 0 || !!slots.default);

/** Separator sebelum item destructive pertama, kalau ada item biasa di atasnya. */
const separatorIndex = computed(() => {
    const idx = visibleItems.value.findIndex((item) => item.variant === 'destructive');
    return idx > 0 && visibleItems.value.slice(0, idx).some((item) => item.variant !== 'destructive') ? idx : -1;
});

const open = ref(false);
const triggerRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const position = ref({ top: 0, left: 0 });

const GAP = 4;
const EDGE = 8;

function menuItems(): HTMLElement[] {
    return Array.from(menuRef.value?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? []);
}

function place(): void {
    const trigger = triggerRef.value;
    const menu = menuRef.value;
    if (!trigger || !menu) return;

    const rect = trigger.getBoundingClientRect();
    // offsetWidth/Height tidak terpengaruh transform scale dari transisi masuk.
    const width = menu.offsetWidth;
    const height = menu.offsetHeight;

    const left = Math.min(Math.max(rect.right - width, EDGE), window.innerWidth - width - EDGE);
    const fitsBelow = rect.bottom + GAP + height <= window.innerHeight - EDGE;
    const top = fitsBelow ? rect.bottom + GAP : Math.max(rect.top - GAP - height, EDGE);

    position.value = { top, left };
}

async function openMenu(focusFirst: boolean): Promise<void> {
    open.value = true;
    addListeners();
    await nextTick();
    place();
    if (focusFirst) menuItems()[0]?.focus();
}

function close(returnFocus = false): void {
    if (!open.value) return;
    open.value = false;
    removeListeners();
    if (returnFocus) triggerRef.value?.querySelector('button')?.focus();
}

function onTriggerClick(e: MouseEvent): void {
    // detail === 0 → klik dari keyboard (Enter/Space): fokus langsung ke item pertama.
    if (open.value) close();
    else void openMenu(e.detail === 0);
}

function onTriggerKeydown(e: KeyboardEvent): void {
    if (e.key === 'ArrowDown' && !open.value) {
        e.preventDefault();
        void openMenu(true);
    }
}

function onMenuKeydown(e: KeyboardEvent): void {
    const items = menuItems();
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLElement);

    switch (e.key) {
        case 'ArrowDown':
            e.preventDefault();
            items[(current + 1) % items.length]?.focus();
            break;
        case 'ArrowUp':
            e.preventDefault();
            items[(current - 1 + items.length) % items.length]?.focus();
            break;
        case 'Home':
            e.preventDefault();
            items[0]?.focus();
            break;
        case 'End':
            e.preventDefault();
            items[items.length - 1]?.focus();
            break;
        case 'Tab':
            close();
            break;
    }
}

function onDocMousedown(e: MouseEvent): void {
    const target = e.target as Node;
    if (triggerRef.value?.contains(target) || menuRef.value?.contains(target)) return;
    close();
}

function onDocKeydown(e: KeyboardEvent): void {
    if (e.key === 'Escape') close(true);
}

function onViewportChange(e: Event): void {
    // Menu `fixed` tidak ikut scroll — tutup saja daripada melayang di tempat yang salah.
    if (e.type === 'scroll' && menuRef.value?.contains(e.target as Node)) return;
    close();
}

function addListeners(): void {
    document.addEventListener('mousedown', onDocMousedown);
    document.addEventListener('keydown', onDocKeydown);
    window.addEventListener('scroll', onViewportChange, true);
    window.addEventListener('resize', onViewportChange);
}

function removeListeners(): void {
    document.removeEventListener('mousedown', onDocMousedown);
    document.removeEventListener('keydown', onDocKeydown);
    window.removeEventListener('scroll', onViewportChange, true);
    window.removeEventListener('resize', onViewportChange);
}

onBeforeUnmount(removeListeners);

// DropdownMenuItem menutup menu lewat inject ini setelah diklik.
provide('dropdownClose', () => close(true));
</script>

<template>
    <span v-if="hasContent" ref="triggerRef" :class="cn('inline-flex', props.class)">
        <Button
            variant="ghost"
            size="icon-xs"
            :aria-label="label ?? t('common.actions')"
            aria-haspopup="menu"
            :aria-expanded="open"
            :class="open ? 'bg-[var(--state-hover)] text-[var(--text-strong)]' : 'text-[var(--text-muted)]'"
            @click="onTriggerClick"
            @keydown="onTriggerKeydown"
        >
            <EllipsisVertical class="h-4 w-4" />
        </Button>

        <Teleport to="body">
            <Transition
                enter-active-class="transition duration-[var(--duration-fast)] ease-[var(--ease-out)]"
                enter-from-class="opacity-0 scale-[0.97]"
                enter-to-class="opacity-100 scale-100"
                leave-active-class="transition duration-[var(--duration-instant)] ease-[var(--ease-in-out)]"
                leave-from-class="opacity-100"
                leave-to-class="opacity-0"
            >
                <div
                    v-if="open"
                    ref="menuRef"
                    role="menu"
                    :aria-label="label ?? t('common.actions')"
                    class="fixed z-[60] min-w-40 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-overlay)] p-1 text-[var(--text-default)] shadow-[var(--shadow-overlay)]"
                    :style="{ top: `${position.top}px`, left: `${position.left}px` }"
                    @keydown="onMenuKeydown"
                >
                    <template v-for="(item, i) in visibleItems" :key="`${item.label}-${i}`">
                        <DropdownMenuSeparator v-if="i === separatorIndex" />
                        <DropdownMenuItem
                            :as="item.href ? 'link' : 'button'"
                            :href="item.href"
                            :variant="item.variant ?? 'default'"
                            :disabled="item.disabled"
                            @click="item.href ? undefined : item.onClick?.()"
                        >
                            <component :is="item.icon" v-if="item.icon" class="h-3.5 w-3.5 shrink-0" />
                            <span class="whitespace-nowrap">{{ item.label }}</span>
                        </DropdownMenuItem>
                    </template>
                    <slot :close="close" />
                </div>
            </Transition>
        </Teleport>
    </span>
</template>
