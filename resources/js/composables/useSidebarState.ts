import { reactive } from 'vue';
import type { ModuleNode } from '@/types';

/**
 * State sidebar yang harus bertahan antar navigasi Inertia.
 *
 * Tiap halaman membungkus diri dengan <AppLayout>, jadi Sidebar di-mount ulang
 * setiap pindah halaman. Tanpa state di level modul ini, scroll <nav> kembali ke 0
 * dan semua folder menu tertutup lagi — item yang baru diklik ikut hilang dari layar.
 *
 * Disimpan juga ke sessionStorage supaya tetap utuh setelah reload (per tab).
 */

const OPEN_KEY = 'sidebar:open';
const SCROLL_KEY = 'sidebar:scroll';

function readStorage<T>(key: string, fallback: T): T {
    try {
        const raw = sessionStorage.getItem(key);
        return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
        return fallback;
    }
}

function writeStorage(key: string, value: unknown): void {
    try {
        sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* private mode / quota — abaikan */
    }
}

const openIds = reactive(new Set<number>(readStorage<number[]>(OPEN_KEY, [])));
let scrollTop = readStorage<number>(SCROLL_KEY, 0);
let scrollFrame = 0;

function persistOpen(): void {
    writeStorage(OPEN_KEY, [...openIds]);
}

/** Path tanpa query/hash — `/users?page=2` tetap dianggap `/users`. */
export function stripQuery(url: string): string {
    return url.split(/[?#]/)[0] ?? '';
}

export function isUrlActive(nodeUrl: string | null, currentUrl: string): boolean {
    if (!nodeUrl) return false;
    const path = stripQuery(currentUrl);
    return path === nodeUrl || path.startsWith(nodeUrl + '/');
}

/** True kalau node ini atau salah satu turunannya adalah halaman aktif. */
export function containsActive(node: ModuleNode, currentUrl: string): boolean {
    return isUrlActive(node.url, currentUrl) || (node.children ?? []).some((c) => containsActive(c, currentUrl));
}

export function useSidebarState() {
    return {
        isOpen: (id: number): boolean => openIds.has(id),
        toggle(id: number): void {
            if (openIds.has(id)) openIds.delete(id);
            else openIds.add(id);
            persistOpen();
        },
        open(id: number): void {
            if (openIds.has(id)) return;
            openIds.add(id);
            persistOpen();
        },
        savedScroll: (): number => scrollTop,
        saveScroll(value: number): void {
            scrollTop = value;
            cancelAnimationFrame(scrollFrame);
            scrollFrame = requestAnimationFrame(() => writeStorage(SCROLL_KEY, scrollTop));
        },
    };
}
