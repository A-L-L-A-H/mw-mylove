"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
const MODE_OPTIONS = [
    {
        id: "workspace",
        title: "Workspace",
        description: "Full multi-pane desktop shell with side inspector.",
    },
    {
        id: "focus",
        title: "Focus",
        description: "Distraction-reduced editorial canvas with minimal chrome.",
    },
    {
        id: "compact",
        title: "Compact",
        description: "High-density operational view for narrow screens.",
    },
];
export function ModePicker({ currentMode, onSelect, onDismiss, fx = "auto", }) {
    const pfx = useComponentPixelFx({
        kind: "mode-picker",
        fx,
        placement: "burst",
    });
    return (_jsx("div", { role: "dialog", "aria-modal": "true", "aria-label": "Choose desktop experience mode", ...pfx.dataAttributes, style: {
            position: "fixed",
            inset: 0,
            zIndex: "var(--mw-z-modal, 60)",
            background: "var(--mw-backdrop)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
        }, onClick: (event) => {
            if (event.target === event.currentTarget)
                onDismiss?.();
        }, children: _jsxs("div", { style: {
                position: "relative",
                width: "min(34rem, 100%)",
                padding: "1.25rem",
                border: "2px solid var(--mw-border-strong)",
                background: "var(--mw-surface)",
                boxShadow: "var(--mw-shadow-ink-lg)",
                display: "grid",
                gap: "0.85rem",
                overflow: "hidden",
            }, children: [pfx.layer, _jsxs("div", { style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                    }, children: [_jsx("h3", { style: { margin: 0, fontSize: "1.1rem" }, children: "Select desktop mode" }), _jsx(Button, { size: "xs", variant: "ghost", onClick: onDismiss, children: "Close" })] }), _jsx("div", { style: { display: "grid", gap: "0.55rem" }, children: MODE_OPTIONS.map((option) => {
                        const active = option.id === currentMode;
                        return (_jsxs("button", { type: "button", className: "mw-ui-mode-btn", "aria-pressed": active, onClick: (e) => {
                                pfx.triggerBurst(e);
                                onSelect(option.id);
                            }, style: {
                                textAlign: "left",
                                padding: "0.8rem",
                                border: active
                                    ? "2px solid var(--mw-primary)"
                                    : "1.5px solid var(--mw-border)",
                                background: active
                                    ? "var(--mw-surface-muted)"
                                    : "var(--mw-surface)",
                                color: "var(--mw-foreground)",
                                cursor: "pointer",
                                display: "grid",
                                gap: "0.25rem",
                            }, children: [_jsxs("span", { style: {
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                    }, children: [_jsx("strong", { children: option.title }), active ? (_jsx(Badge, { variant: "primary", size: "sm", children: "Active" })) : null] }), _jsx("small", { style: { color: "var(--mw-muted-foreground)" }, children: option.description })] }, option.id));
                    }) })] }) }));
}





