import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

import { usePortal } from "../lib/portal"
import { Button } from "./button"

/* One line at the foot of the page saying what just happened, with the one
   thing that takes it back. It stays six seconds, and waits while the
   cursor is over it. A new one replaces the old. */

export function Toast({ text, action, onAction, onClose }: { text: string; action?: string; onAction?: () => void; onClose: () => void }) {
  const layer = usePortal()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const close = useRef(onClose)
  close.current = onClose
  const wait = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => close.current(), 6000)
  }
  useEffect(() => {
    wait()
    return () => clearTimeout(timer.current)
  }, [text])

  /* On the page itself, so no column it is called from can clip it. */
  return createPortal(
    <div
      role="status"
      onMouseEnter={() => clearTimeout(timer.current)}
      onMouseLeave={wait}
      className="sn-anim-rise fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-md bg-foreground py-2 pr-2 pl-4 text-sm text-background shadow-[var(--shadow-lifted)] max-sm:right-4 max-sm:left-4"
    >
      <span className="min-w-0 flex-1 pr-2">{text}</span>
      {action && (
        <button
          onClick={onAction}
          className="rounded-sm px-2 py-1 font-semibold text-primary outline-none transition-colors duration-(--dur-tap) hover:bg-background/10 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {action}
        </button>
      )}
      <Button variant="ghost" size="icon-xs" aria-label="Dismiss" onClick={onClose} className="text-background/60 hover:bg-background/10 hover:text-background">
        <X />
      </Button>
    </div>,
    layer ?? document.body,
  )
}
