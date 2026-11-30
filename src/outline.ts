import type { Item } from "./store"

/* Sub-items, the way Keep does them: one level deep. An item with a `parent`
   sits indented under that item. The link is by id, so ticking and moving
   never change who belongs to whom.

   Each section of a list (open, checked) draws its items as an outline: an
   item, then its children in the same section. A child whose parent is in
   the other section stands on its own there, and goes back under its parent
   when they meet again. */

export type Row = { item: Item; sub: boolean }

/* Children only ever hang off an item that is not itself a child, and only
   off one that exists. */
export function tidy(items: Item[]): Item[] {
  const byId = new Map(items.map((i) => [i.id, i]))
  let changed = false
  const out = items.map((i) => {
    if (!i.parent) return i
    let p = byId.get(i.parent)
    if (p?.parent) p = byId.get(p.parent)
    const parent = p && p.id !== i.id && !p.parent ? p.id : undefined
    if (parent === i.parent) return i
    changed = true
    const { parent: _, ...rest } = i
    return parent ? { ...rest, parent } : rest
  })
  return changed ? out : items
}

/* One section drawn as an outline. */
export function outline(items: Item[], done: boolean): Row[] {
  const here = items.filter((i) => i.done === done)
  const ids = new Set(here.map((i) => i.id))
  const rows: Row[] = []
  for (const i of here) {
    if (i.parent && ids.has(i.parent)) continue
    rows.push({ item: i, sub: false })
    for (const c of here) if (c.parent === i.id) rows.push({ item: c, sub: true })
  }
  return rows
}

export const kids = (items: Item[], id: string) => items.filter((i) => i.parent === id)

/* Ticking an item ticks its open children with it. */
export function ticks(items: Item[], id: string): string[] {
  return [id, ...kids(items, id).filter((c) => !c.done).map((c) => c.id)]
}

/* Unticking an item brings its children back with it; unticking a child
   brings back its parent, since a parent that is done has nothing left. */
export function untick(items: Item[], id: string): Item[] {
  const item = items.find((i) => i.id === id)
  if (!item) return items
  const back = new Set([id, ...(item.parent ? [item.parent] : kids(items, id).map((c) => c.id))])
  return items.map((i) => (back.has(i.id) ? { ...i, done: false, doneAt: undefined } : i))
}

/* The open section rewritten from a new outline. Open items take the open
   items' places in the list in their new order, so checked items keep their
   spots and an unticked one returns where it was. */
function refill(items: Item[], rows: Row[]): Item[] {
  let root: string | undefined
  const open = rows.map(({ item, sub }, n) => {
    const { parent: _, ...rest } = item
    if (!sub || n === 0 || !root) {
      root = item.id
      return rest
    }
    return { ...rest, parent: root }
  })
  let k = 0
  return tidy(items.map((i) => (i.done ? i : open[k++])))
}

/* Where an item's group ends in an outline: the item and the children after it. */
function groupEnd(rows: Row[], at: number) {
  let end = at
  while (rows[end + 1]?.sub) end++
  return end
}

/* Tab: the item becomes a child of the item above. Its own children come
   along as its siblings, since there is only one level. */
export function indent(items: Item[], id: string): Item[] | null {
  const rows = outline(items, false)
  const at = rows.findIndex((r) => r.item.id === id)
  if (at < 1 || rows[at].sub) return null
  const end = groupEnd(rows, at)
  for (let n = at; n <= end; n++) rows[n] = { ...rows[n], sub: true }
  return refill(items, rows)
}

/* Shift-Tab: the child steps out where it stands and becomes a head, and
   the sub-items after it in its group become its own, as in Keep. */
export function outdent(items: Item[], id: string): Item[] | null {
  const rows = outline(items, false)
  const at = rows.findIndex((r) => r.item.id === id)
  if (at < 0 || !rows[at].sub) return null
  rows[at] = { ...rows[at], sub: false }
  return refill(items, rows)
}

/* A drag: the item (with its children, if it has any) moves to where it is
   held, and a pull right or left makes it a child or takes it out. A
   sub-item pulled left (`head`) becomes a head where it is held, and the
   sub-items below it become its own, the way Shift-Tab does it. `alone`
   moves the item without the children it has, which is how one picked up as
   a sub-item travels: what it took on as a head goes back when it moves on. */
export function place(items: Item[], id: string, over: string, pull: "in" | "out" | "head" | null, alone = false): Item[] {
  const rows = outline(items, false)
  const from = rows.findIndex((r) => r.item.id === id)
  const to = rows.findIndex((r) => r.item.id === over)
  if (from < 0 || to < 0) return items
  const parent = !rows[from].sub && !alone
  const block = rows.splice(from, parent ? groupEnd(rows, from) - from + 1 : 1)
  const hasKids = block.length > 1
  let at = rows.findIndex((r) => r.item.id === over)
  if (at < 0) at = Math.min(from, rows.length)
  else if (to > from) at += 1
  /* A parent with children cannot land inside another group. */
  if (hasKids && rows[at]?.sub) {
    while (rows[at]?.sub) at++
  }
  let sub = block[0].sub
  if (pull === "in" && !hasKids) sub = true
  if (pull === "out" || pull === "head") sub = false
  if (at === 0) sub = false
  /* Moved out in the middle of a group, it waits under the group instead,
     unless it was pulled left to head the rest of it. */
  if (!sub && rows[at]?.sub && !hasKids && pull !== "head") {
    if (pull === "out") while (rows[at]?.sub) at++
    else sub = true
  }
  block[0] = { ...block[0], sub }
  rows.splice(at, 0, ...block)
  return refill(items, rows)
}

/* An item going away, by delete or by joining the one above: its children
   move to `heir`, or stand on their own. */
export function drop(items: Item[], id: string, heir?: string): Item[] {
  return tidy(
    items
      .filter((i) => i.id !== id)
      .map((i) => {
        if (i.parent !== id) return i
        const { parent: _, ...rest } = i
        return heir ? { ...rest, parent: heir } : rest
      }),
  )
}

export const same = (a: Item[], b: Item[]) =>
  a.length === b.length && a.every((i, n) => i.id === b[n].id && i.parent === b[n].parent && i.done === b[n].done && i.text === b[n].text && !!i.star === !!b[n].star && !!i.working === !!b[n].working)
