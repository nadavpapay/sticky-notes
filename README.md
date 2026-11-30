# Sticky notes

A board of sticky notes for React. Drop it into any app and get notes and checklists, five paper colours, labels, pins, archive and trash, drag to reorder, and keyboard shortcuts. Notes save in the browser by default, or anywhere you point them.

![A board of sticky notes](docs/board.png)

## Install

```bash
npm install github:nadav-scotty/sticky-notes
```

It needs React 18 or newer.

## Use

```tsx
import { StickyNotes } from "sticky-notes"
import "sticky-notes/styles.css"

export function Notes() {
  return <StickyNotes />
}
```

That's all it needs. Notes save in this browser (localStorage) as you type, and other tabs of the same page follow along.

The styles stay inside the board. They don't reset or restyle anything else on your page, and your page's own global styles (a `button { … }` rule, a serif body font) don't leak in. It works with or without Tailwind.

## Props

| Prop | Default | What it does |
| --- | --- | --- |
| `storage` | none | Where else to keep the notes. See [Saving](#saving). |
| `storageKey` | `"sticky-notes"` | The localStorage key. Two boards with different keys keep different notes. |
| `query` | `""` | Shows only notes whose words or labels contain this. Wire it to your own search box. |
| `shortcuts` | `true` | Single-key shortcuts, active while nothing else on the page has the focus. |
| `shortcutsHelp` | `false` | A keyboard button in the page's lower right corner that lists every shortcut. |
| `className`, `style` | | Put on the board's root. |

## Saving

**In the browser (default).** Nothing to set up. Each browser keeps its own notes.

**On a server.** To share notes between browsers or devices, pass a `storage` adapter. This repo includes a small server with no dependencies that keeps notes in one JSON file:

```bash
node node_modules/sticky-notes/server/notes-server.mjs
# Sticky notes at http://localhost:8787/notes, kept in ~/.sticky-notes/notes.json
```

```tsx
import { StickyNotes, httpStorage } from "sticky-notes"

const storage = httpStorage("http://localhost:8787/notes")

<StickyNotes storage={storage} />
```

The server has no sign-in, so run it on your own machine or behind something that checks who's asking. To mount it inside your own Node server, use `createNotesHandler({ file, path })` from the same file. Set `PORT` and `NOTES_FILE` to change where it listens and what file it writes.

**Anywhere else.** An adapter is two functions, so it can sit on top of any backend: Supabase, Firebase, your own API.

```ts
import type { NotesStorage } from "sticky-notes"

const storage: NotesStorage = {
  // Every note you hold, deleted ones included.
  load: async () => [...],
  // Save these, and return the copy you now hold of each, in the same order.
  // When yours is newer (higher `updated`), return yours.
  save: async (notes) => [...],
}
```

The board always paints from the browser's copy first, so it never waits on the network. It sends each changed note on its own, so two devices editing different notes never undo each other, and the newer copy of a note wins. A deleted note stays as a small tombstone (`{ id, gone: true, updated }`), so a device that was offline can't bring it back. If the adapter can't be reached, the board says so and keeps the notes in the browser until it can.

## Look

Set any of these on `:root` or on `.sticky-notes` to match your app:

```css
:root {
  --sn-background: #f7f5f4;   /* the page behind the notes */
  --sn-surface: #ffffff;      /* white notes and menus */
  --sn-text: #21211f;
  --sn-text-muted: #666564;
  --sn-text-quiet: #9a9896;   /* times, counts, icons */
  --sn-accent: #d97706;       /* ticks, stars, links */
  --sn-border: #e7e9e6;
  --sn-font: "Inter", system-ui, sans-serif;
}
```

Set `--sn-background` to your page's colour. The board doesn't paint a background of its own, but the corner of a coloured note folds back to show it.

## Shortcuts

| Key | What it does |
| --- | --- |
| `C` / `L` | New note / new list |
| `J` / `K` | Next / previous note |
| `Enter` | Open the note |
| `E` | Archive or unarchive |
| `F` | Pin or unpin |
| `#` | Delete |
| `⌘Z` / `⇧⌘Z` | Undo / redo |
| `Esc` or `⌘Enter` | Close a note |
| `Tab` / `⇧Tab` | In a list: make an item a sub-item / take it out |

## Develop

```bash
npm install
npm run dev     # the demo page, built from the source
npm run build   # writes dist/, which is committed so GitHub installs work
```

Run `npm run build` and commit `dist/` with every change to `src/`.

## Licence

MIT
