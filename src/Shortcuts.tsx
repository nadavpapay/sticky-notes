import { useEffect, useState } from "react"
import { Keyboard } from "lucide-react"
import { HoverCard } from "radix-ui"

import { Button } from "./ui/button"
import { MENU } from "./Tools"
import { usePortal } from "./lib/portal"
import { cn } from "./lib/cn"

/* Every key the board answers to, one hover away in the corner. Hovering the
   button shows them and moving off hides them; `?` keeps them up until Esc
   or `?` again. Shown by <StickyNotes shortcutsHelp />. */

const GROUPS: { name: string; keys: [string, string][] }[] = [
  {
    name: "Anywhere",
    keys: [
      ["New note", "C"],
      ["New list", "L"],
      ["Show shortcuts", "?"],
    ],
  },
  {
    name: "Notes",
    keys: [
      ["Next or previous note", "J  K"],
      ["Open note", "Enter"],
      ["Archive or unarchive", "E"],
      ["Pin or unpin", "F"],
      ["Delete", "#"],
      ["Undo or redo", "⌘Z  ⇧⌘Z"],
    ],
  },
  {
    name: "In a note",
    keys: [
      ["Close", "Esc  ⌘Enter"],
      ["New list item", "Enter"],
      ["Join with the item above", "⌫"],
      ["Make it a sub-item", "Tab"],
      ["Take it out", "⇧Tab"],
      ["Undo or redo in a list", "⌘Z  ⇧⌘Z"],
    ],
  },
]

export function Shortcuts() {
  const layer = usePortal()
  const [hover, setHover] = useState(false)
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null
      if (el && (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable)) return
      if (e.key === "?") {
        e.preventDefault()
        setPinned((p) => !p)
      } else if (e.key === "Escape") setPinned(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  return (
    <HoverCard.Root open={hover || pinned} onOpenChange={setHover} openDelay={80} closeDelay={160}>
      <HoverCard.Trigger asChild>
        <Button
          variant="neutral"
          size="icon"
          aria-label="Keyboard shortcuts"
          onClick={() => setPinned((p) => !p)}
          className="fixed right-6 bottom-6 z-30 text-ink-quiet hover:text-foreground max-sm:hidden"
        >
          <Keyboard />
        </Button>
      </HoverCard.Trigger>
      <HoverCard.Portal container={layer}>
        <HoverCard.Content side="top" align="end" sideOffset={8} className={cn(MENU, "flex w-72 flex-col gap-3 p-4")}>
          {GROUPS.map((g) => (
            <div key={g.name} className="flex flex-col gap-2">
              <p className="text-[13px] font-semibold">{g.name}</p>
              {g.keys.map(([what, key]) => (
                <div key={what + key} className="flex items-center justify-between gap-3 text-[13px] text-muted-foreground">
                  <span>{what}</span>
                  <span className="flex gap-1">
                    {key.split("  ").map((k) => (
                      <kbd key={k} className="min-w-6 rounded-sm bg-muted px-2 text-center font-sans text-xs leading-5 font-medium text-foreground">
                        {k}
                      </kbd>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  )
}
