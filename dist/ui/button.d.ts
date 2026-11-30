import * as React from "react";
import { type VariantProps } from "class-variance-authority";
declare const buttonVariants: (props?: ({
    variant?: "brand" | "neutral" | "outline" | "ghost" | "destructive" | "link" | null | undefined;
    size?: "xs" | "sm" | "default" | "lg" | "pill" | "icon-xs" | "icon-sm" | "icon" | "icon-lg" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
declare function Button({ className, variant, size, asChild, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
}): React.JSX.Element;
export { Button, buttonVariants };
