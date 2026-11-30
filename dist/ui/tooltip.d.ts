import * as React from "react";
export declare const TipProvider: ({ children }: {
    children: React.ReactNode;
}) => React.JSX.Element;
export declare function Tip({ label, keys, side, children }: {
    label: string;
    keys?: string;
    side?: "top" | "bottom";
    children: React.ReactNode;
}): React.JSX.Element;
