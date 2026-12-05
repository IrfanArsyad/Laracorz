<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@/lib/utils';
import Badge from '../Badge/Badge.vue';
import type { BadgeVariant } from '../Badge/types';
import type { TagOptions } from './types';

/**
 * Tag = Badge yang membaca label + warna dari peta enum.
 *
 *   <Tag :value="row.action" :options="ADMIN_LOG_ACTIONS" />
 *   <Tag :value="row.module" mono />
 *
 * Nilai yang tidak ada di `options` tetap tampil apa adanya dengan warna `muted`,
 * jadi enum baru dari backend tidak membuat sel kosong.
 */
const props = withDefaults(
    defineProps<{
        value?: string | number | boolean | null;
        options?: TagOptions;
        /** Paksa label (abaikan `options`). */
        label?: string;
        /** Paksa warna (abaikan `options`). */
        variant?: BadgeVariant;
        /** Teks saat `value` kosong. */
        fallback?: string;
        mono?: boolean;
        uppercase?: boolean;
        class?: string;
    }>(),
    { value: null, options: undefined, label: undefined, variant: undefined, fallback: '—', mono: false, uppercase: false, class: undefined },
);

const isEmpty = computed(() => props.value === null || props.value === undefined || props.value === '');
const option = computed(() => (isEmpty.value ? undefined : props.options?.[String(props.value)]));

const text = computed(() => props.label ?? option.value?.label ?? (isEmpty.value ? props.fallback : String(props.value)));
const tone = computed<BadgeVariant>(() => props.variant ?? option.value?.color ?? 'muted');
const classes = computed(() => cn(props.mono && 'font-mono', props.uppercase && 'uppercase', props.class));
</script>

<template>
    <Badge :variant="tone" :class="classes">
        <slot :label="text">{{ text }}</slot>
    </Badge>
</template>
