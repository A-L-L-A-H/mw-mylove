"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, } from "./dialog.js";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
export function ConfirmDialog({ open, onOpenChange, title, description, warningBanner, consequence, confirmLabel = "Confirm", cancelLabel = "Cancel", destructive = false, busy = false, error, fx = "auto", onConfirm, onCancel, }) {
    const pfx = useComponentPixelFx({
        kind: "confirm-dialog",
        variant: destructive ? "destructive" : "default",
        fx,
        forceActive: open,
    });
    return (_jsx(Dialog, { open: open, onOpenChange: onOpenChange, children: _jsxs(DialogContent, { ...pfx.dataAttributes, children: [pfx.layer, _jsxs(DialogHeader, { children: [_jsx(DialogTitle, { children: title }), description ? (_jsx(DialogDescription, { children: description })) : null] }), warningBanner ? (_jsx("div", { role: "note", style: {
                        padding: "0.65rem 0.8rem",
                        border: "1.5px solid var(--mw-warning)",
                        background: "color-mix(in srgb, var(--mw-warning) 14%, var(--mw-surface))",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                    }, children: warningBanner })) : null, consequence ? (_jsx("p", { style: {
                        margin: 0,
                        fontSize: "0.84rem",
                        color: "var(--mw-muted-foreground)",
                    }, children: consequence })) : null, _jsxs(DialogFooter, { children: [_jsx(Button, { size: "sm", variant: "outline", onClick: () => onOpenChange?.(false), children: cancelLabel }), _jsx(Button, { size: "sm", variant: destructive ? "destructive" : "default", onClick: onConfirm, children: confirmLabel })] })] }) }));
}





