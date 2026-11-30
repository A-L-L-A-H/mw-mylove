"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dialog as RadixDialog } from "radix-ui";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export const Sheet = RadixDialog.Root;
export const SheetTrigger = RadixDialog.Trigger;
export const SheetClose = RadixDialog.Close;
export function SheetContent({ className, children, side: _side, fx = "auto", ...props }) {
    const pfx = useComponentPixelFx({
        kind: "sheet",
        fx,
        placement: "background",
    });
    return (_jsxs(RadixDialog.Portal, { children: [_jsx(RadixDialog.Overlay, { className: "mw-ui-overlay" }), _jsxs(RadixDialog.Content, { className: cn("mw-ui-sheet-content", className), ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, children] })] }));
}
export function SheetHeader({ style, ...props }) {
    return (_jsx("div", { style: { display: "grid", gap: "0.35rem", ...style }, ...props }));
}
export function SheetFooter({ style, ...props }) {
    return (_jsx("div", { style: {
            marginTop: "auto",
            display: "flex",
            justifyContent: "flex-end",
            gap: "0.5rem",
            ...style,
        }, ...props }));
}
export function SheetTitle({ style, ...props }) {
    return (_jsx(RadixDialog.Title, { style: { margin: 0, fontSize: "1.08rem", fontWeight: 700, ...style }, ...props }));
}
export function SheetDescription({ style, ...props }) {
    return (_jsx(RadixDialog.Description, { style: {
            margin: 0,
            fontSize: "0.86rem",
            color: "var(--mw-muted-foreground)",
            ...style,
        }, ...props }));
}





