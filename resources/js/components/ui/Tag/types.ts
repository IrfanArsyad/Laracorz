import type { BadgeVariant } from '../Badge/types';

/** Satu entri peta enum → tampilan. Cocok dengan bentuk konstanta di `@/types/enums`. */
export interface TagOption {
    label: string;
    color: BadgeVariant;
}

export type TagOptions = Readonly<Record<string, Readonly<TagOption>>>;
