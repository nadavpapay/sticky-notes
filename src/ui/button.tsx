import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/cn"
import { Slot } from "radix-ui"

/* One button for the whole board. Call sites only place a button (width,
   alignment), never restyle it:

   - Every button is fully rounded, at every size.
   - A size sets height, padding, label and icon together; nothing else does.
   - Focus is one offset outline, the same on every variant. */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding font-medium whitespace-nowrap outline-none select-none [transition:translate_var(--dur-tap),box-shadow_var(--dur-tap),background-color_var(--dur-tap),border-color_var(--dur-tap),color_var(--dur-tap),opacity_var(--dur-tap)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground/40 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        brand:
          "border-primary bg-[image:var(--brand-fill)] text-primary-foreground shadow-[var(--lift-brand),var(--highlight-inset)] hover:-translate-y-px hover:shadow-[var(--lift-brand-up),var(--highlight-inset)] active:translate-y-0 active:bg-[image:none] active:bg-[var(--primary-pressed)] active:shadow-[var(--lift-brand),var(--highlight-inset)]",
        neutral:
          "border-border bg-secondary text-secondary-foreground shadow-[var(--lift-neutral),var(--highlight-inset)] hover:-translate-y-px hover:border-border-strong hover:shadow-[var(--lift-neutral-up),var(--highlight-inset)] active:translate-y-0 active:bg-muted active:shadow-[var(--lift-neutral),var(--highlight-inset)]",
        outline: "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted",
        ghost: "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        xs: "h-6 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1.5 px-3 text-[13px] [&_svg:not([class*='size-'])]:size-3.5",
        default: "h-8 gap-1.5 px-3.5 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-9 gap-2 px-4 text-sm [&_svg:not([class*='size-'])]:size-4",
        pill: "h-12 gap-3 px-6 text-base [&_svg:not([class*='size-'])]:size-4",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-8 [&_svg:not([class*='size-'])]:size-4",
        "icon-lg": "size-9 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "brand",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "brand",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
