import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { flushSync } from "react-dom"
import { Archive, StickyNote, Tag, Trash2 } from "lucide-react"

import { Button } from "./ui/button"
import { Toast } from "./ui/toast"
import { TipProvider } from "./ui/tooltip"
import { fly } from "./lib/fly"
import { cn } from "./lib/cn"
import { Card } from "./Card"
import type { Caret } from "./Checklist"
import { Composer, Editor } from "./Editor"
import { Grid } from "./Grid"
import { Shortcuts } from "./Shortcuts"
import { PortalContext } from "./lib/portal"
import { blank, empty, live, orderAt, useNotes, type Item, type Note, type NotesStorage, type Sync } from "./store"
import type { Acts } from "./Tools"
import { uid } from "./lib/uid"

/* A list's items with new ids, sub-items still under their parents. */
function copyItems(items: Item[]): Item[] {
  const ids = new Map(items.map((i) => [i.id, uid()]))
  return items.map((i) => ({ ...i, id: ids.get(i.id)!, ...(i.parent && { parent: ids.get(i.parent) }) }))
}

/* The board: "Take a note", then the pinned notes, then the rest, in
   columns. Archive and Trash sit beside them, and a label narrows them to
   its notes. Everything that takes a note away says so at the foot of the
   page, with Undo. */

type Place = { kind: "notes" | "archive" | "trash" } | { kind: "label"; label: string }

const SYNC_NOTE: Record<Sync, string> = {
  shared: "",
  local: "",
  failed: "Couldn't save. Your notes are kept in this browser",
}

export type StickyNotesProps = {
  /** Where else to keep the notes. Without one they stay in this browser. */
  storage?: NotesStorage
  /** The localStorage key the notes are kept under. Two boards with
      different keys keep different notes. Default "sticky-notes". */
  storageKey?: string
  /** Shows only the notes whose words or labels contain this. */
  query?: string
  /** Single-key shortcuts (C, L, J, K, E, F, #, ⌘Z) while nothing else on
      the page has the focus. Default true. */
  shortcuts?: boolean
  /** A keyboard button fixed in the page's lower right corner that lists
      every shortcut on hover, or with ?. Default false. */
  shortcutsHelp?: boolean
  className?: string
  style?: CSSProperties
}

const typing = () => {
  const el = document.activeElement as HTMLElement | null
  return !!el && (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable)
}

/* A change that moves a note to or from the editor morphs between the two,
   where the browser can. */
function morph(fn: () => void): Promise<unknown> {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { updateCallbackDone: Promise<unknown> } }
  if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    flushSync(fn)
    return Promise.resolve()
  }
  return doc.startViewTransition(() => flushSync(fn)).updateCallbackDone
}

export function StickyNotes({ storage, storageKey = "sticky-notes", query = "", shortcuts = true, shortcutsHelp = false, className, style }: StickyNotesProps) {
  const root = useRef<HTMLDivElement>(null)
  /* The board's own layer at the end of the page, for everything drawn
     over it. */
  const [portal, setPortal] = useState<HTMLElement | null>(null)
  useEffect(() => {
    const el = document.createElement("div")
    el.className = "sticky-notes sticky-notes-layer"
    document.body.appendChild(el)
    setPortal(el)
    return () => el.remove()
  }, [])
  return (
    <div ref={root} className={cn("sticky-notes", className)} style={style}>
      <PortalContext.Provider value={portal}>
        <TipProvider>
          <Board root={root} portal={portal} storage={storage} storageKey={storageKey} query={query} shortcuts={shortcuts} />
          {shortcutsHelp && <Shortcuts />}
        </TipProvider>
      </PortalContext.Provider>
    </div>
  )
}

function Board({ root, portal, storage, storageKey, query, shortcuts }: {
  root: React.RefObject<HTMLDivElement | null>
  portal: HTMLElement | null
  storage?: NotesStorage
  storageKey: string
  query: string
  shortcuts: boolean
}) {
  const { notes, sync, put, update, remove, open: openRef, all } = useNotes(storage, storageKey)
  const [place, setPlace] = useState<Place>({ kind: "notes" })
  const [openId, setOpenId] = useState<string | null>(null)
  /* Where the click that opened it landed, so the caret starts there. */
  const [openAt, setOpenAt] = useState<Caret>()
  /* The one card that morphs to or from the editor carries the name the
     browser follows; naming every card would capture them all each time. */
  const [morphing, setMorphing] = useState<string | null>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [toast, setToast] = useState<{ key: number; text: string; undo?: () => void } | null>(null)

  const list = useMemo(() => Object.values(notes).filter(live), [notes])
  const labels = useMemo(() => [...new Set(list.filter((n) => !n.trashed).flatMap((n) => n.labels))].sort((a, b) => a.localeCompare(b)), [list])

  // A label nobody has any more takes its view with it.
  useEffect(() => {
    if (place.kind === "label" && !labels.includes(place.label)) setPlace({ kind: "notes" })
  }, [labels, place])

  const q = query.trim().toLowerCase()
  const matches = (n: Note) => !q || `${n.title}\n${n.body}\n${(n.items ?? []).map((i) => i.text).join("\n")}\n${n.labels.join(" ")}`.toLowerCase().includes(q)
  const inPlace = (n: Note) => {
    if (n.id === draft) return false
    if (place.kind === "trash") return !!n.trashed
    if (n.trashed) return false
    if (place.kind === "archive") return n.archived
    if (n.archived) return false
    return place.kind === "notes" || (place.kind === "label" && n.labels.includes(place.label))
  }
  const shown = list.filter((n) => inPlace(n) && matches(n))
  const byOrder = (a: Note, b: Note) => b.order - a.order
  const sections = place.kind === "trash"
      ? [{ id: "trash", name: "", notes: shown.slice().sort((a, b) => (b.trashed ?? 0) - (a.trashed ?? 0)) }]
      : place.kind === "archive"
        ? [{ id: "archive", name: "", notes: shown.slice().sort(byOrder) }]
        : [
            { id: "pinned", name: "Pinned", notes: shown.filter((n) => n.pinned).sort(byOrder) },
            { id: "others", name: "Others", notes: shown.filter((n) => !n.pinned).sort(byOrder) },
          ]
  const visible = sections.flatMap((s) => s.notes)
  const twoSections = sections.length === 2 && sections[0].notes.length > 0

  const get = (id: string) => {
    const n = all()[id]
    return live(n) ? n : null
  }
  /* Ticks made on the cards, for ⌘Z and ⇧⌘Z on the board. */
  const ticked = useRef<{ back: { id: string; items: Item[] }[]; ahead: { id: string; items: Item[] }[] }>({ back: [], ahead: [] })
  function untick(back: boolean) {
    const from = back ? ticked.current.back : ticked.current.ahead
    const step = from.pop()
    const n = step && get(step.id)
    if (!step || !n?.items) return false
    ;(back ? ticked.current.ahead : ticked.current.back).push({ id: n.id, items: n.items })
    update(n.id, { items: step.items }, true)
    return true
  }
  const say = (text: string, before?: Note[]) =>
    setToast({ key: Date.now(), text, undo: before && (() => (put(before), setToast(null))) })

  function openNote(id: string, at?: Caret) {
    openRef.current = id
    // Inside, the note keeps its own history; ticks made before don't reach past it.
    ticked.current = { back: [], ahead: [] }
    setOpenAt(at)
    flushSync(() => setMorphing(id))
    void morph(() => setOpenId(id))
  }

  function closeNote() {
    const id = openId
    if (!id) return
    openRef.current = null
    const n = get(id)
    flushSync(() => setMorphing(id))
    const back = morph(() => setOpenId(null))
    if (n && empty(n) && !n.trashed) {
      remove([id])
      say("Empty note discarded")
    }
    // Back on its card, so J and K go on from there.
    void back.then(() => root.current?.querySelector<HTMLElement>(`[data-card="${id}"]`)?.focus({ preventScroll: true }))
    setTimeout(() => setMorphing((m) => (m === id ? null : m)), 600)
  }

  function startDraft(list: boolean) {
    if (draft) return
    const n = blank(all(), { items: list ? [] : undefined, labels: place.kind === "label" ? [place.label] : [] })
    put([n])
    setDraft(n.id)
    if (place.kind !== "notes" && place.kind !== "label") setPlace({ kind: "notes" })
  }

  function endDraft() {
    const n = draft ? get(draft) : null
    setDraft(null)
    if (n && empty(n)) remove([n.id])
  }

  // Taken away from the view the note is in, and given back by Undo.
  const leave = (id: string) => {
    if (id === draft) setDraft(null)
    if (id === openId) closeNote()
  }

  const acts: Acts = {
    pin: (id) => {
      const n = get(id)
      if (!n) return
      update(id, { pinned: !n.pinned, archived: false })
      if (n.archived) say("Note unarchived and pinned", [n])
    },
    collapse: (id) => {
      const n = get(id)
      if (n) update(id, { collapsed: !n.collapsed })
    },
    color: (id, color) => update(id, { color }),
    labels: (id, labels) => update(id, { labels }),
    items: (id, items) => {
      const n = get(id)
      if (n?.items) ticked.current = { back: [...ticked.current.back.slice(-49), { id, items: n.items }], ahead: [] }
      update(id, { items }, true)
    },
    archive: (id, on) => {
      const n = get(id)
      if (!n) return
      // Archived from the board, the card flies into the Archive count.
      const card = root.current?.querySelector<HTMLElement>(`[data-card="${id}"]`)
      if (on && !openId && card) fly(card, root.current?.querySelector<HTMLElement>('[data-place="archive"]') ?? null, "sn-anim-bump", portal)
      leave(id)
      update(id, { archived: on, pinned: false })
      say(on ? "Note archived" : "Note unarchived", [n])
    },
    trash: (id) => {
      const n = get(id)
      if (!n) return
      leave(id)
      update(id, { trashed: Date.now(), pinned: false })
      say("Note moved to Trash", [n])
    },
    restore: (id) => {
      const n = get(id)
      if (!n) return
      update(id, { trashed: undefined })
      say("Note restored", [n])
    },
    forever: (id) => {
      const n = get(id)
      if (!n) return
      leave(id)
      remove([id])
      say("Note deleted", [n])
    },
    copy: (id) => {
      const n = get(id)
      if (!n) return
      const c = blank(all(), { title: n.title, body: n.body, items: n.items && copyItems(n.items), color: n.color, labels: n.labels, archived: n.archived })
      put([{ ...c, order: n.order + 0.5 }])
    },
    checkboxes: (id) => {
      const n = get(id)
      if (!n) return
      /* Sub-items become indented lines and indented lines sub-items, so
         the round trip keeps the outline. */
      if (n.items) update(id, { items: undefined, body: n.items.map((i) => (i.parent ? "    " : "") + i.text).join("\n") }, true)
      else {
        let root: string | undefined
        const items = n.body.split("\n").filter((l) => l.trim()).map((line): Item => {
          const item: Item = { id: uid(), text: line.trim(), done: false }
          if (/^\s/.test(line) && root) return { ...item, parent: root }
          root = item.id
          return item
        })
        update(id, { body: "", items }, true)
      }
    },
  }

  function emptyTrash() {
    const gone = list.filter((n) => n.trashed)
    if (!gone.length) return
    remove(gone.map((n) => n.id))
    say(gone.length === 1 ? "1 note deleted" : `${gone.length} notes deleted`, gone)
  }

  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  keys.current = (e: KeyboardEvent) => {
    if (!shortcuts || openId || draft) return
    // Only while the page's focus is on the board, or nowhere in particular.
    const at = document.activeElement
    if (at && at !== document.body && !root.current?.contains(at) && !portal?.contains(at)) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !typing()) {
      if (!e.shiftKey && toast?.undo) {
        e.preventDefault()
        return toast.undo()
      }
      if (untick(!e.shiftKey)) return e.preventDefault()
    }
    if (typing() || e.metaKey || e.ctrlKey || e.altKey) return
    const focused = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>("[data-card]")?.dataset.card
    const card = (id: string) => root.current?.querySelector<HTMLElement>(`[data-card="${id}"]`)
    const key = e.shiftKey && e.code === "Digit3" ? "#" : e.key
    if (e.key === "c" || e.key === "l") {
      e.preventDefault()
      startDraft(e.key === "l")
    } else if (e.key === "j" || e.key === "k") {
      e.preventDefault()
      const at = focused ? visible.findIndex((n) => n.id === focused) : -1
      const to = at < 0 ? 0 : Math.min(visible.length - 1, Math.max(0, at + (e.key === "j" ? 1 : -1)))
      const next = visible[to]
      if (next) {
        card(next.id)?.focus({ preventScroll: true })
        card(next.id)?.scrollIntoView({ block: "nearest", behavior: "smooth" })
      }
    } else if (focused && (e.key === "e" || key === "#" || e.key === "f")) {
      e.preventDefault()
      const n = get(focused)
      if (!n || n.trashed) return
      const at = visible.findIndex((v) => v.id === focused)
      if (e.key === "f") {
        // Pinning moves it to the other section; it keeps the focus there.
        acts.pin(focused)
        return requestAnimationFrame(() => card(focused)?.focus({ preventScroll: true }))
      }
      if (e.key === "e") acts.archive(focused, !n.archived)
      else acts.trash(focused)
      // Focus moves on to the next note, as it does in a list.
      const next = visible[at + 1] ?? visible[at - 1]
      if (next) requestAnimationFrame(() => card(next.id)?.focus({ preventScroll: true }))
    } else if (e.key === "Escape" && focused) {
      ;(document.activeElement as HTMLElement).blur()
    }
  }
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e)
    document.addEventListener("keydown", on)
    return () => document.removeEventListener("keydown", on)
  }, [])

  const open = openId ? get(openId) : null
  const draftNote = draft ? get(draft) : null
  const counts = { archive: list.filter((n) => n.archived && !n.trashed).length, trash: list.filter((n) => n.trashed).length }

  const placeButton = (p: Place, label: string, icon: React.ReactNode, count?: number) => {
    const on = p.kind === place.kind && (p.kind !== "label" || (place.kind === "label" && place.label === p.label))
    return (
      <button
        key={p.kind === "label" ? `label-${p.label}` : p.kind}
        data-place={p.kind}
        onClick={() => setPlace(p)}
        aria-pressed={on}
        className={cn(
          "flex h-7 shrink-0 items-center gap-2 rounded-full px-3 text-[13px] font-medium outline-none transition-[background-color,color,box-shadow] duration-(--dur-tap) focus-visible:ring-3 focus-visible:ring-ring/50",
          on ? "bg-card text-foreground shadow-[var(--shadow-card)]" : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        {icon}
        {label}
        {!!count && <span className="text-ink-quiet tabular-nums">{count}</span>}
      </button>
    )
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* "Take a note" on the left, where to look on its right, one line.
          Where the column is too narrow for both, the places drop under the
          box rather than squeeze it. */}
      <div className="flex flex-wrap items-start gap-x-4 gap-y-1 max-md:gap-y-4 max-md:flex-col-reverse max-md:items-stretch">
        <div className="min-w-0 flex-1 basis-[360px] max-md:basis-auto">
          {place.kind === "trash" ? (
            <div className="flex h-12 items-center gap-3 px-1 text-sm text-muted-foreground">
              <span>Notes in Trash are deleted after 7 days.</span>
              {counts.trash > 0 && (
                <Button variant="link" size="sm" onClick={emptyTrash} className="px-0">
                  Empty Trash
                </Button>
              )}
            </div>
          ) : place.kind === "archive" ? (
            <p className="flex h-12 items-center px-1 text-sm text-muted-foreground">Archived notes stay here until you bring them back.</p>
          ) : (
            <Composer
              note={draftNote}
              acts={acts}
              all={labels}
              onOpen={startDraft}
              onChange={(patch) => draft && update(draft, patch, true)}
              onClose={endDraft}
              wide
            />
          )}
        </div>
        <div className="flex h-12 shrink-0 flex-wrap items-center gap-1">
          {SYNC_NOTE[sync] && <span className="mr-2 text-[13px] text-ink-quiet">{SYNC_NOTE[sync]}</span>}
          {placeButton({ kind: "notes" }, "Notes", <StickyNote className="size-3.5" aria-hidden />)}
          {labels.map((l) => placeButton({ kind: "label", label: l }, l, <Tag className="size-3.5" aria-hidden />))}
          {placeButton({ kind: "archive" }, "Archive", <Archive className="size-3.5" aria-hidden />, counts.archive)}
          {placeButton({ kind: "trash" }, "Trash", <Trash2 className="size-3.5" aria-hidden />, counts.trash)}
        </div>
      </div>

      {sections.map((s) =>
        s.notes.length === 0 ? null : (
          <section key={s.id} className="flex flex-col gap-3" aria-label={s.name || undefined}>
            {twoSections && s.name && <h2 className="px-1 text-sm font-semibold">{s.name}</h2>}
            <Grid
              notes={s.notes}
              hidden={openId}
              disabled={place.kind === "trash" || !!q}
              onMove={(id, to) => update(id, { order: orderAt(s.notes, id, to) })}
            >
              {(note, dragging) => (
                <Card
                  note={note}
                  acts={acts}
                  all={labels}
                  dragging={dragging}
                  named={note.id === morphing && note.id !== openId}
                  onOpen={openNote}
                  onLabel={(label) => setPlace({ kind: "label", label })}
                />
              )}
            </Grid>
          </section>
        ),
      )}

      {visible.length === 0 && (
        <p className="p-10 text-center text-sm text-muted-foreground">
          {q
            ? `No notes match “${query.trim()}”`
            : place.kind === "trash"
              ? "No notes in Trash"
              : place.kind === "archive"
                ? "Your archived notes appear here"
                : place.kind === "label"
                  ? "No notes with this label yet"
                  : "Notes you add appear here"}
        </p>
      )}

      {open && <Editor note={open} acts={acts} all={labels} caret={openAt} onChange={(patch) => update(open.id, patch, true)} onClose={closeNote} />}

      {toast && (
        <Toast
          key={toast.key}
          text={toast.text}
          action={toast.undo && "Undo"}
          onAction={toast.undo}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}

