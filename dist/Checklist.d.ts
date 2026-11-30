import type { Item } from "./store";
export declare function grow(el: HTMLTextAreaElement | null): void;
export type Caret = {
    field: "title" | "body" | "item";
    id?: string;
    at: number;
};
export declare function Checklist({ items, readOnly, onChange: save, autoFocus, caret }: {
    items: Item[];
    readOnly?: boolean;
    onChange: (items: Item[]) => void;
    autoFocus?: boolean;
    caret?: {
        id: string;
        at: number;
    };
}): import("react").JSX.Element;
export declare function ChecklistPreview({ items, onTick, readOnly }: {
    items: Item[];
    onTick: (ids: string[]) => void;
    readOnly?: boolean;
}): import("react").JSX.Element;
