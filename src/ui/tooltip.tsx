import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import { usePortal } from "../lib/portal"

/* A tool that is only an icon says what it does here, and the key that does
   the same, so the shortcut is learnt by using the button. Small, dark, quick
   to come and go. */

export const TipProvider = ({ children }: { children: React.ReactNode }) => (
  <TooltipPrimitive.Provider delayDuration={500} skipDelayDuration={300}>
    {children}
  </TooltipPrimitive.Provider>
)

/* It stays away while its own menu is open, and does not come back when a
   closing menu hands the focus back without the pointer there, so Esc is
   never spent on a tooltip. */
export function Tip({ label, keys, side = "bottom", children }: { label: string; keys?: string; side?: "top" | "bottom"; children: React.ReactNode }) {
  const layer = usePortal()
  const [open, setOpen] = React.useState(false)
  const trigger = React.useRef<HTMLElement>(null)
  return (
    <TooltipPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        const el = trigger.current
        if (next && el && (el.getAttribute("aria-expanded") === "true" || !el.matches(":hover"))) return
        setOpen(next)
      }}
    >
      <TooltipPrimitive.Trigger asChild ref={trigger as React.Ref<HTMLButtonElement>}>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={layer}>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className="sn-anim-fade z-[60] flex items-center gap-2 rounded-sm bg-foreground px-2 py-1 text-xs font-medium text-background select-none"
        >
          {label}
          {keys && <kbd className="font-sans text-background/60">{keys}</kbd>}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}
