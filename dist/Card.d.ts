import { type Caret } from "./Checklist";
import { type Note } from "./store";
import { type Acts } from "./Tools";
export declare function Card({ note, acts, all, dragging, named, onOpen, onLabel }: {
    note: Note;
    named: boolean;
    acts: Acts;
    all: string[];
    dragging: boolean;
    onOpen: (id: string, at?: Caret) => void;
    onLabel: (label: string) => void;
}): import("react").JSX.Element;
