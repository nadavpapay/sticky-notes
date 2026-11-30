import { useState } from "react"

import { cn } from "./lib/cn"
import { ChecklistPreview, type Caret } from "./Checklist"
import { empty, linked, type Note } from "./store"
import { CollapseButton, PinButton, Tools, type Acts } from "./Tools"

/* A note at rest in the grid. Its tools wait in the space under its words
   and come up on hover, so nothing moves when they do. A card that is not
   white is its paper all over, with no border. Its words take the I-beam,
   since a click on them opens the note to write, with the caret on the
   letter that was clicked; the rest of the card is the arrow. A collapsed
   card keeps only its name: the title, or its first line when it has none. */

function caretAt(e: React.MouseEvent): Caret | undefined {
  const host = (e.target as HTMLElement).closest<HTMLElement>("[data-caret]")
  if (!host?.dataset.caret) return
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
    caretRangeFromPoint?: (x: number, y: number) => Range | null
  }
  const pos = doc.caretPositionFromPoint?.(e.clientX, e.clientY)
  const range = pos ? null : doc.caretRangeFromPoint?.(e.clientX, e.clientY)
  const node = pos?.offsetNode ?? range?.startContainer
  const offset = pos?.offset ?? range?.startOffset ?? 0
  let at = host.textContent?.length ?? 0
  if (node && host.contains(node)) {
    const r = document.createRange()
    r.selectNodeContents(host)
    r.setEnd(node, offset)
    at = r.toString().length
  }
  const [field, id] = host.dataset.caret.split(":") as [Caret["field"], string | undefined]
  return { field, id, at }
}

export function Card({ note, acts, all, dragging, named, onOpen, onLabel }: {
  note: Note
  /* Off while the note is open, so the editor alone carries its name. */
  named: boolean
  acts: Acts
  all: string[]
  dragging: boolean
  onOpen: (id: string, at?: Caret) => void
  onLabel: (label: string) => void
}) {
  const [menus, setMenus] = useState(false)
  const folded = !!note.collapsed && !note.trashed
  const name = note.title || note.body.split("\n").find((l) => l.trim())?.trim() || note.items?.find((i) => i.text.trim())?.text || "Empty note"
  const tick = (ids: string[]) => note.items && acts.items(note.id, note.items.map((i) => (ids.includes(i.id) ? { ...i, done: true, doneAt: Date.now(), working: undefined } : i)))

  return (
    <div
      role="button"
      tabIndex={0}
      data-card={note.id}
      data-paper={note.color}
      aria-label={note.title || note.body.slice(0, 40) || note.items?.[0]?.text || "Note"}
      onClick={(e) => onOpen(note.id, caretAt(e))}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target === e.currentTarget) {
          e.preventDefault()
          onOpen(note.id)
        }
      }}
      style={named ? ({ viewTransitionName: `note-${note.id}`, viewTransitionClass: "sn-note" } as React.CSSProperties) : undefined}
      className={cn(
        "group/note relative flex cursor-default flex-col rounded-md border text-left outline-none select-none",
        "transition-[box-shadow,border-color,rotate,scale] duration-(--dur-card) ease-(--ease-out-soft)",
        "focus-visible:ring-3 focus-visible:ring-ring/50",
        note.color ? "border-(--paper-edge) bg-paper text-paper-text" : "border-border bg-card",
        // Picked up, a note leans a little, like paper off a desk.
        dragging ? "rotate-2 scale-[1.02] shadow-[var(--shadow-note-up)]" : "shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-lifted)]",
        // A coloured note peels its lower corner under the pointer.
        note.color && "sn-paper-fold",
        !note.color && !dragging && "hover:border-border-strong",
      )}
    >
      {folded ? (
        <div className="py-3 pr-16 pl-4">
          <p data-caret={note.title ? "title" : undefined} className={cn("cursor-text self-start text-note-title leading-tight-x break-words", note.title ? "font-semibold" : "line-clamp-1 text-ink-quiet")}>
            {name}
          </p>
        </div>
      ) : (
      <div className="flex flex-col gap-2 px-4 pt-3 pb-1">
        {note.title && <p data-caret="title" className="cursor-text self-start pr-16 text-note-title leading-tight-x font-semibold break-words">{note.title}</p>}
        {note.items ? (
          <ChecklistPreview items={note.items} readOnly={!!note.trashed} onTick={tick} />
        ) : (
          note.body && (
            <p data-caret="body" className={cn("line-clamp-[14] cursor-text text-note leading-note break-words whitespace-pre-wrap", !note.title && "pr-16")}>
              {linked(note.body).map(({ part, link }, i) =>
                link ? (
                  <a key={i} href={part} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()} className="underline decoration-current/30 underline-offset-2 hover:decoration-current">
                    {part}
                  </a>
                ) : (
                  part
                ),
              )}
            </p>
          )
        )}
        {empty(note) && <p className="text-base text-ink-quiet">Empty note</p>}
        {note.labels.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {note.labels.map((l) => (
              <button
                key={l}
                onClick={(e) => {
                  e.stopPropagation()
                  onLabel(l)
                }}
                className="max-w-full truncate rounded-full bg-foreground/[0.06] px-3 text-xs leading-5 font-medium outline-none transition-colors duration-(--dur-tap) hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {l}
              </button>
            ))}
          </div>
        )}
      </div>
      )}

      {!note.trashed && (
        <div className={cn("absolute top-2 right-2 flex opacity-0 transition-opacity duration-(--dur-tap) group-hover/note:opacity-100 has-focus-visible:opacity-100", menus && "opacity-100")}>
          <CollapseButton note={note} acts={acts} />
          <PinButton note={note} acts={acts} />
        </div>
      )}

      {!folded && <Tools
        note={note}
        acts={acts}
        all={all}
        onOpenChange={setMenus}
        className={cn(
          "px-2 pb-2 opacity-0 transition-opacity duration-(--dur-tap) group-hover/note:opacity-100 group-focus-within/note:opacity-100",
          (menus || dragging) && "opacity-100",
        )}
      />}
    </div>
  )
}
