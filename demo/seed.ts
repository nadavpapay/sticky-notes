import type { Note } from "../src"

/* A few notes for a first visit, so the demo shows what a board can hold. */
export function seed(key: string) {
  try {
    if (localStorage.getItem(key)) return
  } catch {
    return
  }
  const now = Date.now()
  const note = (n: Partial<Note> & { id: string; order: number }): Note => ({
    title: "", body: "", labels: [], pinned: false, archived: false, edited: now, updated: now, ...n,
  })
  const notes: Note[] = [
    note({ id: "welcome", order: 6, pinned: true, color: "yellow", title: "Welcome", body: "Click a note to write in it. Drag one to move it.\n\nPress C for a new note, L for a new list, and ? for every shortcut." }),
    note({
      id: "week", order: 5, pinned: true, title: "This week", labels: ["Work"],
      items: [
        { id: "w1", text: "Send the proposal", done: false, star: true },
        { id: "w2", text: "Review the draft", done: false, working: true },
        { id: "w3", text: "Book the room for Thursday", done: false },
        { id: "w4", text: "Agenda", done: false, parent: "w3" },
        { id: "w5", text: "Reply to the team", done: true, doneAt: now },
      ],
    }),
    note({ id: "shop", order: 4, color: "green", title: "Shopping", labels: ["Home"], items: [
      { id: "s1", text: "Oat milk", done: false },
      { id: "s2", text: "Lemons", done: false },
      { id: "s3", text: "Coffee beans", done: false },
    ] }),
    note({ id: "idea", order: 3, color: "pink", body: "Idea: a walk after lunch, every day this month." }),
    note({ id: "read", order: 2, color: "blue", title: "To read", body: "The long article Dana sent\nhttps://example.com", labels: ["Home"] }),
    note({ id: "quote", order: 1, color: "lilac", body: "Make it work, then make it nice." }),
  ]
  localStorage.setItem(key, JSON.stringify({ notes: Object.fromEntries(notes.map((n) => [n.id, n])), pending: [], sent: [] }))
}
