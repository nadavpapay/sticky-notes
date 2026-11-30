import { createContext, useContext } from "react"

/* Menus, tooltips, the open note and the toast are drawn at the end of the
   page so nothing can clip them. They go into one element that carries the
   board's own class, so they keep its look wherever the board sits. */
export const PortalContext = createContext<HTMLElement | null>(null)

export function usePortal(): HTMLElement | undefined {
  return useContext(PortalContext) ?? (typeof document === "undefined" ? undefined : document.body)
}
