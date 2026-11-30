export type Item = {
    id: string;
    text: string;
    done: boolean;
    parent?: string;
    star?: boolean;
    working?: boolean;
    doneAt?: number;
};
export declare const PAPERS: readonly ["yellow", "pink", "blue", "green", "lilac"];
export type Paper = (typeof PAPERS)[number];
export type Note = {
    id: string;
    title: string;
    body: string;
    items?: Item[];
    color?: Paper;
    labels: string[];
    pinned: boolean;
    archived: boolean;
    collapsed?: boolean;
    trashed?: number;
    order: number;
    edited: number;
    updated: number;
    gone?: undefined;
};
export type Gone = {
    id: string;
    gone: true;
    updated: number;
};
export type Stored = Note | Gone;
export type Sync = "local" | "shared" | "failed";
/** Somewhere other than this browser to keep the notes. */
export type NotesStorage = {
    /** Every note held, tombstones included. */
    load: () => Promise<Stored[]>;
    /** Saves these notes and resolves with the copy now held of each, in the
        same order. Where the held copy is newer (`updated`), return that one. */
    save: (notes: Stored[]) => Promise<Stored[]>;
};
/** A server that answers `GET url` and `POST url` with `{ notes: Stored[] }`,
    keeping the newer copy of each note. `server/notes-server.mjs` is one. */
export declare function httpStorage(url: string, init?: RequestInit): NotesStorage;
export declare const live: (s: Stored | undefined) => s is Note;
export declare const empty: (n: Note) => boolean;
export declare function blank(notes: Record<string, Stored>, init?: Partial<Note>): Note;
export declare function useNotes(storage: NotesStorage | undefined, key: string): {
    notes: Record<string, Stored>;
    sync: Sync;
    put: (list: Stored[]) => void;
    update: (id: string, patch: Partial<Note>, words?: boolean) => void;
    remove: (ids: string[]) => void;
    open: import("react").RefObject<string | null>;
    all: () => Record<string, Stored>;
};
export declare function orderAt(list: Note[], id: string, to: number): number;
export declare function linked(text: string): {
    part: string;
    link: boolean;
}[];
export declare function editedAt(t: number): string;
