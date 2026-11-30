import { useEffect, useLayoutEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { ListChecks, RotateCcw, Trash2, X } from "lucide-react"

import { Button } from "./ui/button"
import { Tip } from "./ui/tooltip"
import { usePortal } from "./lib/portal"
import { cn } from "./lib/cn"
import { Checklist, grow, type Caret } from "./Checklist"
import { editedAt, type Note } from "./store"
import { PinButton, Tools, type Acts } from "./Tools"

/* The words of a note, as the editor and "Take a note" both write them:
   a title, then either a body or a list. Both grow with what is in them.
   Enter in the title goes on to the words. */
export function Fields({ note, readOnly, onChange, start, caret, placeholder = "Note" }: {
  note: Note
  readOnly?: boolean
  onChange: (patch: Partial<Note>) => void
  start?: "title" | "body" | "end"
  /* Where a click on the card landed; wins over `start`. */
  caret?: Caret
  placeholder?: string
}) {
  const title = useRef<HTMLTextAreaElement>(null)
  const body = useRef<HTMLTextAreaElement>(null)
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    grow(title.current)
    grow(body.current)
  })

  useLayoutEffect(() => {
    if (readOnly) return
    if (caret?.field === "item" && note.items) return
    const at = caret?.field === "title" ? title.current : caret?.field === "body" ? body.current : null
    if (caret && at) {
      at.focus()
      at.setSelectionRange(caret.at, caret.at)
      return
    }
    if (!start) return
    if (start === "title") return title.current?.focus()
    const el = body.current
    if (el) {
      el.focus()
      if (start === "end") el.setSelectionRange(el.value.length, el.value.length)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div ref={root} className="flex flex-col gap-1">
      <textarea
        ref={title}
        rows={1}
        value={note.title}
        readOnly={readOnly}
        onChange={(e) => onChange({ title: e.target.value.replace(/\n/g, " ") })}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return
          e.preventDefault()
          const next = body.current ?? (root.current?.querySelector("[aria-label='Add a list item'], [aria-label='List item']") as HTMLElement | null)
          next?.focus()
        }}
        placeholder="Title"
        aria-label="Title"
        className="resize-none overflow-hidden bg-transparent text-lg leading-tight-x font-semibold outline-none placeholder:text-foreground/40"
      />
      {note.items ? (
        <div className="-ml-6 pt-1">
          <Checklist items={note.items} readOnly={readOnly} autoFocus={start === "body"} caret={caret?.field === "item" && caret.id ? { id: caret.id, at: caret.at } : undefined} onChange={(items) => onChange({ items })} />
        </div>
      ) : (
        <textarea
          ref={body}
          rows={1}
          value={note.body}
          readOnly={readOnly}
          onChange={(e) => onChange({ body: e.target.value })}
          placeholder={placeholder}
          aria-label="Note"
          className="min-h-6 resize-none overflow-hidden bg-transparent text-note leading-note outline-none placeholder:text-foreground/40"
        />
      )}
    </div>
  )
}

/* An open note. It grows out of its card, from where the card sits, and
   goes back into it on close; everything is saved as it is typed. */
export function Editor({ note, acts, all, caret, onChange, onClose }: {
  note: Note
  acts: Acts
  all: string[]
  caret?: Caret
  onChange: (patch: Partial<Note>) => void
  onClose: () => void
}) {
  const layer = usePortal()
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    // Heard before the menus hear it, so a menu open on the note closes
    // alone and the note stays.
    const onKey = (e: KeyboardEvent) => {
      if (panel.current?.querySelector("[aria-haspopup][aria-expanded='true']")) return
      if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault()
        close.current()
      }
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [])

  const trashed = !!note.trashed

  /* On the page itself, so no scrolling or clipped box around the board can
     cut it off. */
  return createPortal(
    <div
      className="fixed inset-0 z-40 flex justify-center overflow-y-auto bg-background/75 px-4 pt-[12vh] pb-10 backdrop-blur-[2px] sn-anim-fade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close.current()
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal
        aria-label={note.title || "Note"}
        data-paper={note.color}
        style={{ viewTransitionName: `note-${note.id}`, viewTransitionClass: "sn-note" } as React.CSSProperties}
        className={cn(
          "relative flex h-fit w-full max-w-[600px] flex-col rounded-xl border shadow-[var(--shadow-note-up)]",
          note.color ? "border-(--paper-edge) bg-paper text-paper-text" : "border-border bg-card",
        )}
      >
        {trashed && (
          <p className="rounded-t-xl border-b border-foreground/10 px-5 py-2 text-[13px] text-ink-quiet">
            You can't edit a note in Trash. Restore it to make changes.
          </p>
        )}
        <div className="px-5 pt-4 pb-3">
          <Fields note={note} readOnly={trashed} onChange={onChange} start={trashed ? undefined : "end"} caret={caret} />
        </div>

        {!trashed && <PinButton note={note} acts={acts} className="absolute top-3 right-3" />}

        {note.labels.length > 0 && (
          <div className="flex flex-wrap gap-2 px-5 pb-2">
            {note.labels.map((l) => (
              <span key={l} className="group/chip flex items-center gap-1 rounded-full bg-foreground/[0.06] pr-1 pl-3 text-xs leading-5 font-medium">
                {l}
                {!trashed && (
                  <button
                    aria-label={`Remove label ${l}`}
                    onClick={() => acts.labels(note.id, note.labels.filter((x) => x !== l))}
                    className="grid size-4 place-items-center rounded-full text-ink-quiet opacity-0 outline-none transition-opacity duration-(--dur-tap) group-hover/chip:opacity-100 hover:bg-foreground/10 hover:text-foreground focus-visible:opacity-100"
                  >
                    <X className="size-3" aria-hidden />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1 px-2 pt-1 pb-2">
          {trashed ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => acts.forever(note.id)} className="text-ink-quiet hover:bg-foreground/5 hover:text-foreground">
                <Trash2 /> Delete forever
              </Button>
              <Button variant="ghost" size="sm" onClick={() => acts.restore(note.id)} className="text-ink-quiet hover:bg-foreground/5 hover:text-foreground">
                <RotateCcw /> Restore
              </Button>
            </>
          ) : (
            <Tools note={note} acts={acts} all={all} />
          )}
          <span className="ml-auto pr-2 text-xs text-ink-quiet tabular-nums">{editedAt(note.edited)}</span>
          <Tip label="Close" keys="Esc">
            <Button variant="ghost" size="sm" onClick={onClose} className="hover:bg-foreground/5">
              Close
            </Button>
          </Tip>
        </div>
      </div>
    </div>,
    layer ?? document.body,
  )
}

/* "Take a note". At rest it is one line asking for one; it opens in place
   into the note's title and words, and closing it keeps the note unless
   nothing was written. */
export function Composer({ note, acts, all, onOpen, onChange, onClose, wide = false }: {
  note: Note | null
  /* Fills the board's width from the left edge, rather than a centred box. */
  wide?: boolean
  acts: Acts
  all: string[]
  onOpen: (list: boolean) => void
  onChange: (patch: Partial<Note>) => void
  onClose: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (!note) return
    const away = (e: PointerEvent) => {
      const t = e.target as HTMLElement
      if (box.current?.contains(t) || t.closest("[data-radix-popper-content-wrapper]")) return
      close.current()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !box.current?.querySelector("[aria-haspopup][aria-expanded='true']")) close.current()
    }
    document.addEventListener("pointerdown", away)
    window.addEventListener("keydown", onKey, true)
    return () => {
      document.removeEventListener("pointerdown", away)
      window.removeEventListener("keydown", onKey, true)
    }
  }, [!!note])

  if (!note) {
    return (
      <div className={cn("flex h-12 w-full items-center", !wide && "mx-auto max-w-[600px]", " rounded-md border border-border bg-card pr-2 shadow-[var(--shadow-lifted)] transition-[border-color] duration-(--dur-tap) hover:border-border-strong")}>
        <button onClick={() => onOpen(false)} className="h-full min-w-0 flex-1 cursor-text px-4 text-left text-sm font-medium text-muted-foreground outline-none">
          Take a note…
        </button>
        <Tip label="New list" keys="L">
          <Button variant="ghost" size="icon" aria-label="New list" onClick={() => onOpen(true)} className="text-ink-quiet">
            <ListChecks />
          </Button>
        </Tip>
      </div>
    )
  }

  return (
    <div
      ref={box}
      data-paper={note.color}
      className={cn(
        "sn-anim-fade relative flex w-full flex-col rounded-md border",
        !wide && "mx-auto max-w-[600px]",
        " shadow-[var(--shadow-note-up)] transition-[background-color] duration-(--dur-card)",
        note.color ? "border-(--paper-edge) bg-paper text-paper-text" : "border-border bg-card",
      )}
    >
      <div className="px-4 pt-3 pb-2">
        <Fields note={note} onChange={onChange} start="body" placeholder="Take a note…" />
      </div>
      <PinButton note={note} acts={acts} className="absolute top-2 right-2" />
      {note.labels.length > 0 && (
        <div className="flex flex-wrap gap-2 px-4 pb-2">
          {note.labels.map((l) => (
            <span key={l} className="rounded-full bg-foreground/[0.06] px-3 text-xs leading-5 font-medium">{l}</span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-1 px-2 pb-2">
        <Tools note={note} acts={acts} all={all} />
        <Button variant="ghost" size="sm" onClick={onClose} className="ml-auto hover:bg-foreground/5">
          Close
        </Button>
      </div>
    </div>
  )
}
