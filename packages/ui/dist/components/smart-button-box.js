"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function SmartButtonBox({ primaryActions, secondaryActions = [], fx = "auto", className = "", ...rest }) {
    const pfx = useComponentPixelFx({
        kind: "smart-button-box",
        fx,
        placement: "background",
    });
    return (_jsxs("div", { role: "group", className: cn("mw-ui-smart-button-box", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            padding: "0.6rem",
            border: "1.5px solid var(--mw-border)",
            background: "var(--mw-surface-muted)",
            ...rest.style,
        }, ...rest, children: [pfx.layer, _jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.45rem" }, children: primaryActions.map((action) => (_jsxs(Button, { size: "sm", variant: action.primary ? "default" : "outline", disabled: action.disabled, onClick: action.onClick, children: [action.icon, _jsx("span", { children: action.label }), typeof action.count === "number" ? (_jsx(Badge, { size: "sm", variant: action.primary ? "magenta" : "default", children: action.count })) : null] }, action.id))) }), secondaryActions.length > 0 ? (_jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.45rem" }, children: secondaryActions.map((action) => (_jsx(Button, { size: "sm", variant: "ghost", disabled: action.disabled, onClick: action.onClick, children: action.label }, action.id))) })) : null] }));
}





