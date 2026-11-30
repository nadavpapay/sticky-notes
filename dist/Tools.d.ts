import { type Item, type Note, type Paper } from "./store";
export type Acts = {
    pin: (id: string) => void;
    collapse: (id: string) => void;
    color: (id: string, color: Paper | undefined) => void;
    labels: (id: string, labels: string[]) => void;
    archive: (id: string, on: boolean) => void;
    trash: (id: string) => void;
    restore: (id: string) => void;
    forever: (id: string) => void;
    copy: (id: string) => void;
    checkboxes: (id: string) => void;
    items: (id: string, items: Item[]) => void;
};
export declare const MENU = "sn-anim-rise z-50 rounded-md border border-border bg-popover p-1 shadow-[var(--shadow-lifted)]";
export declare function PinButton({ note, acts, className }: {
    note: Note;
    acts: Acts;
    className?: string;
}): import("react").JSX.Element;
export declare function CollapseButton({ note, acts, className }: {
    note: Note;
    acts: Acts;
    className?: string;
}): import("react").JSX.Element;
export declare function Tools({ note, acts, all, onOpenChange, className }: {
    note: Note;
    acts: Acts;
    all: string[];
    onOpenChange?: (open: boolean) => void;
    className?: string;
}): import("react").JSX.Element;
