"use client";
import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { Popover as RadixPopover } from "radix-ui";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export const Popover = RadixPopover.Root;
export const PopoverTrigger = RadixPopover.Trigger;
export function PopoverContent({ className, sideOffset = 6, fx = "auto", children, ...props }) {
    const pfx = useComponentPixelFx({
        kind: "popover",
        fx,
        placement: "background",
    });
    return (_jsx(RadixPopover.Portal, { children: _jsxs(RadixPopover.Content, { sideOffset: sideOffset, className: cn("mw-ui-popover-content", className), ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, children] }) }));
}
export function PopoverHeader({ style, ...props }) {
    return (_jsx("div", { style: { display: "grid", gap: "0.25rem", padding: "0.35rem", ...style }, ...props }));
}
export function PopoverTitle({ style, ...props }) {
    return (_jsx("h4", { style: { margin: 0, fontSize: "0.9rem", fontWeight: 700, ...style }, ...props }));
}
export function PopoverDescription({ style, ...props }) {
    return (_jsx("p", { style: {
            margin: 0,
            fontSize: "0.8rem",
            color: "var(--mw-muted-foreground)",
            ...style,
        }, ...props }));
}





