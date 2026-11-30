import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react"

import { cn } from "./lib/cn"
import type { Note } from "./store"

/* Notes laid out the way Keep lays them out: left to right, each into the
   shortest column, so a row of short notes reads across before a long one
   pushes its column down. CSS columns fill top to bottom, which reads in the
   wrong order, so the grid places every card itself and slides it when its
   place changes.

   A card picked up follows the pointer, and the others make room for it as
   it passes over them. Nothing is saved until it is put down. */

const MIN = 236
const GAP = 12

type Drag = { id: string; dx: number; dy: number; x: number; y: number; order: string[]; over: string | null }

export function Grid({ notes, hidden, disabled, onMove, children }: {
  notes: Note[]
  /* A note that is open in the editor keeps its place but is not drawn. */
  hidden?: string | null
  disabled?: boolean
  onMove: (id: string, to: number) => void
  children: (note: Note, dragging: boolean) => ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const heights = useRef(new Map<string, number>())
  const cards = useRef(new Map<string, HTMLDivElement>())
  const refs = useRef(new Map<string, (el: HTMLDivElement | null) => void>())
  const [, remeasure] = useReducer((n: number) => n + 1, 0)
  const [drag, setDrag] = useState<Drag | null>(null)
  const dragRef = useRef(drag)
  dragRef.current = drag
  /* Cards placed in an earlier frame slide; a new one appears where it lands. */
  const placed = useRef(new Set<string>())
  const justDropped = useRef(false)
  /* The first moments after the grid appears, while the saved copy gives
     way to the server's, settle without sliding. */
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setSettled(true), 1200)
    return () => clearTimeout(t)
  }, [])

  /* While a card is changing height (a row folding away, a line wrapping),
     the cards under it follow it frame by frame rather than slide after it,
     which made them trail behind and land late. */
  const [following, setFollowing] = useState(false)
  const followEnd = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(followEnd.current), [])

  const watch = useMemo(
    () =>
      new ResizeObserver((entries) => {
        let changed = false
        for (const e of entries) {
          const el = e.target as HTMLElement
          if (el === box.current) {
            setWidth(el.clientWidth)
            continue
          }
          const id = el.dataset.note
          const h = el.offsetHeight
          if (id && heights.current.get(id) !== h) {
            heights.current.set(id, h)
            changed = true
          }
        }
        if (changed) {
          setFollowing(true)
          clearTimeout(followEnd.current)
          followEnd.current = setTimeout(() => setFollowing(false), 120)
          remeasure()
        }
      }),
    [],
  )
  useEffect(() => () => watch.disconnect(), [watch])

  useLayoutEffect(() => {
    if (!box.current) return
    setWidth(box.current.clientWidth)
    watch.observe(box.current)
  }, [watch])

  // Heights read before paint, so a card never flashes at the wrong place.
  useLayoutEffect(() => {
    let changed = false
    cards.current.forEach((el, id) => {
      const h = el.offsetHeight
      if (heights.current.get(id) !== h) {
        heights.current.set(id, h)
        changed = true
      }
    })
    if (changed) remeasure()
  })

  const order = drag?.order ?? notes.map((n) => n.id)
  const cols = Math.max(1, Math.floor((width + GAP) / (MIN + GAP)))
  const w = cols > 0 && width > 0 ? (width - GAP * (cols - 1)) / cols : MIN

  const tops = Array(cols).fill(0) as number[]
  const at = new Map<string, { x: number; y: number }>()
  for (const id of order) {
    const c = tops.indexOf(Math.min(...tops))
    at.set(id, { x: c * (w + GAP), y: tops[c] })
    tops[c] += (heights.current.get(id) ?? 0) + GAP
  }
  const layout = { at, height: Math.max(0, Math.max(...tops) - GAP), w }
  // The pointer's handlers outlive the render that made them.
  const layoutRef = useRef(layout)
  layoutRef.current = layout

  useEffect(() => {
    order.forEach((id) => placed.current.add(id))
  })

  function point(e: PointerEvent) {
    const r = box.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  function down(e: React.PointerEvent, id: string) {
    if (disabled || e.button !== 0 || (e.target as HTMLElement).closest("button, a, input, textarea, [role=checkbox]")) return
    const start = { x: e.clientX, y: e.clientY }
    const at = layout.at.get(id)!
    const p0 = point(e.nativeEvent)
    let live = false

    const move = (ev: PointerEvent) => {
      if (!live) {
        if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 6) return
        live = true
        document.body.style.cursor = "grabbing"
        setDrag({ id, dx: p0.x - at.x, dy: p0.y - at.y, x: at.x, y: at.y, order: notes.map((n) => n.id), over: null })
      }
      const p = point(ev)
      setDrag((d) => {
        if (!d) return d
        const x = p.x - d.dx
        const y = p.y - d.dy
        // The card under the pointer, in the layout as it stands now.
        const { at, w } = layoutRef.current
        let over: string | null = null
        for (const other of d.order) {
          if (other === d.id) continue
          const o = at.get(other)
          const h = heights.current.get(other) ?? 0
          if (o && p.x >= o.x && p.x <= o.x + w && p.y >= o.y && p.y <= o.y + h) over = other
        }
        if (!over || over === d.over) return { ...d, x, y, over }
        const next = d.order.filter((o) => o !== d.id)
        const to = next.indexOf(over) + (d.order.indexOf(over) > d.order.indexOf(d.id) ? 1 : 0)
        next.splice(to, 0, d.id)
        return { ...d, x, y, over, order: next }
      })
    }
    const up = () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      document.body.style.cursor = ""
      if (!live) return
      justDropped.current = true
      setTimeout(() => (justDropped.current = false), 0)
      const d = dragRef.current
      setDrag(null)
      if (!d) return
      const to = d.order.indexOf(d.id)
      if (to !== notes.findIndex((n) => n.id === d.id)) onMove(d.id, to)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
  }

  const byId = new Map(notes.map((n) => [n.id, n]))

  // One ref per card for its life, so a render never forgets its height.
  function refFor(id: string) {
    let fn = refs.current.get(id)
    if (!fn) {
      fn = (el: HTMLDivElement | null) => {
        const was = cards.current.get(id)
        if (was && was !== el) {
          watch.unobserve(was)
          cards.current.delete(id)
        }
        if (el) {
          cards.current.set(id, el)
          watch.observe(el)
        }
      }
      refs.current.set(id, fn)
    }
    return fn
  }

  return (
    <div ref={box} className="relative" style={{ height: layout.height }}>
      {order.map((id) => {
        const note = byId.get(id)
        if (!note) return null
        const lifted = drag?.id === id
        const at = lifted ? { x: drag.x, y: drag.y } : layout.at.get(id) ?? { x: 0, y: 0 }
        const slide = settled && placed.current.has(id) && !lifted && !following
        return (
          <div
            key={id}
            data-note={id}
            ref={refFor(id)}
            onPointerDown={(e) => down(e, id)}
            onClickCapture={(e) => {
              if (justDropped.current) {
                e.stopPropagation()
                e.preventDefault()
              }
            }}
            style={{ width: w, transform: `translate3d(${at.x}px, ${at.y}px, 0)` }}
            className={cn(
              "absolute top-0 left-0",
              slide && "transition-transform duration-(--dur-drawer) ease-(--ease-out-soft)",
              lifted ? "z-20" : "z-0",
              hidden === id && "invisible",
              settled && !placed.current.has(id) && "sn-anim-rise",
            )}
          >
            {children(note, lifted)}
          </div>
        )
      })}
    </div>
  )
}
