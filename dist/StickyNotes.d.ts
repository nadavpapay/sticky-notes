import { type CSSProperties } from "react";
import { type NotesStorage } from "./store";
export type StickyNotesProps = {
    /** Where else to keep the notes. Without one they stay in this browser. */
    storage?: NotesStorage;
    /** The localStorage key the notes are kept under. Two boards with
        different keys keep different notes. Default "sticky-notes". */
    storageKey?: string;
    /** Shows only the notes whose words or labels contain this. */
    query?: string;
    /** Single-key shortcuts (C, L, J, K, E, F, #, ⌘Z) while nothing else on
        the page has the focus. Default true. */
    shortcuts?: boolean;
    /** A keyboard button fixed in the page's lower right corner that lists
        every shortcut on hover, or with ?. Default false. */
    shortcutsHelp?: boolean;
    className?: string;
    style?: CSSProperties;
};
export declare function StickyNotes({ storage, storageKey, query, shortcuts, shortcutsHelp, className, style }: StickyNotesProps): import("react").JSX.Element;
