import type { Item } from "./store";
export type Row = {
    item: Item;
    sub: boolean;
};
export declare function tidy(items: Item[]): Item[];
export declare function outline(items: Item[], done: boolean): Row[];
export declare const kids: (items: Item[], id: string) => Item[];
export declare function ticks(items: Item[], id: string): string[];
export declare function untick(items: Item[], id: string): Item[];
export declare function indent(items: Item[], id: string): Item[] | null;
export declare function outdent(items: Item[], id: string): Item[] | null;
export declare function place(items: Item[], id: string, over: string, pull: "in" | "out" | "head" | null, alone?: boolean): Item[];
export declare function drop(items: Item[], id: string, heir?: string): Item[];
export declare const same: (a: Item[], b: Item[]) => boolean;
