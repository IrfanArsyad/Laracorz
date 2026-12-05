import type { Component } from 'vue';

export interface RowActionItem {
    label: string;
    icon?: Component;
    /** Dipanggil saat item diklik. Diabaikan kalau `href` diisi. */
    onClick?: () => void;
    /** Navigasi Inertia (`<Link>`). */
    href?: string;
    variant?: 'default' | 'destructive';
    /** `false` = item tidak dirender (mis. hasil cek permission). Default `true`. */
    show?: boolean;
    disabled?: boolean;
}
