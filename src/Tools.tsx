import { useRef, useState } from "react"
import { Archive, ArchiveRestore, Ban, Check, ChevronsDownUp, ChevronsUpDown, Copy, ListChecks, MoreVertical, Palette, Pin, PinOff, Plus, RotateCcw, Tag, Trash2, Type } from "lucide-react"
import { DropdownMenu, Popover } from "radix-ui"

import { Button } from "./ui/button"
import { Tip } from "./ui/tooltip"
import { usePortal } from "./lib/portal"
import { cn } from "./lib/cn"
import { PAPERS, type Item, type Note, type Paper } from "./store"

/* What can be done to a note, the same row on its card and in the editor.
   On the card the row waits under the words and comes up on hover; a menu
   left open keeps it up. */

export type Acts = {
  pin: (id: string) => void
  collapse: (id: string) => void
  color: (id: string, color: Paper | undefined) => void
  labels: (id: string, labels: string[]) => void
  archive: (id: string, on: boolean) => void
  trash: (id: string) => void
  restore: (id: string) => void
  forever: (id: string) => void
  copy: (id: string) => void
  checkboxes: (id: string) => void
  items: (id: string, items: Item[]) => void
}

export const MENU = "sn-anim-rise z-50 rounded-md border border-border bg-popover p-1 shadow-[var(--shadow-lifted)]"
const ROW = "flex min-h-8 cursor-pointer items-center gap-3 rounded-sm px-2 py-1 text-sm outline-none data-highlighted:bg-muted"

const NAMES: Record<Paper, string> = { yellow: "Yellow", pink: "Pink", blue: "Blue", green: "Green", lilac: "Lilac" }

export function PinButton({ note, acts, className }: { note: Note; acts: Acts; className?: string }) {
  return (
    <Tip label={note.pinned ? "Unpin" : "Pin"} keys="F">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={note.pinned ? "Unpin note" : "Pin note"}
        aria-pressed={note.pinned}
        onClick={(e) => {
          e.stopPropagation()
          acts.pin(note.id)
        }}
        className={cn("text-ink-quiet hover:bg-foreground/5 hover:text-foreground", note.pinned && "text-foreground", className)}
      >
        {note.pinned ? <PinOff /> : <Pin />}
      </Button>
    </Tip>
  )
}

/* Folds a card on the board down to its title, and opens it again. */
export function CollapseButton({ note, acts, className }: { note: Note; acts: Acts; className?: string }) {
  const label = note.collapsed ? "Expand" : "Collapse"
  return (
    <Tip label={label}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`${label} note`}
        aria-expanded={!note.collapsed}
        onClick={(e) => {
          e.stopPropagation()
          acts.collapse(note.id)
        }}
        className={cn("text-ink-quiet hover:bg-foreground/5 hover:text-foreground", className)}
      >
        {note.collapsed ? <ChevronsUpDown /> : <ChevronsDownUp />}
      </Button>
    </Tip>
  )
}

export function Tools({ note, acts, all, onOpenChange, className }: {
  note: Note
  acts: Acts
  /* Every label in use, for the label menu. */
  all: string[]
  onOpenChange?: (open: boolean) => void
  className?: string
}) {
  const layer = usePortal()
  const menus = useRef(0)
  const opened = (open: boolean) => {
    menus.current = Math.max(0, menus.current + (open ? 1 : -1))
    onOpenChange?.(menus.current > 0)
  }
  const stop = (e: React.SyntheticEvent) => e.stopPropagation()
  // Blank space in the row still opens the note, as the rest of the card does.
  const row = (e: React.SyntheticEvent) => e.target !== e.currentTarget && e.stopPropagation()
  const tool = "text-ink-quiet hover:bg-foreground/5 hover:text-foreground aria-expanded:bg-foreground/5 aria-expanded:text-foreground"

  if (note.trashed) {
    return (
      <div className={cn("flex items-center gap-1", className)} onClick={row}>
        <Tip label="Delete forever">
          <Button variant="ghost" size="icon-sm" aria-label="Delete forever" onClick={() => acts.forever(note.id)} className={tool}>
            <Trash2 />
          </Button>
        </Tip>
        <Tip label="Restore">
          <Button variant="ghost" size="icon-sm" aria-label="Restore" onClick={() => acts.restore(note.id)} className={tool}>
            <RotateCcw />
          </Button>
        </Tip>
      </div>
    )
  }

  return (
    <div className={cn("flex items-center gap-1", className)} onClick={row}>
      <Popover.Root onOpenChange={opened}>
        <Tip label="Colour">
          <Popover.Trigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Colour" className={tool}>
              <Palette />
            </Button>
          </Popover.Trigger>
        </Tip>
        <Popover.Portal container={layer}>
          <Popover.Content side="bottom" align="start" sideOffset={4} className={cn(MENU, "flex gap-2 p-2")} onClick={stop}>
            <Swatch label="No colour" on={!note.color} onPick={() => acts.color(note.id, undefined)} />
            {PAPERS.map((p) => (
              <Swatch key={p} paper={p} label={NAMES[p]} on={note.color === p} onPick={() => acts.color(note.id, p)} />
            ))}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <Labels note={note} all={all} acts={acts} onOpenChange={opened} className={tool} />

      <Tip label={note.archived ? "Unarchive" : "Archive"} keys="E">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={note.archived ? "Unarchive" : "Archive"}
          onClick={() => acts.archive(note.id, !note.archived)}
          className={tool}
        >
          {note.archived ? <ArchiveRestore /> : <Archive />}
        </Button>
      </Tip>

      <DropdownMenu.Root onOpenChange={opened}>
        <Tip label="More">
          <DropdownMenu.Trigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="More" className={tool}>
              <MoreVertical />
            </Button>
          </DropdownMenu.Trigger>
        </Tip>
        <DropdownMenu.Portal container={layer}>
          <DropdownMenu.Content align="start" sideOffset={4} className={cn(MENU, "min-w-44")} onClick={stop}>
            <DropdownMenu.Item className={ROW} onSelect={() => acts.trash(note.id)}>
              <Trash2 className="size-3.5 text-ink-quiet" aria-hidden />
              <span className="flex-1">Delete note</span>
              <kbd className="font-sans text-xs text-ink-quiet">#</kbd>
            </DropdownMenu.Item>
            <DropdownMenu.Item className={ROW} onSelect={() => acts.copy(note.id)}>
              <Copy className="size-3.5 text-ink-quiet" aria-hidden />
              Make a copy
            </DropdownMenu.Item>
            <DropdownMenu.Item className={ROW} onSelect={() => acts.checkboxes(note.id)}>
              {note.items ? <Type className="size-3.5 text-ink-quiet" aria-hidden /> : <ListChecks className="size-3.5 text-ink-quiet" aria-hidden />}
              {note.items ? "Hide checkboxes" : "Show checkboxes"}
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  )
}

function Swatch({ paper, label, on, onPick }: { paper?: Paper; label: string; on: boolean; onPick: () => void }) {
  return (
    <Tip label={label}>
      <button
        data-paper={paper}
        aria-label={label}
        aria-pressed={on}
        onClick={onPick}
        className={cn(
          "grid size-7 place-items-center rounded-full border outline-none transition-[box-shadow,border-color] duration-(--dur-tap) focus-visible:ring-3 focus-visible:ring-ring/50",
          paper ? "border-(--paper-edge) bg-paper" : "border-border bg-card text-ink-quiet",
          on ? "ring-2 ring-foreground/40" : "hover:border-foreground/30",
        )}
      >
        {on ? <Check className="size-3.5 text-foreground" aria-hidden /> : !paper && <Ban className="size-3.5" aria-hidden />}
      </button>
    </Tip>
  )
}

/* Labels are made by typing one. A label lives as long as a note has it. */
function Labels({ note, all, acts, onOpenChange, className }: { note: Note; all: string[]; acts: Acts; onOpenChange: (open: boolean) => void; className: string }) {
  const layer = usePortal()
  const [text, setText] = useState("")
  const name = text.trim()
  const shown = all.filter((l) => l.toLowerCase().includes(name.toLowerCase()))
  const exact = all.some((l) => l.toLowerCase() === name.toLowerCase())
  const toggle = (l: string) => acts.labels(note.id, note.labels.includes(l) ? note.labels.filter((x) => x !== l) : [...note.labels, l])

  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (!open) setText("")
        onOpenChange(open)
      }}
    >
      <Tip label="Labels">
        <Popover.Trigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Labels" className={className}>
            <Tag />
          </Button>
        </Popover.Trigger>
      </Tip>
      <Popover.Portal container={layer}>
        <Popover.Content side="bottom" align="start" sideOffset={4} className={cn(MENU, "flex w-60 flex-col")} onClick={(e) => e.stopPropagation()}>
          <p className="px-2 pt-2 pb-1 text-[13px] font-semibold">Label note</p>
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !name) return
              e.preventDefault()
              const match = all.find((l) => l.toLowerCase() === name.toLowerCase())
              if (match) toggle(match)
              else acts.labels(note.id, [...note.labels, name])
              setText("")
            }}
            placeholder="Enter label name"
            aria-label="Label name"
            className="mx-1 mb-1 h-8 rounded-sm bg-muted px-2 text-sm outline-none placeholder:text-ink-quiet"
          />
          <div className="flex max-h-56 flex-col overflow-y-auto">
            {shown.map((l) => (
              <button key={l} onClick={() => toggle(l)} className={cn(ROW, "text-left hover:bg-muted focus-visible:bg-muted")}>
                <span
                  className={cn(
                    "grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors duration-(--dur-tap)",
                    note.labels.includes(l) ? "border-primary bg-primary text-primary-foreground" : "border-keyline",
                  )}
                  aria-hidden
                >
                  {note.labels.includes(l) && <Check className="size-3" />}
                </span>
                <span className="min-w-0 flex-1 truncate">{l}</span>
              </button>
            ))}
          </div>
          {name && !exact && (
            <button
              onClick={() => {
                acts.labels(note.id, [...note.labels, name])
                setText("")
              }}
              className={cn(ROW, "border-t border-rule text-left hover:bg-muted")}
            >
              <Plus className="size-3.5 text-ink-quiet" aria-hidden />
              <span className="min-w-0 flex-1 truncate">
                Create “<span className="font-medium">{name}</span>”
              </span>
            </button>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
