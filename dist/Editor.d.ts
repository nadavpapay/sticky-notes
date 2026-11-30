import { type Caret } from "./Checklist";
import { type Note } from "./store";
import { type Acts } from "./Tools";
export declare function Fields({ note, readOnly, onChange, start, caret, placeholder }: {
    note: Note;
    readOnly?: boolean;
    onChange: (patch: Partial<Note>) => void;
    start?: "title" | "body" | "end";
    caret?: Caret;
    placeholder?: string;
}): import("react").JSX.Element;
export declare function Editor({ note, acts, all, caret, onChange, onClose }: {
    note: Note;
    acts: Acts;
    all: string[];
    caret?: Caret;
    onChange: (patch: Partial<Note>) => void;
    onClose: () => void;
}): import("react").ReactPortal;
export declare function Composer({ note, acts, all, onOpen, onChange, onClose, wide }: {
    note: Note | null;
    wide?: boolean;
    acts: Acts;
    all: string[];
    onOpen: (list: boolean) => void;
    onChange: (patch: Partial<Note>) => void;
    onClose: () => void;
}): import("react").JSX.Element;
