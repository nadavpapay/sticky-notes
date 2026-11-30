import { useCallback, useEffect, useRef, useState } from "react"

import { uid } from "./lib/uid"

/* The notes, and where they are kept.

   Every note is painted at once from the copy in this browser (localStorage),
   so the board never waits. That copy is all there is unless a `storage`
   adapter is given; then each changed note is also sent there, one note at a
   time, so two devices editing different notes never undo each other.

   Every note carries `updated`, the moment it last changed for any reason, and
   the newer copy of a note always wins. `edited` is when its words last
   changed, which is what the note says about itself. A note deleted for good
   stays behind as a tombstone (`gone`), so a tab or device that was away
   cannot bring it back. Other tabs of the same page follow along. */

/* `parent` makes an item a sub-item of that one, one level deep (see outline.ts).
   `star` marks an item that goes first; starred items sit at the top.
   `working` marks one already under way, so it fades and the untouched stand out.
   `doneAt` is when it was ticked. */
export type Item = { id: string; text: string; done: boolean; parent?: string; star?: boolean; working?: boolean; doneAt?: number }
export const PAPERS = ["yellow", "pink", "blue", "green", "lilac"] as const
export type Paper = (typeof PAPERS)[number]

export type Note = {
  id: string
  title: string
  body: string
  /* A list note has items and no body. */
  items?: Item[]
  color?: Paper
  labels: string[]
  pinned: boolean
  archived: boolean
  /* Folded down to its title on the board. The editor always opens it whole. */
  collapsed?: boolean
  /* When it was put in Trash. Notes there are deleted after a week. */
  trashed?: number
  /* Higher comes first. Fractional, so a move changes one note. */
  order: number
  edited: number
  updated: number
  gone?: undefined
}
export type Gone = { id: string; gone: true; updated: number }
export type Stored = Note | Gone

/* "local": kept in this browser only. "shared": the adapter has it.
   "failed": the adapter could not be reached; the browser still has it. */
export type Sync = "local" | "shared" | "failed"

/** Somewhere other than this browser to keep the notes. */
export type NotesStorage = {
  /** Every note held, tombstones included. */
  load: () => Promise<Stored[]>
  /** Saves these notes and resolves with the copy now held of each, in the
      same order. Where the held copy is newer (`updated`), return that one. */
  save: (notes: Stored[]) => Promise<Stored[]>
}

/** A server that answers `GET url` and `POST url` with `{ notes: Stored[] }`,
    keeping the newer copy of each note. `server/notes-server.mjs` is one. */
export function httpStorage(url: string, init: RequestInit = {}): NotesStorage {
  const call = async (req: RequestInit) => {
    const res = await fetch(url, { ...init, ...req, headers: { "Content-Type": "application/json", ...init.headers, ...req.headers } })
    if (!res.ok) throw new Error(`Notes storage answered ${res.status}`)
    return ((await res.json()) as { notes: Stored[] }).notes
  }
  return {
    load: () => call({ method: "GET", cache: "no-store" }),
    save: (notes) => {
      const body = JSON.stringify({ notes })
      // keepalive lets a save finish as the page closes, up to 64 KB.
      return call({ method: "POST", body, keepalive: body.length < 60_000 })
    },
  }
}

const WEEK = 7 * 864e5

export const live = (s: Stored | undefined): s is Note => !!s && !s.gone
export const empty = (n: Note) => !n.title.trim() && !n.body.trim() && !(n.items ?? []).some((i) => i.text.trim())

function local<T>(fn: () => T, fallback: T): T {
  try {
    return fn()
  } catch {
    return fallback
  }
}

type Cache = { notes: Record<string, Stored>; pending: string[]; sent: string[] }

function read(raw: string | null): Cache {
  const doc = local(() => JSON.parse(raw ?? "null"), null) as Cache | null
  if (!doc || typeof doc.notes !== "object" || !doc.notes) return { notes: {}, pending: [], sent: [] }
  return { notes: doc.notes, pending: doc.pending ?? [], sent: doc.sent ?? [] }
}

/* A fresh note, first in its section. */
export function blank(notes: Record<string, Stored>, init: Partial<Note> = {}): Note {
  const top = Math.max(0, ...Object.values(notes).filter(live).map((n) => n.order))
  const now = Date.now()
  return { id: uid() + uid(), title: "", body: "", labels: [], pinned: false, archived: false, order: top + 1, edited: now, updated: now, ...init }
}

/* Trash older than a week becomes a tombstone, and a draft left empty from a
   tab that closed mid-way disappears. Returns the ids that changed. */
function tidy(next: Record<string, Stored>, keepIds: Set<string>) {
  const now = Date.now()
  const changed: string[] = []
  for (const id of Object.keys(next)) {
    const n = next[id]
    if (!live(n) || keepIds.has(id)) continue
    if (n.trashed && now - n.trashed > WEEK) {
      next[id] = { id, gone: true, updated: now }
      changed.push(id)
    } else if (empty(n) && now - n.edited > 60_000) delete next[id]
  }
  return changed
}

export function useNotes(storage: NotesStorage | undefined, key: string) {
  /* Only whether there is an adapter matters to the effects, so one made
     afresh on every render does not restart them. */
  const remoteOn = !!storage
  const [start] = useState(() => read(local(() => localStorage.getItem(key), null)))
  const [notes, setNotes] = useState<Record<string, Stored>>(start.notes)
  const [sync, setSync] = useState<Sync>(storage ? "shared" : "local")
  const ref = useRef(notes)
  ref.current = notes
  const store = useRef(storage)
  store.current = storage
  /* Notes changed here and not yet taken by the adapter, and every note the
     adapter has ever been sent, so an untouched draft can vanish quietly. */
  const pending = useRef(new Set(start.pending))
  const sent = useRef(new Set(start.sent))
  /* The note open in the editor: a merge never writes over it. */
  const open = useRef<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const keep = useCallback((next: Record<string, Stored>) => {
    ref.current = next
    setNotes(next)
    local(() => localStorage.setItem(key, JSON.stringify({ notes: next, pending: [...pending.current], sent: [...sent.current] })), undefined)
  }, [key])

  const flush = useCallback(async () => {
    clearTimeout(timer.current)
    const remote = store.current
    if (!remote) {
      pending.current.clear()
      return
    }
    const batch = [...pending.current].map((id) => ref.current[id]).filter(Boolean)
    if (!batch.length) return
    batch.forEach((n) => sent.current.add(n.id))
    try {
      const kept = await remote.save(batch)
      const next = { ...ref.current }
      kept.forEach((k, i) => {
        const mine = next[k.id]
        if (mine && mine.updated === batch[i]?.updated) pending.current.delete(k.id)
        // Another device's newer copy got there first: it wins, unless this
        // note is open and has moved on since.
        if (mine && k.updated > mine.updated && k.id !== open.current) next[k.id] = k
      })
      keep(next)
      setSync("shared")
    } catch {
      setSync("failed")
    }
  }, [keep])

  const queue = useCallback((ids: string[]) => {
    ids.forEach((id) => pending.current.add(id))
    clearTimeout(timer.current)
    timer.current = setTimeout(() => void flush(), 400)
  }, [flush])

  const pull = useCallback(async () => {
    const remote = store.current
    if (!remote) {
      const next = { ...ref.current }
      const changed = tidy(next, new Set(open.current ? [open.current] : []))
      if (changed.length || Object.keys(next).length !== Object.keys(ref.current).length) keep(next)
      return
    }
    try {
      const theirs = await remote.load()
      const next = { ...ref.current }
      const seen = new Set<string>()
      for (const s of theirs) {
        seen.add(s.id)
        sent.current.add(s.id)
        const mine = next[s.id]
        if (mine && (pending.current.has(s.id) || s.id === open.current) && mine.updated >= s.updated) continue
        if (!mine || s.updated > mine.updated) next[s.id] = s
      }
      // Anything here the adapter has never had goes up now.
      const missing = Object.keys(next).filter((id) => !seen.has(id) && !sent.current.has(id) && live(next[id]) && !empty(next[id] as Note))
      const expired = tidy(next, new Set([...pending.current, ...(open.current ? [open.current] : [])]))
      keep(next)
      setSync("shared")
      if (missing.length || expired.length) queue([...missing, ...expired])
      else void flush()
    } catch {
      setSync("failed")
    }
  }, [flush, keep, queue])

  useEffect(() => {
    setSync(remoteOn ? "shared" : "local")
    void pull()
    if (!remoteOn) return
    const visible = () => {
      if (document.visibilityState === "visible") void pull()
      else void flush()
    }
    const away = () => void flush()
    const tick = setInterval(() => document.visibilityState === "visible" && void pull(), 30_000)
    document.addEventListener("visibilitychange", visible)
    window.addEventListener("pagehide", away)
    return () => {
      clearInterval(tick)
      document.removeEventListener("visibilitychange", visible)
      window.removeEventListener("pagehide", away)
      void flush()
    }
  }, [remoteOn, pull, flush])

  /* Another tab of this page saved: take its newer notes. */
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key !== key || !e.newValue) return
      const theirs = read(e.newValue).notes
      const next = { ...ref.current }
      let changed = false
      for (const [id, s] of Object.entries(theirs)) {
        const mine = next[id]
        if (id === open.current && mine) continue
        if (!mine || s.updated > mine.updated) {
          next[id] = s
          changed = true
        }
      }
      if (changed) {
        ref.current = next
        setNotes(next)
      }
    }
    window.addEventListener("storage", on)
    return () => window.removeEventListener("storage", on)
  }, [key])

  /* Puts notes as given, stamped now. A draft that has never had words in it
     stays on this device until it does. */
  const put = useCallback((list: Stored[]) => {
    const now = Date.now()
    const next = { ...ref.current }
    const ids: string[] = []
    for (const n of list) {
      const stamped = { ...n, updated: Math.max(now, (ref.current[n.id]?.updated ?? 0) + 1) } as Stored
      next[n.id] = stamped
      if (live(stamped) && empty(stamped) && !sent.current.has(n.id)) continue
      ids.push(n.id)
    }
    keep(next)
    if (ids.length) queue(ids)
  }, [keep, queue])

  const update = useCallback((id: string, patch: Partial<Note>, words = false) => {
    const n = ref.current[id]
    if (!live(n)) return
    put([{ ...n, ...patch, ...(words ? { edited: Date.now() } : {}) }])
  }, [put])

  /* Gone for good. A draft nobody else has seen just disappears; anything
     else leaves a tombstone, so other tabs and devices let it go too. */
  const remove = useCallback((ids: string[]) => {
    const unseen = (id: string) => {
      const n = ref.current[id]
      return store.current ? !sent.current.has(id) && !pending.current.has(id) : live(n) && empty(n)
    }
    const quiet = ids.filter(unseen)
    if (quiet.length) {
      const next = { ...ref.current }
      quiet.forEach((id) => delete next[id])
      keep(next)
    }
    put(ids.filter((id) => !quiet.includes(id)).map((id) => ({ id, gone: true, updated: 0 })))
  }, [keep, put])

  return { notes, sync, put, update, remove, open, all: () => ref.current }
}

/* Where a note lands when moved to `to` among `list` (sorted first to last):
   between its new neighbours, so only it changes. */
export function orderAt(list: Note[], id: string, to: number) {
  const rest = list.filter((n) => n.id !== id)
  const before = rest[to - 1]
  const after = rest[to]
  if (before && after) return (before.order + after.order) / 2
  if (before) return before.order - 1
  if (after) return after.order + 1
  return Date.now()
}

/* Words with a web address in them, split so the address can be a link. */
export function linked(text: string) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) => ({ part, link: i % 2 === 1 }))
}

export function editedAt(t: number) {
  const d = new Date(t)
  const now = new Date()
  const time = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
  if (d.toDateString() === now.toDateString()) return `Edited ${time}`
  const yesterday = new Date(now.getTime() - 864e5)
  if (d.toDateString() === yesterday.toDateString()) return `Edited yesterday, ${time}`
  return `Edited ${d.toLocaleDateString(undefined, { day: "numeric", month: "short", ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}) })}`
}
