import { type ReactNode } from "react";
import type { Note } from "./store";
export declare function Grid({ notes, hidden, disabled, onMove, children }: {
    notes: Note[];
    hidden?: string | null;
    disabled?: boolean;
    onMove: (id: string, to: number) => void;
    children: (note: Note, dragging: boolean) => ReactNode;
}): import("react").JSX.Element;
