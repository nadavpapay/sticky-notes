import { StrictMode, useState } from "react"
import { createRoot } from "react-dom/client"

import { StickyNotes } from "../src"
import { seed } from "./seed"

const KEY = "sticky-notes-demo"
seed(KEY)

function Demo() {
  const [query, setQuery] = useState("")
  return (
    <main className="page">
      <header className="head">
        <h1>Sticky notes</h1>
        <input
          className="search"
          type="search"
          placeholder="Search notes"
          aria-label="Search notes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>
      <StickyNotes query={query} storageKey={KEY} shortcutsHelp />
    </main>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
)
