export interface FilterOption {
    label: string;
    value: string | number | null;
    disabled?: boolean;
}

/** Satu dropdown filter di FilterBar, terikat ke `state.filters[key]`. */
export interface FilterField {
    key: string;
    options: FilterOption[];
    placeholder?: string;
    searchable?: boolean;
    /** Class wrapper, default `min-w-[160px]`. */
    class?: string;
}
