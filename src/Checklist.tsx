import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Check, ChevronDown, Clock, GripVertical, Plus, Star, X } from "lucide-react"
import { Checkbox as Box } from "radix-ui"

import { Button } from "./ui/button"
import { cn } from "./lib/cn"
import { uid } from "./lib/uid"
import { drop, indent, outdent, outline, place, same, ticks, tidy, untick, type Row } from "./outline"
import type { Item } from "./store"

/* A list note, the way Keep writes one. Enter starts the next item, carrying
   the words after the caret; Backspace at the start joins an item to the one
   above, and on an empty item removes it. Pasting lines makes items. Ticked
   items fold away under a count and keep their place in the list, so
   unticking puts one back where it was.

   Sub-items work the way Keep's do: Tab tucks an item under the one above,
   Shift-Tab takes it out where it stands and the sub-items below it become
   its own, and dragging an item right or left by its grip does the same.
   Ticking an item ticks its children with it.

   ⌘Z undoes the last change to the list and ⇧⌘Z does it again: a tick, a
   star, a move, an item added or removed, or a run of typing in one item.

   A star at the end of an item marks it as one that goes first; the rest are
   the ones for if there's time. It shows on hover and stays once set, in the
   accent colour, and the item keeps its place in the list. Sub-items take
   stars too.

   A clock beside the star marks an item as under way. Its box and words
   fade, so the items not yet touched are the ones that stand out; it keeps
   its place, and the clock stays showing while it is set. Ticking it clears
   the mark. */

export function grow(el: HTMLTextAreaElement | null) {
  if (!el) return
  el.style.height = "0px"
  el.style.height = `${el.scrollHeight}px`
}

/* Where a click on a card's words lands, so the note opens with the caret
   on that letter rather than at the end. */
export type Caret = { field: "title" | "body" | "item"; id?: string; at: number }

type Focus = { id: string; at: number } | null

/* A tick, start to finish: the box fills and its check draws, a line runs
   through the words, a beat to see it, then the row closes and the item
   joins the checked. */
const STRIKE_MS = 200
const HOLD_MS = 60
const FOLD_MS = 200
/* How far an item is dragged sideways to change its level. */
const PULL = 24

type Phase = "strike" | "fold"

/* Ticks in flight, by item. Several can run at once, and each commits
   against the list as it is when it lands, not as it was when it began. An
   item ticked with its children strikes and folds them all as one. */
function useTicking(commit: (ids: string[]) => void) {
  const [phase, setPhase] = useState<Record<string, Phase>>({})
  const latest = useRef(commit)
  latest.current = commit
  const busy = useRef(new Set<string>())
  const start = (all: string[]) => {
    const ids = all.filter((id) => !busy.current.has(id))
    if (!ids.length) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return latest.current(ids)
    const each = (to: Phase) => (p: Record<string, Phase>) => ({ ...p, ...Object.fromEntries(ids.map((id) => [id, to])) })
    ids.forEach((id) => busy.current.add(id))
    setPhase(each("strike"))
    setTimeout(() => setPhase(each("fold")), STRIKE_MS + HOLD_MS)
    setTimeout(() => {
      ids.forEach((id) => busy.current.delete(id))
      setPhase((p) => Object.fromEntries(Object.entries(p).filter(([id]) => !ids.includes(id))))
      latest.current(ids)
    }, STRIKE_MS + HOLD_MS + FOLD_MS)
  }
  return [phase, start] as const
}

/* The box beside an item. Its looks live in motion.css under `.tick`. */
function Tick({ settled, className, ...props }: React.ComponentProps<typeof Box.Root> & { settled?: boolean }) {
  return (
    <Box.Root data-settled={settled || undefined} className={cn("sn-tick", className)} {...props}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M20 6 9 17l-5-5" />
      </svg>
    </Box.Root>
  )
}

/* The box column: anything standing in it (the add mark, the fold chevron,
   the checked tick) centres on the box's 18px. */
function InBox({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("grid w-[18px] shrink-0 place-items-center", className)}>{children}</span>
}

/* A number that bumps when it grows, and only then — not on load. */
function useGrew(n: number) {
  const [bumps, setBumps] = useState(0)
  const prev = useRef(n)
  useEffect(() => {
    if (n > prev.current) setBumps((b) => b + 1)
    prev.current = n
  }, [n])
  return bumps
}

export function Checklist({ items, readOnly, onChange: save, autoFocus, caret }: {
  items: Item[]
  readOnly?: boolean
  onChange: (items: Item[]) => void
  autoFocus?: boolean
  caret?: { id: string; at: number }
}) {
  const fields = useRef(new Map<string, HTMLTextAreaElement>())
  const [focus, setFocus] = useState<Focus>(caret && !readOnly ? caret : null)
  /* Checked items wait folded: opening a note shows what is left to do. */
  const [folded, setFolded] = useState(true)
  /* The list's own history, while the note is open. A run of typing in one
     item is one step, and so is one drag; anything else is a step of its own.
     `run` names the run a change belongs to. */
  const now = useRef(items)
  now.current = items
  const saving = useRef(save)
  saving.current = save
  const past = useRef<{ items: Item[]; run?: string }[]>([])
  const future = useRef<Item[][]>([])
  const onChange = (next: Item[], run?: string) => {
    const last = past.current[past.current.length - 1]
    if (!run || last?.run !== run) past.current = [...past.current.slice(-99), { items: now.current, run }]
    future.current = []
    save(tidy(next))
  }
  const [ticking, startTick] = useTicking((ids) => onChange(items.map((i) => (ids.includes(i.id) ? { ...i, done: true, doneAt: Date.now(), working: undefined } : i))))
  /* An item unticked rises back into the open list, with whatever came back with it. */
  const [risen, setRisen] = useState<string[]>([])
  const tick = (item: Item) => {
    if (!item.done) return startTick(ticks(items, item.id))
    const next = untick(items, item.id)
    const back = next.filter((i, n) => !i.done && items[n].done).map((i) => i.id)
    onChange(next)
    setRisen(back)
    setTimeout(() => setRisen((r) => (r === back ? [] : r)), 400)
  }
  /* A star set here bursts; one already there on opening just sits. */
  const [burst, setBurst] = useState<{ id: string; n: number } | null>(null)
  const toggleStar = (item: Item) => {
    const on = !item.star
    set(item.id, { star: on || undefined })
    if (on) setBurst((b) => ({ id: item.id, n: (b?.n ?? 0) + 1 }))
  }
  /* The item held by its grip, and where the pointer was when it was picked up. */
  const [dragging, setDragging] = useState<string | null>(null)
  const held = useRef<{ id: string; x: number; sub: boolean; run: string } | null>(null)
  const adder = useRef<HTMLTextAreaElement>(null)
  const openRows = outline(items, false)
  const doneRows = outline(items, true)
  const open = openRows.map((r) => r.item)
  const done = doneRows.map((r) => r.item)
  const bumps = useGrew(done.length)

  useLayoutEffect(() => {
    if (!focus) return
    const el = focus.id === "" ? adder.current : fields.current.get(focus.id)
    if (el) {
      el.focus()
      const at = Math.min(focus.at, el.value.length)
      el.setSelectionRange(at, at)
    }
    setFocus(null)
  }, [focus])

  useLayoutEffect(() => {
    if (autoFocus && !open.length) adder.current?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const set = (id: string, patch: Partial<Item>, run?: string) => onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)), run)

  /* Undo and redo land where the list is: in an item, on a box just
     ticked, or nowhere once a ticked row has folded away. Typing in the
     title or the words of a plain note keeps the browser's own undo. */
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (readOnly) return
    const go = (back: boolean) => {
      let to: Item[]
      let run: string | undefined
      if (back) {
        const entry = past.current.pop()
        if (!entry) return
        ;({ items: to, run } = entry)
        future.current.push(now.current)
      } else {
        const next = future.current.pop()
        if (!next) return
        to = next
        past.current.push({ items: now.current })
      }
      /* What comes back into the open list rises into it, as an untick does. */
      const wasOpen = new Set(now.current.filter((i) => !i.done).map((i) => i.id))
      const rose = to.filter((i) => !i.done && !wasOpen.has(i.id)).map((i) => i.id)
      saving.current(to)
      if (rose.length) {
        setRisen(rose)
        setTimeout(() => setRisen((r) => (r === rose ? [] : r)), 400)
      }
      /* Typing undone puts the caret back in the item it was in. */
      if (run?.startsWith("type:")) setFocus({ id: run.slice(5), at: Infinity })
    }
    const on = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase() !== "z") return
      const a = document.activeElement
      if (a instanceof HTMLElement && a.matches("input, textarea, [contenteditable]") && !root.current?.contains(a)) return
      e.preventDefault()
      go(!e.shiftKey)
    }
    document.addEventListener("keydown", on)
    return () => document.removeEventListener("keydown", on)
  }, [readOnly])

  function after(id: string, added: Item[]) {
    const at = items.findIndex((i) => i.id === id)
    const next = items.slice()
    next.splice(at + 1, 0, ...added)
    return next
  }

  function key(e: React.KeyboardEvent<HTMLTextAreaElement>, item: Item) {
    const el = e.currentTarget
    const list = item.done ? done : open
    const index = list.findIndex((i) => i.id === item.id)
    const sub = !!item.parent
    if (e.key === "Tab" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault()
      if (item.done) return
      const next = e.shiftKey ? outdent(items, item.id) : indent(items, item.id)
      if (!next) return
      onChange(next)
      setFocus({ id: item.id, at: el.selectionStart })
    } else if (e.key === "Enter" && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault()
      /* Enter on an empty sub-item takes it out, as in any outline. */
      if (sub && !el.value && !item.done) {
        const next = outdent(items, item.id)
        if (next) {
          onChange(next)
          setFocus({ id: item.id, at: 0 })
          return
        }
      }
      /* With the caret at the start of words, the new item opens above and
         this one keeps its words, star and children, as in any outline. */
      if (el.selectionStart === 0 && el.selectionEnd === 0 && el.value) {
        const added: Item = { id: uid(), text: "", done: false, ...(item.parent && { parent: item.parent }) }
        const next = items.slice()
        next.splice(items.findIndex((i) => i.id === item.id), 0, added)
        onChange(next)
        setFocus({ id: item.id, at: 0 })
        return
      }
      /* The next item stays at this one's level; on a parent with open
         children it becomes the first of them. */
      const parent = item.parent ?? (open.some((i) => i.parent === item.id) && !item.done ? item.id : undefined)
      const added: Item = { id: uid(), text: el.value.slice(el.selectionEnd), done: false, ...(parent && { parent }) }
      const next = after(item.id, [added]).map((i) => (i.id === item.id ? { ...i, text: el.value.slice(0, el.selectionStart) } : i))
      onChange(next)
      setFocus({ id: added.id, at: 0 })
    } else if (e.key === "Backspace" && el.selectionStart === 0 && el.selectionEnd === 0) {
      /* At the start of a sub-item with words, Backspace first takes it out. */
      const out = sub && item.text && !item.done ? outdent(items, item.id) : null
      if (out) {
        e.preventDefault()
        onChange(out)
        setFocus({ id: item.id, at: 0 })
        return
      }
      const prev = list[index - 1]
      if (!prev && item.text) return
      e.preventDefault()
      if (prev) {
        onChange(drop(items, item.id, prev.id).map((i) => (i.id === prev.id ? { ...i, text: prev.text + item.text } : i)))
        setFocus({ id: prev.id, at: prev.text.length })
      } else {
        onChange(drop(items, item.id))
        const next = list[index + 1]
        setFocus(next ? { id: next.id, at: 0 } : { id: "", at: 0 })
      }
    } else if (e.key === "ArrowUp" && el.selectionStart === 0 && list[index - 1]) {
      e.preventDefault()
      setFocus({ id: list[index - 1].id, at: Infinity })
    } else if (e.key === "ArrowDown" && el.selectionEnd === el.value.length) {
      const next = list[index + 1]
      if (!next && item.done) return
      e.preventDefault()
      setFocus(next ? { id: next.id, at: 0 } : { id: "", at: 0 })
    }
  }

  function paste(e: React.ClipboardEvent<HTMLTextAreaElement>, item: Item | null) {
    const lines = e.clipboardData.getData("text/plain").split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*•]|\[[ xX]?\])\s+/, "")).filter((l) => l.trim())
    if (lines.length < 2) return
    e.preventDefault()
    const el = e.currentTarget
    const head = el.value.slice(0, el.selectionStart) + lines[0]
    const added: Item[] = lines.slice(1).map((text) => ({ id: uid(), text, done: false, ...(item?.parent && { parent: item.parent }) }))
    added[added.length - 1].text += el.value.slice(el.selectionEnd)
    if (item) {
      onChange(after(item.id, added).map((i) => (i.id === item.id ? { ...i, text: head } : i)))
    } else {
      onChange([...items, { id: uid(), text: head, done: false }, ...added])
    }
    setFocus({ id: added[added.length - 1].id, at: Infinity })
  }

  /* Held over a row: the item moves there, and how far the pointer has
     travelled sideways since the pick-up says its level, so a drag straight
     up or down keeps it where it was in the outline. */
  function moveTo(e: React.DragEvent, over: string) {
    const h = held.current
    if (!h) return
    const dx = e.clientX - h.x
    const pull = h.sub ? (dx > -PULL ? "in" : "head") : dx > PULL ? "in" : "out"
    const next = place(items, h.id, over, pull, h.sub)
    if (!same(next, items)) onChange(next, h.run)
  }

  const row = ({ item, sub }: Row) => {
    const going = ticking[item.id]
    const faded = item.working && !item.done && !going
    return (
      <div key={item.id} className="sn-fold" data-gone={going === "fold" || undefined}>
        <div
          onDragOver={(e) => {
            if (!dragging || item.done) return
            e.preventDefault()
            e.dataTransfer.dropEffect = "move"
            moveTo(e, item.id)
          }}
          onDrop={(e) => e.preventDefault()}
          className={cn(
            "group/item relative flex items-start gap-3 rounded-sm py-1 pr-1 transition-[background-color,opacity,padding] duration-(--dur-tap) focus-within:bg-foreground/[0.03]",
            sub ? "pl-[54px]" : "pl-6",
            dragging === item.id && "opacity-50",
            risen.includes(item.id) && "sn-anim-rise",
          )}
        >
          {!readOnly && !item.done && (
            <button
              draggable
              tabIndex={-1}
              aria-label={`Move ${item.text || "item"}`}
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move"
                e.dataTransfer.setData("text/plain", item.text)
                const r = e.currentTarget.parentElement
                if (r) e.dataTransfer.setDragImage(r, 16, r.offsetHeight / 2)
                held.current = { id: item.id, x: e.clientX, sub, run: `drag:${uid()}` }
                setDragging(item.id)
              }}
              onDragEnd={() => {
                held.current = null
                setDragging(null)
              }}
              className={cn("absolute top-1 grid h-6 w-4 cursor-grab place-items-center text-ink-quiet opacity-0 transition-[opacity,left] duration-(--dur-tap) group-hover/item:opacity-100 active:cursor-grabbing", sub ? "left-[31px]" : "left-1")}
            >
              <GripVertical className="size-3.5" aria-hidden />
            </button>
          )}
          <Tick
            checked={item.done || !!going}
            settled={item.done}
            disabled={readOnly}
            aria-label={item.text || "Item"}
            onCheckedChange={() => tick(item)}
            className={cn("mt-1 transition-opacity duration-(--dur-tap)", going && "sn-anim-box-on", faded && "opacity-40")}
          />
          <div className={cn("relative min-w-0 flex-1 transition-opacity duration-(--dur-tap)", faded && "opacity-40")}>
            <textarea
              ref={(el) => {
                if (!el) return
                fields.current.set(item.id, el)
                grow(el)
                return () => void fields.current.delete(item.id)
              }}
              rows={1}
              value={item.text}
              readOnly={readOnly}
              onChange={(e) => {
                set(item.id, { text: e.target.value.replace(/\n/g, " ") }, `type:${item.id}`)
                grow(e.target)
              }}
              onKeyDown={(e) => key(e, item)}
              onPaste={(e) => paste(e, item)}
              aria-label="List item"
              className={cn(
                "block w-full resize-none overflow-hidden bg-transparent text-note leading-note outline-none",
                item.done && "text-ink-quiet line-through decoration-keyline",
                going && "text-transparent",
              )}
            />
            {going && (
              <p className="pointer-events-none absolute inset-0 text-note leading-note text-ink-quiet" aria-hidden>
                <Strike text={item.text} />
              </p>
            )}
          </div>
          {!item.done && (readOnly ? item.working && (
            <InBox className="h-6 w-6 text-ink-quiet">
              <Clock className="size-3.5" aria-label="Working on it" />
            </InBox>
          ) : (
            <Button
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              aria-pressed={!!item.working}
              aria-label={item.working ? `${item.text || "Item"}: not working on it` : `Working on ${item.text || "item"}`}
              title={item.working ? "Working on it" : "Mark as working on it"}
              onClick={() => set(item.id, { working: !item.working || undefined })}
              className={cn(
                "hover:bg-foreground/5",
                item.working ? "text-foreground" : "text-ink-quiet opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100",
              )}
            >
              <Clock />
            </Button>
          ))}
          {!item.done && (readOnly ? item.star && (
            <InBox className="h-6 w-6 text-primary">
              <Star className="size-3.5 fill-current" aria-label="Goes first" />
            </InBox>
          ) : (
            <Button
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              aria-pressed={!!item.star}
              aria-label={item.star ? `Take the star off ${item.text || "item"}` : `Star ${item.text || "item"}: goes first`}
              title={item.star ? "Goes first" : "Star: goes first"}
              onClick={() => toggleStar(item)}
              className={cn(
                "overflow-visible hover:bg-foreground/5",
                item.star ? "text-primary hover:text-(--primary-pressed)" : "text-ink-quiet opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100",
              )}
            >
              <span key={item.star ? `on-${burst?.id === item.id ? burst.n : 0}` : "off"} className={cn("sn-star-fx", item.star && burst?.id === item.id && "sn-anim-star")}>
                <Star className={cn(item.star && "fill-current")} />
              </span>
            </Button>
          ))}
          {!readOnly && (
            <Button
              variant="ghost"
              size="icon-xs"
              tabIndex={-1}
              aria-label={`Remove ${item.text || "item"}`}
              onClick={() => onChange(drop(items, item.id))}
              className="text-ink-quiet opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100 hover:bg-foreground/5"
            >
              <X />
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div ref={root} className="flex flex-col">
      {openRows.map(row)}
      {!readOnly && (
        <label className="flex cursor-text items-start gap-3 py-1 pr-1 pl-6 text-ink-quiet focus-within:text-foreground">
          <InBox className="h-6">
            <Plus className="size-4" aria-hidden />
          </InBox>
          <textarea
            ref={adder}
            rows={1}
            value=""
            onChange={(e) => {
              const text = e.target.value.replace(/\n/g, "")
              if (!text) return
              const added = { id: uid(), text, done: false }
              onChange([...items, added])
              setFocus({ id: added.id, at: text.length })
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault()
              if (e.key === "ArrowUp" && open.length) {
                e.preventDefault()
                setFocus({ id: open[open.length - 1].id, at: Infinity })
              }
              if (e.key === "Backspace" && open.length) {
                e.preventDefault()
                setFocus({ id: open[open.length - 1].id, at: Infinity })
              }
            }}
            onPaste={(e) => paste(e, null)}
            placeholder="List item"
            aria-label="Add a list item"
            className="min-w-0 flex-1 resize-none overflow-hidden bg-transparent text-note leading-note outline-none placeholder:text-ink-quiet"
          />
        </label>
      )}
      {done.length > 0 && (
        <div className={cn("flex flex-col", (open.length > 0 || !readOnly) && "mt-2 border-t border-foreground/10 pt-2")}>
          <button
            onClick={() => setFolded((f) => !f)}
            aria-expanded={!folded}
            className="flex items-center gap-3 self-start rounded-sm py-1 pr-2 pl-6 text-[13px] text-ink-quiet outline-none transition-colors duration-(--dur-tap) hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {/* The chevron sits in the box column, the words in the text column. */}
            <InBox>
              <ChevronDown className={cn("size-4 transition-transform duration-(--dur-card)", folded && "-rotate-90")} aria-hidden />
            </InBox>
            <span key={bumps} className={cn(bumps > 0 && "sn-anim-bump")}>{done.length}</span> checked
          </button>
          <div className={cn("grid transition-[grid-template-rows] duration-(--dur-drawer) ease-(--ease-out-soft)", folded ? "grid-rows-[0fr]" : "grid-rows-[1fr]")}>
            <div className="min-h-0 overflow-hidden">{doneRows.map(row)}</div>
          </div>
        </div>
      )}
    </div>
  )
}

/* Words with a line drawn through them, left to right, line by line. */
function Strike({ text }: { text: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const f = requestAnimationFrame(() => setOn(true))
    return () => cancelAnimationFrame(f)
  }, [])
  return (
    <span className="sn-strike sn-strike-quiet [box-decoration-break:clone]" data-on={on || undefined}>
      {text}
    </span>
  )
}

/* The list as its card shows it: the open items, ticked from the card, and
   how many are done. An item's words carry `data-caret`, so a click on them
   opens the note with the caret there. When the last item is ticked the
   count line says so, with a green check drawn on. */
export function ChecklistPreview({ items, onTick, readOnly }: { items: Item[]; onTick: (ids: string[]) => void; readOnly?: boolean }) {
  const [ticking, startTick] = useTicking(onTick)
  const open = outline(items, false)
  const done = items.length - open.length
  const shown = open.slice(0, 8)
  const bumps = useGrew(done)
  const finished = open.length === 0 && done > 0
  return (
    // Rows pad themselves rather than sit in a gap, so one folding away
    // leaves no space; the negative margin keeps the card's own spacing.
    <div className="-my-1 flex flex-col">
      {shown.map(({ item: i, sub }) => {
        const going = ticking[i.id]
        return (
          <div key={i.id} className="sn-fold" data-gone={going === "fold" || undefined}>
            <div className={cn("flex items-start gap-3 py-1", sub && "pl-[30px]")}>
              <Tick
                checked={!!going}
                disabled={readOnly}
                aria-label={`Tick ${i.text}`}
                onClick={(e) => e.stopPropagation()}
                onCheckedChange={() => startTick(ticks(items, i.id))}
                className={cn("mt-1", going && "sn-anim-box-on", i.working && !going && "opacity-40")}
              />
              <span data-caret={`item:${i.id}`} className={cn("min-w-0 flex-1 cursor-text text-note leading-note break-words", going && "text-ink-quiet", i.working && !going && "opacity-40")}>
                {going ? <Strike text={i.text} /> : i.text}
              </span>
              {i.working && !going && (
                <InBox className="h-6 text-ink-quiet">
                  <Clock className="size-3" aria-label="Working on it" />
                </InBox>
              )}
              {i.star && (
                <InBox className="h-6 text-primary">
                  <Star className="size-3 fill-current" aria-label="Goes first" />
                </InBox>
              )}
            </div>
          </div>
        )
      })}
      {open.length > shown.length && <span className="py-1 pl-7 text-note leading-none text-ink-quiet">…</span>}
      {/* Done items fold to one line: a tick in the box column, the count in the text column. */}
      {done > 0 && (
        <span className={cn("flex items-center gap-3 text-[13px] text-ink-quiet", finished ? "py-1" : "pt-2 pb-1")}>
          <InBox>
            <Check key={finished ? `all-${bumps}` : "some"} className={cn("size-3.5", finished && bumps > 0 && "sn-anim-check-draw")} aria-hidden />
          </InBox>
          <span>
            {finished && <span className="font-medium">All done · </span>}
            <span key={bumps} className={cn(bumps > 0 && "sn-anim-bump")}>{done}</span> checked
          </span>
        </span>
      )}
    </div>
  )
}
