/* A small copy of an element flies to a target, the Archive count for a
   note, which takes it in with a nudge. */
export function fly(from: HTMLElement, to: HTMLElement | null, bump = "sn-anim-take", layer: HTMLElement | null = null) {
  if (!to || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  const ghost = from.cloneNode(true) as HTMLElement
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${a.left}px`,
    top: `${a.top}px`,
    width: `${a.width}px`,
    height: `${a.height}px`,
    margin: "0",
    zIndex: "60",
    pointerEvents: "none",
    transformOrigin: "0 0",
  })
  ;(layer ?? document.body).appendChild(ghost)
  const dx = b.left + b.width / 2 - a.left
  const dy = b.top + b.height / 2 - a.top
  ghost
    .animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${dx * 0.6}px, ${dy * 0.45}px) scale(0.35)`, opacity: 0.85, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.04)`, opacity: 0 },
      ],
      { duration: 640, easing: "cubic-bezier(0.45, 0, 0.2, 1)" },
    )
    .finished.then(() => {
      ghost.remove()
      to.classList.remove(bump)
      void to.offsetWidth
      to.classList.add(bump)
      // Take it off once it has played, so nothing it sets outlives the nudge.
      to.addEventListener("animationend", () => to.classList.remove(bump), { once: true })
    })
}
